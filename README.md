# 둘이서 동물 탐정

휴대폰 한 대를 번갈아 들고 힌트를 주고받는 2인 협동 게임입니다. 70종의 동물마다 두 가지 단서와 정답 설명이 있고, 매 라운드에는 사진 4장이 나옵니다.

[첫 라운드 체험판](https://shwltu48.github.io/final-assignment/)

## 플레이

1. 단서 담당이 동물 단서 두 가지를 혼자 읽고 말로 힌트를 줍니다. 첫 라운드는 탐정 1이 단서 담당입니다.
2. 단서를 가린 뒤 제목에 표시된 탐정에게 휴대폰을 넘깁니다. 휴대폰을 받은 탐정이 `휴대폰 받았어요`를 누릅니다.
3. 휴대폰을 받은 탐정이 네 사진 중 하나를 고르고 정답을 확인합니다.
4. 다시 플레이하면 두 사람의 역할이 바뀝니다.

## 실행

Node.js 22.12 이상이 설치된 환경에서 실행합니다.

```sh
npm ci
npm run dev
```

개발 중 같은 네트워크의 휴대폰에서 접속하려면 `npm run dev -- --host`로 실행하고 터미널에 표시되는 Network 주소를 엽니다. 배포용 빌드는 `npm run build`로 생성합니다.

## 개발 기록

- [첫 버전의 모바일 화면](docs/baseline/README.md)
- [개선 과정 영상 기록](docs/process-video-log.md)
- 다음 개발 단계는 5라운드, 사진 API, 발견 도감을 위한 DB, 공개 배포입니다.

## 사진 출처

화면에 맞게 사진 표시 영역을 잘라 보여줍니다. 추가 동물 사진은 크기를 줄여 JPEG로 저장했습니다. 각 라운드의 사진 출처는 결과 화면에서 확인할 수 있으며, 추가 사진의 원본과 라이선스는 [사진 출처 목록](src/photo-credits.json)에 있습니다.

| 동물 | 원본 및 촬영자 | 라이선스 |
| --- | --- | --- |
| 젠투펭귄 | [Dave Morris](https://commons.wikimedia.org/wiki/File:Pygoscelis-gentoo_penguin.jpg) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| 아프리카사바나코끼리 | [Hobbyfotowiki](https://commons.wikimedia.org/wiki/File:African_bush_elephant_(Loxodonta_africana),_Masai_Mara.jpg) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| 해달 | [U.S. National Park Service](https://commons.wikimedia.org/wiki/File:Sea_otter.jpg) | 퍼블릭 도메인(미국) |
| 붉은여우 | [U.S. Fish and Wildlife Service](https://commons.wikimedia.org/wiki/File:Vulpes_vulpes_face.jpg) | 퍼블릭 도메인(미국) |
