const base = (import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? 'http://127.0.0.1:8787' : '')).replace(/\/$/, '')
const bookStorageKey = 'animal-detectives-book'
let bookToken

export function newId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-')
}

function bookHeaders() {
  if (!bookToken) {
    bookToken = localStorage.getItem(bookStorageKey)
    if (!bookToken) {
      const token = newId()
      localStorage.setItem(bookStorageKey, token)
      bookToken = token
    }
  }
  return { Authorization: `Bearer ${bookToken}` }
}

async function request(path, options) {
  if (!base) throw new Error('API URL is unavailable')
  const response = await fetch(`${base}/api/${path}`, {
    signal: AbortSignal.timeout(6500),
    ...options,
  })
  if (!response.ok) throw new Error(`API error ${response.status}`)
  return response.json()
}

export function loadCollection() {
  return request('collection', { headers: bookHeaders() })
}

export function saveGame(game) {
  return request('games', {
    method: 'POST',
    headers: { ...bookHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(game),
  })
}

export async function loadPhotos(animals) {
  const ids = animals.map(({ id }) => id).sort().join(',')
  const { images } = await request(`photos?${new URLSearchParams({ ids })}`, {
    signal: AbortSignal.timeout(4800),
  })
  return images
}

export async function loadCluePhoto(animalId, signal) {
  const { image } = await request(`clue-photo?${new URLSearchParams({ animalId })}`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(4800)]),
  })
  if (!image?.url) throw new Error('Missing clue photo')
  return image
}
