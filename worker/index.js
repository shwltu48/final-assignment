import { photoSources } from '../src/photo-sources.js'
import cluePhotoSources from '../src/clue-photos.json'
import { roundsPerGame, summarizeRounds } from '../src/game-rules.js'

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const knownAnimal = (id) => typeof id === 'string' && Object.hasOwn(photoSources, id)
const wikiAgent = 'AnimalDetectivesCourseProject/1.0 (https://github.com/shwltu48/final-assignment)'

function allowedOrigin(origin, env) {
  return origin === env.ALLOWED_ORIGIN ||
    (env.ALLOW_LOCAL_ORIGIN === 'true' && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin))
}

async function readBookKey(request) {
  const token = request.headers.get('Authorization')?.replace(/^Bearer /, '')
  if (!token || !uuid.test(token)) return null

  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

async function collection(db, bookKey) {
  const [entries, games] = await db.batch([
    db.prepare(`SELECT DISTINCT animal.value AS id FROM games, json_each(games.discoveries) AS animal
      WHERE book_key = ? ORDER BY id`).bind(bookKey),
    db.prepare(`SELECT game_id AS id, played_at AS playedAt, score FROM games
      WHERE book_key = ? ORDER BY played_at DESC, game_id DESC LIMIT 5`).bind(bookKey),
  ])
  return { discovered: entries.results.map(({ id }) => id), recentGames: games.results }
}

async function saveGame(request, db, bookKey) {
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) {
    return Response.json({ error: 'Expected application/json' }, { status: 415 })
  }
  const body = await request.text()
  if (body.length > 4096) return Response.json({ error: 'Game too large' }, { status: 413 })
  let game
  try {
    game = JSON.parse(body)
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }
  if (typeof game?.id !== 'string' || !uuid.test(game.id) ||
      !Array.isArray(game.rounds) || game.rounds.length !== roundsPerGame ||
      !game.rounds.every((round) => knownAnimal(round?.answerId) && knownAnimal(round?.selectedId)) ||
      new Set(game.rounds.map(({ answerId }) => answerId)).size !== roundsPerGame) {
    return Response.json({ error: 'Invalid game' }, { status: 400 })
  }

  const { score, discovered } = summarizeRounds(game.rounds)
  const discoveries = JSON.stringify(discovered)
  const [, saved] = await db.batch([
    db.prepare(`INSERT INTO games (book_key, game_id, played_at, score, discoveries, new_discoveries)
      VALUES (?1, ?2, ?3, ?4, ?5, (
        SELECT json_group_array(value) FROM json_each(?5)
        WHERE value NOT IN (
          SELECT animal.value FROM games, json_each(games.discoveries) AS animal WHERE book_key = ?1
        )
      )) ON CONFLICT (book_key, game_id) DO NOTHING`)
      .bind(bookKey, game.id, new Date().toISOString(), score, discoveries),
    db.prepare(`SELECT played_at AS playedAt, score, discoveries, new_discoveries AS newDiscoveries
      FROM games WHERE book_key = ? AND game_id = ?`).bind(bookKey, game.id),
  ])
  const result = saved.results[0]
  return Response.json({
    id: game.id, playedAt: result.playedAt, score: result.score,
    discovered: JSON.parse(result.discoveries), newDiscoveries: JSON.parse(result.newDiscoveries),
  })
}

const normalizeTitle = (title) => title.replaceAll('_', ' ')

async function wikimediaPhotos(entries) {
  const titles = new Map(entries.map(([id, photo]) => [normalizeTitle(`File:${photo.source}`), id]))
  const wiki = new URL('https://commons.wikimedia.org/w/api.php')
  wiki.search = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', prop: 'imageinfo',
    iiprop: 'url', iiurlwidth: '500', titles: [...titles.keys()].join('|'),
  })
  const upstream = await fetch(wiki, {
    headers: { 'User-Agent': wikiAgent, 'Api-User-Agent': wikiAgent },
    signal: AbortSignal.timeout(3500),
  })
  if (!upstream.ok) throw new Error(`Wikimedia returned ${upstream.status}`)
  const { query } = await upstream.json()
  if (!query?.pages) throw new Error('Wikimedia returned no pages')

  const thumbnails = new Map()
  for (const page of query.pages) {
    const id = titles.get(normalizeTitle(page.title))
    const thumbnail = page.imageinfo?.[0]?.thumburl
    if (id && /^https:\/\/(thumb|upload)\.wikimedia\.org\/wikipedia\/commons\//.test(thumbnail ?? '')) {
      thumbnails.set(id, thumbnail)
    }
  }
  return Object.fromEntries(entries
    .filter(([id]) => thumbnails.has(id))
    .map(([id, photo]) => [id, { ...photo, url: thumbnails.get(id) }]))
}

function photoResponse(context, cacheKey, body, cacheable = true) {
  const response = Response.json(body, {
    headers: { 'Cache-Control': cacheable ? 'public, max-age=86400' : 'no-store' },
  })
  if (cacheable) context.waitUntil(caches.default.put(cacheKey, response.clone()).catch(() => {}))
  return response
}

async function photos(url, context) {
  const ids = [...new Set((url.searchParams.get('ids') ?? '').split(','))].sort()
  if (ids.length > 4 || !ids.every(knownAnimal)) {
    return Response.json({ error: 'Invalid animals' }, { status: 400 })
  }
  const cacheUrl = new URL('/api/photos', url)
  cacheUrl.searchParams.set('ids', ids.join(','))
  const cacheKey = new Request(cacheUrl)
  const cached = await caches.default.match(cacheKey)
  if (cached) return cached

  try {
    const images = await wikimediaPhotos(ids.map((id) => [id, photoSources[id]]))
    return photoResponse(context, cacheKey, { images }, Object.keys(images).length === ids.length)
  } catch (error) {
    console.warn('Wikimedia photo lookup failed', error.message)
    return Response.json({ error: 'Photo service unavailable' }, { status: 502 })
  }
}

async function cluePhoto(url, context) {
  const id = url.searchParams.get('animalId')
  if (!knownAnimal(id) || !Object.hasOwn(cluePhotoSources, id)) {
    return Response.json({ error: 'Unknown animal' }, { status: 404 })
  }

  const cacheUrl = new URL('/api/clue-photo', url)
  cacheUrl.searchParams.set('animalId', id)
  const cacheKey = new Request(cacheUrl)
  const cached = await caches.default.match(cacheKey)
  if (cached) return cached

  try {
    const images = await wikimediaPhotos([[id, cluePhotoSources[id]]])
    if (!images[id]) throw new Error('Wikimedia returned no clue thumbnail')
    return photoResponse(context, cacheKey, { image: images[id] })
  } catch (error) {
    console.warn('Wikimedia clue photo lookup failed', id, error.message)
    return Response.json({ error: 'Clue photo unavailable' }, { status: 502 })
  }
}

export default {
  async fetch(request, env, context) {
    const origin = request.headers.get('Origin')
    if (origin && !allowedOrigin(origin, env)) return new Response(null, { status: 403 })
    const cors = {
      Vary: 'Origin',
      ...(origin && { 'Access-Control-Allow-Origin': origin }),
    }
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          ...cors,
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Authorization, Content-Type',
          'Access-Control-Max-Age': '86400',
        },
      })
    }

    const url = new URL(request.url)
    let response
    try {
      if (url.pathname === '/api/photos' && request.method === 'GET') {
        response = await photos(url, context)
      } else if (url.pathname === '/api/clue-photo' && request.method === 'GET') {
        response = await cluePhoto(url, context)
      } else if ((url.pathname === '/api/collection' && request.method === 'GET') ||
                 (url.pathname === '/api/games' && request.method === 'POST')) {
        const bookKey = await readBookKey(request)
        if (!bookKey) response = Response.json({ error: 'Missing book token' }, { status: 401 })
        else if (request.method === 'GET') response = Response.json(await collection(env.DB, bookKey))
        else response = await saveGame(request, env.DB, bookKey)
      } else {
        response = Response.json({ error: 'Not found' }, { status: 404 })
      }
    } catch (error) {
      console.error('API request failed', url.pathname, error.message)
      response = Response.json({ error: 'Service unavailable' }, { status: 503 })
    }
    const headers = new Headers(response.headers)
    for (const [name, value] of Object.entries(cors)) headers.set(name, value)
    if (!headers.has('Cache-Control')) headers.set('Cache-Control', 'no-store')
    return new Response(response.body, { status: response.status, headers })
  },
}
