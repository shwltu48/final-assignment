import { photoSources } from './photo-sources'
import { speciesQuestions } from './species-questions'

const coverAnimals = [
  {
    id: 'penguin', name: '젠투펭귄',
    clues: ['눈 위의 하얀 무늬가 머리 위에서 띠처럼 이어져요.', '부리에 밝은 주황빛이 돌고, 날개를 저어 바닷속에서 헤엄쳐요.'],
    fact: '주로 남극반도와 남극 주변 섬에서 번식해요.',
  },
  {
    id: 'elephant', name: '아프리카사바나코끼리',
    clues: ['아프리카의 초원에 살고 아주 큰 귀와 굵은 다리가 있어요.', '긴 코를 손처럼 써서 먹이를 집어요.'],
    fact: '코끼리는 코로 물을 빨아들인 뒤 입에 뿌려서 마셔요.',
  },
  {
    id: 'otter', name: '해달',
    clues: ['바다에서 등을 물에 대고 둥둥 떠요.', '돌을 이용해 조개껍데기를 깨기도 해요.'],
    fact: '해달은 털 사이에 공기를 가둬 차가운 바닷속에서도 몸을 따뜻하게 유지해요.',
  },
  {
    id: 'fox', name: '붉은여우',
    clues: ['뾰족한 귀와 털이 풍성한 꼬리가 있어요.', '몸에는 붉은 털이, 귀 뒤에는 어두운 털이 나요.'],
    fact: '붉은여우는 큰 귀로 작은 동물의 움직임도 들을 수 있어요.',
  },
]

const photos = import.meta.glob('./photos/*.jpg', { eager: true, import: 'default' })

export const animals = [...coverAnimals, ...speciesQuestions].map((animal) => {
  const lastSyllable = animal.name.charCodeAt(animal.name.length - 1)
  const ending = (lastSyllable - 0xac00) % 28 === 0 ? '예요' : '이에요'
  return {
    ...animal,
    ...photoSources[animal.id],
    photo: photos[`./photos/${animal.id}.jpg`],
    ending,
  }
})

export function commonsUrl(animal) {
  return 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(animal.source)
}
