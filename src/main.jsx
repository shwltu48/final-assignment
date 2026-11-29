import { useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { animals, commonsUrl } from './animals'
import { newRound } from './rounds'
import './styles.css'

const steps = [
  ['clue', '단서 보기'],
  ['handoff', '휴대폰 넘기기'],
  ['guess', '사진 고르기'],
  ['result', '결과 확인'],
]

const coverAnimals = animals.slice(0, 4)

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

function PhotoIndex() {
  return (
    <div className="photo-index" aria-hidden="true">
      {coverAnimals.map((animal) => (
        <img key={animal.id} src={animal.photo} className={animal.id} alt="" />
      ))}
    </div>
  )
}

function Game() {
  const [phase, setPhase] = useState('intro')
  const [round, setRound] = useState(() => newRound(animals))
  const [selected, setSelected] = useState(null)
  const heading = useRef(null)
  const answer = round.answer
  const guesser = 3 - round.reader
  const selectedAnimal = round.options.find((animal) => animal.id === selected)
  const correct = selected === answer.id
  const stepIndex = steps.findIndex(([step]) => step === phase)

  useLayoutEffect(() => {
    if (phase === 'intro') return
    heading.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [phase])

  function playAgain() {
    setRound(newRound(animals, round))
    setSelected(null)
    setPhase('clue')
  }

  return (
    <div className="fieldbook">
      <header className="masthead">
        <span className="wordmark">
          <span className="brand-mark" aria-hidden="true" />
          둘이서 동물 탐정
        </span>
        <span className="edition">한 대로 둘이 플레이</span>
      </header>

      <main className={phase === 'intro' ? 'main intro' : 'main game'}>
        {phase === 'intro' && (
          <>
            <div className="intro-copy">
              <p className="eyebrow"><span /> 2인 협동 단서 게임</p>
              <h1>동물 탐정,<br />출동!</h1>
              <p className="lede">동물 {animals.length}종이 기다려요.</p>
              <ul className="intro-roles" aria-label="첫 라운드 역할" role="list">
                <li><strong>탐정 1</strong> <span>단서를 읽고 말하기</span></li>
                <li><strong>탐정 2</strong> <span>힌트를 듣고 사진 고르기</span></li>
              </ul>
              <button className="primary intro-action" onClick={() => setPhase('clue')}>
                첫 라운드 시작 <span aria-hidden="true">→</span>
              </button>
            </div>
            <PhotoIndex />
            <ol className="quick-guide" aria-label="게임 순서">
              {steps.slice(0, 3).map(([step, label], index) => (
                <li key={step}><span aria-hidden="true">0{index + 1}</span>{label}</li>
              ))}
            </ol>
          </>
        )}

        {phase !== 'intro' && (
          <nav aria-label="라운드 진행">
            <ol className="progress">
              {steps.map(([step, label], index) => (
                <li key={step} data-step={index < stepIndex ? 'done' : undefined}
                  aria-current={step === phase ? 'step' : undefined}>{label}</li>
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
                <li key={clue}><span aria-hidden="true">0{index + 1}</span><p>{clue}</p></li>
              ))}
            </ol>
            <button className="primary" onClick={() => setPhase('handoff')}>
              단서 가리고 넘기기 <span aria-hidden="true">→</span>
            </button>
          </section>
        )}

        {phase === 'handoff' && (
          <section className="stage handoff">
            <div className="handoff-mark" aria-hidden="true">⇄</div>
            <p className="eyebrow"><span /> 단서 숨김</p>
            <h1 ref={heading} tabIndex={-1}>탐정 {guesser}에게 휴대폰을 넘겨요</h1>
            <p className="lede">휴대폰을 받았으면 아래 버튼을 눌러요.</p>
            <button className="primary" onClick={() => setPhase('guess')}>
              휴대폰 받았어요 <span aria-hidden="true">→</span>
            </button>
          </section>
        )}

        {phase === 'guess' && (
          <form className="stage stage-guess" onSubmit={(event) => {
            event.preventDefault()
            if (selected) setPhase('result')
          }}>
            <p className="eyebrow"><span /> 탐정 {guesser} · 선택 담당</p>
            <h1 ref={heading} tabIndex={-1}>어떤 동물일까요?</h1>
            <p className="lede">들은 힌트와 어울리는 동물 한 마리를 골라요.</p>
            <fieldset className="animal-grid">
              <legend className="visually-hidden">동물 선택지</legend>
              {round.options.map((animal) => (
                <label className="animal-option" key={animal.id}>
                  <input className="visually-hidden" type="radio" name="animal" value={animal.id}
                    checked={animal.id === selected} onChange={() => setSelected(animal.id)} />
                  <span className="animal-card">
                    <img src={animal.photo} className={animal.id} alt="" />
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
          <section className="stage">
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
              <img src={answer.photo} className={answer.id} alt={answer.name} />
              <figcaption>
                <p>{answer.fact}</p>
                <small><PhotoCredit animal={answer} /></small>
              </figcaption>
            </figure>
            <button className="primary" onClick={playAgain}>
              역할 바꿔 한 판 더 <span aria-hidden="true">↻</span>
            </button>
          </section>
        )}
      </main>

      {(phase === 'intro' || phase === 'result') && (
        <footer>
          <details className="credits">
            <summary>동물 사진 출처</summary>
            <ul>{(phase === 'intro' ? coverAnimals : round.options).map((animal) => (
              <li key={animal.id}>{animal.name} · <PhotoCredit animal={animal} /></li>
            ))}</ul>
          </details>
        </footer>
      )}
    </div>
  )
}

createRoot(document.getElementById('root')).render(<Game />)
