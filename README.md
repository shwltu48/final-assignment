# 둘이서 동물 탐정

휴대폰 한 대를 번갈아 들고 힌트를 주고받는 2인 협동 게임입니다. 70종의 동물마다 두 가지 단서와 정답 설명이 있고, 매 라운드에는 사진 4장이 나옵니다.

[둘이서 동물 탐정 열기](https://shwltu48.github.io/final-assignment/)

## 플레이

1. 단서 담당이 동물 단서 두 가지를 혼자 읽고 말로 힌트를 줍니다. 첫 라운드는 탐정 1이 단서 담당입니다.
2. `단서 가리고 넘기기`를 누르면 사진이 바로 열립니다. 화면에 표시된 탐정에게 휴대폰을 넘깁니다.
3. 휴대폰을 받은 탐정이 네 사진 중 하나를 고르고 `정답 확인`을 누릅니다. 확인하기 전까지 사진을 바꿔 고를 수 있습니다.
4. 다음 라운드마다 두 사람의 역할이 바뀝니다. 5라운드가 끝나면 최종 점수를 확인하고 발견 도감에 기록합니다.
5. 같은 브라우저로 다시 접속하면 시작 화면의 `발견 도감`에서 모은 동물과 최근 다섯 판의 기록을 볼 수 있습니다. 도감은 브라우저별로 저장합니다.

게임 도중 상단의 `둘이서 동물 탐정`을 누르면 시작 화면으로 돌아갑니다. `이어서 하기`를 누르면 같은 페이지에서 멈춘 라운드와 사진 선택을 이어갈 수 있습니다.

정답을 확인한 뒤 `단서 찾기`를 열면 70종 모두에서 같은 동물의 다른 사진과 관찰 질문을 볼 수 있습니다. 사진 속에서 방금 들은 단서를 함께 찾아보세요.

## 실행

Node.js 22.12 이상이 설치된 환경에서 실행합니다.

```sh
npm ci
npm run dev
```

개발 중 같은 네트워크의 휴대폰에서 접속하려면 `npm run dev -- --host`로 실행하고 터미널에 표시되는 Network 주소를 엽니다. 배포용 빌드는 `npm run build`로 생성합니다.

도감과 사진 API를 로컬에서 함께 실행하려면 D1 테이블을 만든 뒤 별도 터미널에서 Worker를 실행합니다. 기본 API 주소는 `http://127.0.0.1:8787`이며, 배포 환경의 주소는 `VITE_API_BASE_URL`로 지정합니다.

```sh
npx wrangler d1 migrations apply animal-detectives --local
npm run dev:api
```

## 배포

1. Cloudflare에 로그인하고 원격 D1 마이그레이션을 적용합니다. `npx wrangler d1 migrations apply animal-detectives --remote`
2. `npx wrangler deploy`로 Worker를 배포합니다.
3. GitHub 저장소 Actions 변수 `ANIMAL_DETECTIVES_API_URL`에 Worker의 HTTPS 주소를 설정하고 `Publish the mobile preview` 워크플로를 실행합니다.

Worker가 라운드의 사진 주소를 Wikimedia Commons에 요청합니다. 사진 API나 이미지 로드가 실패하면 포함된 사진으로 진행할 수 있습니다. DB에 저장되지 않은 판은 최종 결과 화면에서 저장을 재시도할 수 있습니다. [Cloudflare D1 마이그레이션](https://developers.cloudflare.com/d1/reference/migrations/) · [Wikimedia Imageinfo](https://www.mediawiki.org/wiki/API:Imageinfo)

## 개발 기록

- [첫 버전의 모바일 화면](docs/baseline/README.md)
- [개선 과정 영상 기록](docs/process-video-log.md)

## 사진 출처

화면에 맞게 사진 표시 영역을 잘라 보여줍니다. 추가 동물 사진은 크기를 줄여 JPEG로 저장했습니다. 각 라운드의 사진 출처는 결과 화면에서 확인할 수 있으며, 추가 사진의 원본과 라이선스는 [사진 출처 목록](src/photo-credits.json)에 있습니다.

| 동물 | 원본 및 촬영자 | 라이선스 |
| --- | --- | --- |
| 젠투펭귄 | [Dave Morris](https://commons.wikimedia.org/wiki/File:Pygoscelis-gentoo_penguin.jpg) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| 아프리카사바나코끼리 | [Hobbyfotowiki](https://commons.wikimedia.org/wiki/File:African_bush_elephant_(Loxodonta_africana),_Masai_Mara.jpg) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| 해달 | [U.S. National Park Service](https://commons.wikimedia.org/wiki/File:Sea_otter.jpg) | 퍼블릭 도메인(미국) |
| 붉은여우 | [U.S. Fish and Wildlife Service](https://commons.wikimedia.org/wiki/File:Vulpes_vulpes_face.jpg) | 퍼블릭 도메인(미국) |
