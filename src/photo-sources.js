import extraSources from './photo-credits.json'

export const photoSources = {
  penguin: {
    source: 'Pygoscelis-gentoo_penguin.jpg', author: 'Dave Morris',
    license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
  },
  elephant: {
    source: 'African_bush_elephant_(Loxodonta_africana),_Masai_Mara.jpg',
    author: 'Hobbyfotowiki', license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
  },
  otter: {
    source: 'Sea_otter.jpg', author: 'U.S. National Park Service', license: '퍼블릭 도메인(미국)',
  },
  fox: {
    source: 'Vulpes_vulpes_face.jpg', author: 'U.S. Fish and Wildlife Service',
    license: '퍼블릭 도메인(미국)',
  },
  ...extraSources,
}
