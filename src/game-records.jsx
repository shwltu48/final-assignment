import { roundsPerGame } from './game-rules'

export function GameSummary({ score, discoveries, saving, onRetry, onCollection, onPlay, heading }) {
  return (
    <section className="stage result result-success">
      <h1 ref={heading} tabIndex={-1}>탐정 임무 완료!</h1>
      <p className="game-score"><strong>{roundsPerGame}개 중 {score}개 정답</strong></p>
      <div className="record-status" aria-live="polite">
        {saving === 'pending' && <p>도감에 기록하는 중이에요.</p>}
        {saving === 'failed' && <p>기록을 저장하지 못했어요. 잠시 후 다시 저장해 보세요.</p>}
        {saving === 'saved' && (
          <>
            <p><strong>새로 발견한 동물 {discoveries.length}종</strong></p>
            {discoveries.length > 0 && <ul>{discoveries.map(({ id, name }) => <li key={id}>{name}</li>)}</ul>}
            <p>도감에 기록했어요.</p>
          </>
        )}
      </div>
      <div className="record-actions">
        {saving === 'failed' && <button className="primary" onClick={onRetry}>다시 저장 <span aria-hidden="true">↻</span></button>}
        <button className="primary" onClick={onPlay} disabled={saving === 'pending'}>새 판 시작 <span aria-hidden="true">→</span></button>
        <button className="secondary" onClick={onCollection} disabled={saving === 'pending'}>발견 도감</button>
      </div>
    </section>
  )
}

const date = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric' })

export function Collection({ collection, status, animals, heading, onRetry, onHome }) {
  const discoveredIds = new Set(collection?.discovered)
  const discovered = animals.filter(({ id }) => discoveredIds.has(id))
  return (
    <section className="stage collection">
      <h1 ref={heading} tabIndex={-1}>발견 도감</h1>
      <div className="record-status" aria-live="polite">
        {status === 'loading' && <p>도감을 불러오는 중이에요.</p>}
        {status === 'failed' && <p>도감을 불러오지 못했어요. 잠시 후 다시 시도해 보세요.</p>}
        {status === 'ready' && (
          <>
            <p className="game-score"><strong>{animals.length}종 중 {discovered.length}종 발견</strong></p>
            {discovered.length === 0 && <p>게임에서 동물을 맞히면 여기에 기록돼요.</p>}
          </>
        )}
      </div>
      {status === 'ready' && (
        <>
          {discovered.length > 0 && (
            <ul className="discovery-list" aria-label="발견한 동물" role="list">
              {discovered.map((animal) => (
                <li key={animal.id}>
                  <img src={animal.photo} alt="" loading="lazy" />
                  <a href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(animal.source)}`}
                    title={`${animal.author} · ${animal.license}`} target="_blank" rel="noreferrer">{animal.name}</a>
                </li>
              ))}
            </ul>
          )}
          {collection.recentGames.length > 0 && (
            <section className="recent-games">
              <h2>최근 기록</h2>
              <ul>
                {collection.recentGames.map((game) => (
                  <li key={game.id}><time dateTime={game.playedAt}>{date.format(new Date(game.playedAt))}</time>
                    <strong>{roundsPerGame}개 중 {game.score}개 정답</strong>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
      <div className="record-actions">
        {status === 'failed' && <button className="primary" onClick={onRetry}>다시 불러오기 <span aria-hidden="true">↻</span></button>}
        <button className="secondary" onClick={onHome}>시작 화면으로</button>
      </div>
    </section>
  )
}
