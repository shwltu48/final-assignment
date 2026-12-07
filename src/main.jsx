import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { animals, commonsUrl } from './animals'
import { newRound } from './rounds'
import { loadCluePhoto, loadCollection, loadPhotos, newId, saveGame } from './game-api'
import { roundsPerGame, summarizeRounds } from './game-rules'
import { Collection, GameSummary } from './game-records'
import foxDetective from './art/fox-detective.webp'
import './styles.css'

const steps = [
  ['clue', '단서 보기', '⌕'],
  ['guess', '사진 고르기', '▧'],
  ['result', '결과 확인', '✦'],
]

function PhotoCredit({ animal }) {
  return (
    <>
      <a href={commonsUrl(animal)} target="_blank" rel="noreferrer">{animal.author}</a>
      {' · '}
      {animal.licenseUrl ? (
        <a href={animal.licenseUrl} target="_blank" rel="noreferrer">{animal.license}</a>
      ) : animal.license}
    </>
  )
}

function AnimalPhoto({ animal, remote, alt }) {
  const [failed, setFailed] = useState(false)
  const external = Boolean(remote && !failed)
  return (
    <img src={external ? remote.url : animal.photo} className={animal.id} alt={alt}
      data-photo-source={external ? 'wikimedia' : 'local'} referrerPolicy="no-referrer"
      onError={external ? () => setFailed(true) : undefined} />
  )
}

function CluePhoto({ animalId }) {
  const [photo, setPhoto] = useState(null)
  const [status, setStatus] = useState('idle')
  const pending = useRef(null)

  useEffect(() => () => pending.current?.abort(), [])

  async function showPhoto() {
    pending.current?.abort()
    const controller = new AbortController()
    pending.current = controller
    setStatus('loading')
    setPhoto(null)
    try {
      const image = await loadCluePhoto(animalId, controller.signal)
      if (!controller.signal.aborted) setPhoto(image)
    } catch {
      if (!controller.signal.aborted) setStatus('failed')
    }
  }

  return (
    <details className="clue-photo" onToggle={(event) => {
      if (event.currentTarget.open && !pending.current) showPhoto()
    }}>
      <summary>단서 찾기</summary>
      {status === 'loading' && <p role="status">사진을 불러오는 중이에요.</p>}
      {status === 'failed' && (
        <div>
          <p role="status">사진을 불러오지 못했어요.</p>
          <button className="secondary" type="button" onClick={showPhoto}>다시 불러오기</button>
        </div>
      )}
      {photo && status !== 'failed' && (
        <figure hidden={status !== 'ready'}>
          <figcaption>{photo.observation}</figcaption>
          <img src={photo.url} alt={photo.alt} referrerPolicy="no-referrer"
            onLoad={() => setStatus('ready')} onError={() => setStatus('failed')} />
          <small><PhotoCredit animal={photo} /></small>
        </figure>
      )}
    </details>
  )
}

function Game() {
  const [phase, setPhase] = useState('intro')
  const [resumePhase, setResumePhase] = useState(null)
  const [round, setRound] = useState(null)
  const [selected, setSelected] = useState(null)
  const [gameId, setGameId] = useState(null)
  const [rounds, setRounds] = useState([])
  const [photoSet, setPhotoSet] = useState(null)
  const [saving, setSaving] = useState('pending')
  const [newDiscoveries, setNewDiscoveries] = useState([])
  const [collection, setCollection] = useState(null)
  const [collectionStatus, setCollectionStatus] = useState('loading')
  const heading = useRef(null)
  const answer = round?.answer
  const guesser = round && 3 - round.reader
  const selectedAnimal = round?.options.find((animal) => animal.id === selected)
  const correct = selected === answer?.id
  const stepIndex = steps.findIndex(([step]) => step === phase)
  const photos = photoSet?.round === round ? photoSet.images : {}

  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [phase])

  useEffect(() => {
    if (!round) return
    let current = true
    loadPhotos(round.options).then((images) => {
      if (current) setPhotoSet({ round, images })
    }).catch(() => {
      // Bundled photos are already available.
    })
    return () => { current = false }
  }, [round])

  function startGame() {
    setGameId(newId())
    setRounds([])
    setSelected(null)
    setRound(newRound(animals, round ? { ...round, reader: 2 } : undefined))
    setPhase('clue')
  }

  function showHome() {
    if (stepIndex >= 0 || (phase === 'summary' && saving !== 'saved')) {
      setResumePhase(phase)
    }
    setPhase('intro')
  }

  function resumeGame() {
    setPhase(resumePhase)
    setResumePhase(null)
  }

  function submitGuess(event) {
    event.preventDefault()
    if (!selectedAnimal) return
    setRounds([...rounds, { answerId: answer.id, selectedId: selectedAnimal.id }])
    setPhase('result')
  }

  function nextRound() {
    setRound(newRound(animals, round))
    setSelected(null)
    setPhase('clue')
  }

  async function saveCurrentGame() {
    setPhase('summary')
    setSaving('pending')
    try {
      const { newDiscoveries: ids } = await saveGame({ id: gameId, rounds })
      setNewDiscoveries(animals.filter(({ id }) => ids.includes(id)))
      setSaving('saved')
    } catch {
      setSaving('failed')
    }
  }

  async function showCollection() {
    setPhase('collection')
    setCollectionStatus('loading')
    try {
      setCollection(await loadCollection())
      setCollectionStatus('ready')
    } catch {
      setCollectionStatus('failed')
    }
  }

  return (
    <div className="fieldbook" data-phase={phase}>
      <header className="masthead">
        <button className="wordmark" type="button" onClick={showHome}
          disabled={phase === 'intro'} aria-label="둘이서 동물 탐정, 시작 화면으로">
          <span className="brand-mark" aria-hidden="true" />
          <span>둘이서 동물 탐정</span>
        </button>
        <span className="edition">휴대폰 1대 · 2인용</span>
      </header>

      <main className={phase === 'intro' ? 'main intro' : 'main game'}>
        {phase === 'intro' && (
          <>
            <div className="intro-heading">
              <h1 ref={heading} tabIndex={-1}>동물 탐정,<br /><em>출동!</em></h1>
              <p className="lede">동물 <strong>{animals.length}종</strong>이 기다려요.</p>
            </div>
            <div className="intro-art">
              <img src={foxDetective} alt="돋보기로 발자국을 살피는 여우 탐정" fetchPriority="high" />
            </div>
            <div className="intro-brief">
              <ul className="intro-roles" aria-label="첫 라운드 역할" role="list">
                <li><strong>탐정 1</strong> <span>단서를 읽고 말하기</span></li>
                <li><strong>탐정 2</strong> <span>힌트를 듣고 사진 고르기</span></li>
              </ul>
              <button className="primary intro-action" onClick={resumePhase ? resumeGame : startGame}>
                {resumePhase ? '이어서 하기' : '첫 라운드 시작'} <span aria-hidden="true">→</span>
              </button>
              <button className="secondary intro-collection" onClick={showCollection}>발견 도감</button>
            </div>
          </>
        )}

        {stepIndex >= 0 && (
          <nav aria-label="라운드 진행">
            <p className="round-number">{roundsPerGame}라운드 중 {rounds.length + (phase === 'result' ? 0 : 1)}라운드</p>
            <ol className="progress" role="list">
              {steps.map(([step, label, icon], index) => (
                <li key={step} data-step={index < stepIndex ? 'done' : undefined}
                  aria-current={step === phase ? 'step' : undefined}>
                  <span aria-hidden="true">{index < stepIndex ? '✓' : icon}</span>{label}
                </li>
              ))}
            </ol>
          </nav>
        )}

        {phase === 'clue' && (
          <section className="stage">
            <p className="eyebrow"><span /> 탐정 {round.reader} · 단서 담당</p>
            <h1 ref={heading} tabIndex={-1}>단서를 읽어요</h1>
            <p className="lede">탐정 {round.reader}만 화면을 보고, 상대에게 말로 힌트를 주세요.</p>
            <ol className="clues" aria-label="동물 단서">
              {answer.clues.map((clue, index) => (
                <li key={clue}><span aria-hidden="true">{index + 1}</span><p>{clue}</p></li>
              ))}
            </ol>
            <button className="primary" onClick={() => setPhase('guess')}>
              단서 가리고 넘기기 <span aria-hidden="true">→</span>
            </button>
          </section>
        )}

        {phase === 'guess' && (
          <form className="stage stage-guess" onSubmit={submitGuess}>
            <p className="eyebrow"><span /> 탐정 {guesser} · 사진 고르기</p>
            <h1 ref={heading} tabIndex={-1}>어떤 동물일까요?</h1>
            <p className="lede">휴대폰을 받았다면 힌트에 맞는 사진을 골라요.</p>
            <fieldset className="animal-grid">
              <legend className="visually-hidden">동물 선택지</legend>
              {round.options.map((animal) => (
                <label className="animal-option" key={animal.id}>
                  <input className="visually-hidden" type="radio" name="animal" value={animal.id}
                    checked={animal.id === selected} onChange={() => setSelected(animal.id)} />
                  <span className="animal-card">
                    <AnimalPhoto key={photos[animal.id]?.url ?? animal.photo}
                      animal={animal} remote={photos[animal.id]} alt="" />
                    <span className="animal-label">{animal.name}<span className="selection-dot" aria-hidden="true" /></span>
                  </span>
                </label>
              ))}
            </fieldset>
            <button className="primary" disabled={!selected} type="submit">
              정답 확인 <span aria-hidden="true">→</span>
            </button>
          </form>
        )}

        {phase === 'result' && selectedAnimal && (
          <section className={correct ? 'stage result result-success' : 'stage result'}>
            <p className="eyebrow"><span /> {correct ? '정답 · 함께 찾았어요' : '오답 · 정답을 알아봐요'}</p>
            <h1 ref={heading} tabIndex={-1}>{correct ? '사건 해결!' : '다음엔 찾을 수 있어요'}</h1>
            {correct ? (
              <p className="lede">정답은 <strong>{answer.name}</strong>{answer.ending}.</p>
            ) : (
              <dl className="answer-comparison">
                <div>
                  <dt>내 선택</dt>
                  <dd>{selectedAnimal.name}</dd>
                </div>
                <div className="answer-comparison-correct">
                  <dt>정답</dt>
                  <dd>{answer.name}</dd>
                </div>
              </dl>
            )}
            <figure className="result-photo">
              <AnimalPhoto key={photos[answer.id]?.url ?? answer.photo}
                animal={answer} remote={photos[answer.id]} alt={answer.name} />
              <figcaption>
                <p>{answer.fact}</p>
                <small><PhotoCredit animal={photos[answer.id] ?? answer} /></small>
              </figcaption>
            </figure>
            <CluePhoto key={answer.id} animalId={answer.id} />
            {rounds.length === roundsPerGame ? (
              <button className="primary" onClick={saveCurrentGame}>최종 결과 보기 <span aria-hidden="true">→</span></button>
            ) : (
              <button className="primary" onClick={nextRound}>역할 바꿔 다음 라운드 <span aria-hidden="true">↻</span></button>
            )}
          </section>
        )}
        {phase === 'summary' && (
          <GameSummary score={summarizeRounds(rounds).score} discoveries={newDiscoveries}
            saving={saving} onRetry={saveCurrentGame} onCollection={showCollection}
            onPlay={startGame} heading={heading} />
        )}
        {phase === 'collection' && (
          <Collection collection={collection} status={collectionStatus} animals={animals}
            heading={heading} onRetry={showCollection} onHome={showHome} />
        )}
      </main>

      {phase === 'result' && (
        <footer>
          <details className="credits">
            <summary>동물 사진 출처</summary>
            <ul>{round.options.map((animal) => (
              <li key={animal.id}>{animal.name} · <PhotoCredit animal={animal} /></li>
            ))}</ul>
          </details>
        </footer>
      )}
    </div>
  )
}

createRoot(document.getElementById('root')).render(<Game />)
