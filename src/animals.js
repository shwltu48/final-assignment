import elephant from './photos/elephant.jpg'
import fox from './photos/fox.jpg'
import otter from './photos/otter.jpg'
import penguin from './photos/penguin.jpg'

export const animals = [
  {
    id: 'penguin', name: '펭귄', photo: penguin,
    clues: ['날개가 있지만 하늘을 날지는 못해요.', '두 발로 뒤뚱뒤뚱 걷고, 바닷속에서는 빠르게 헤엄쳐요.'],
    fact: '사진 속 젠투펭귄은 눈 위로 이어지는 흰 띠가 특징이에요.',
    source: 'Pygoscelis-gentoo_penguin.jpg', author: 'Dave Morris',
    license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
  },
  {
    id: 'elephant', name: '코끼리', photo: elephant,
    clues: ['큰 귀와 기둥처럼 굵은 다리가 있어요.', '긴 코를 손처럼 써서 먹이를 집어요.'],
    fact: '코끼리는 코로 물을 빨아들인 뒤 입에 뿌려서 마셔요.',
    source: 'African_bush_elephant_(Loxodonta_africana),_Masai_Mara.jpg',
    author: 'Hobbyfotowiki', license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
  },
  {
    id: 'otter', name: '해달', photo: otter,
    clues: ['바다에서 등을 물에 대고 둥둥 떠요.', '돌을 이용해 조개껍데기를 깨기도 해요.'],
    fact: '해달은 털 사이에 공기를 가둬 차가운 바닷속에서도 몸을 따뜻하게 유지해요.',
    source: 'Sea_otter.jpg', author: 'U.S. National Park Service', license: '퍼블릭 도메인(미국)',
  },
  {
    id: 'fox', name: '여우', photo: fox,
    clues: ['뾰족한 귀와 털이 풍성한 꼬리가 있어요.', '몸에는 붉은 털이, 귀 뒤에는 어두운 털이 나요.'],
    fact: '붉은여우는 큰 귀로 작은 동물의 움직임도 들을 수 있어요.',
    source: 'Vulpes_vulpes_face.jpg', author: 'U.S. Fish and Wildlife Service',
    license: '퍼블릭 도메인(미국)',
  },
]

export function commonsUrl(animal) {
  return 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(animal.source)
}
