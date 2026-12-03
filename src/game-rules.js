export const roundsPerGame = 5

export function summarizeRounds(rounds) {
  const discovered = rounds.filter(({ answerId, selectedId }) => answerId === selectedId)
    .map(({ answerId }) => answerId)
  return { score: discovered.length, discovered }
}
