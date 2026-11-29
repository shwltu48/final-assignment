function shuffle(items) {
  for (let index = items.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1))
    const item = items[index]
    items[index] = items[other]
    items[other] = item
  }

  return items
}

export function newRound(animals, previousRound) {
  const reader = previousRound ? 3 - previousRound.reader : 1
  const deck = previousRound?.deck.length
    ? previousRound.deck
    : shuffle([...animals])

  if (deck[0] === previousRound?.answer) {
    const swapIndex = 1 + Math.floor(Math.random() * (deck.length - 1))
    deck[0] = deck[swapIndex]
    deck[swapIndex] = previousRound.answer
  }

  const [answer, ...remaining] = deck
  const distractors = shuffle(animals.filter((animal) => animal !== answer)).slice(0, 3)
  const options = shuffle([answer, ...distractors])

  return { answer, options, reader, deck: remaining }
}
