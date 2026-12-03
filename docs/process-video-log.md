# 둘이서 동물 탐정 과정 영상 기록

기준 버전은 11월 28일 공개한 첫 라운드(`2d19c41`)다. 11월 29일에는 휴대폰 넘기기, 시작 화면의 역할 안내, 오답 결과 화면을 개선하고, 390 × 844 CSS 픽셀에서 비교할 화면을 촬영했다. [기준 버전 커밋](https://github.com/shwltu48/final-assignment/commit/2d19c41d29e4d93465affd4a346c7203344226c9) · [기존 개선 전 화면](baseline/README.md)

## 실제로 입력한 AI 요청

> 내가 오늘 결과물을 개선하려고 해
> 루브릭에 맞게 과정 영상에 필요한 내용을 저장해둬 그럼 지금부터 개선을 시작할거야 개선은 뭐부터 할지 추천해줘봐

### 휴대폰 넘기기와 동물 문제 확장 요청

> 좋아, 휴대폰 넘기기 화면부터 개선해줘. 제목에 휴대폰을 받을 탐정 번호가 나오고 역할이 바뀌면 번호도 바뀌게 해줘. 버튼은 ‘휴대폰 받았어요’로 바꾸고, 수정 후 화면과 변경 이유도 과정 영상 기록에 남겨줘. 문제들도 4개 동물에서 종에 따라 70개로 추가해줘.

### 시작 화면 역할 안내 개선 요청

> 좋아, 다음은 시작 화면을 개선해줘. 시작 버튼 위에 탐정 1은 단서를 읽고 말하기, 탐정 2는 힌트를 듣고 사진 고르기라고 한 줄씩 보여줘. 이번에도 수정 전후 화면이랑 바꾼 이유를 과정 영상 기록에 남겨줘. 그리고 깃헙에 커밋해줘

### 오답 결과 화면 개선 요청

> 좋아, 이제 오답 화면에 ‘내 선택’과 ‘정답’을 같이 보여줘. 이번에도 같은 문제로 찍은 수정 전후 화면이랑 바꾼 이유를 과정 영상 기록에 남기고 깃헙에 커밋해줘.

## 전후 비교 3건

| 순서 | 개선 전 확인한 화면 | 바꿀 내용과 이유 | 수정 후 확인할 장면 |
| --- | --- | --- | --- |
| 1. 휴대폰 넘기기 · 완료 | 단서는 가려졌고, 다음 차례인 사람은 작은 역할 표시와 안내문에 나왔다. 버튼에는 `선택지 보기`라고 적혀 있었다. [변경 전 화면](baseline/03-handoff.png) | 받을 사람을 가장 먼저 읽는 제목에 넣고, 버튼은 받는 사람이 자기 행동을 확인하는 `휴대폰 받았어요`로 바꿨다. 설명을 읽기 전에 다음 차례와 할 일을 알 수 있도록 했다. | 첫 판에는 `탐정 2`, 역할을 바꾼 다음 판에는 `탐정 1`이 제목에 표시된다. 두 경우 모두 단서를 숨긴 상태에서 버튼을 눌러 사진 선택으로 이동했다. [변경 후 탐정 2](improvements/2026-11-29/handoff-to-detective-2.png) · [변경 후 탐정 1](improvements/2026-11-29/handoff-to-detective-1.png) |
| 2. 시작 화면 역할 안내 · 완료 | 두 사람이 할 일을 한 문장으로 소개했다. [변경 전 화면](improvements/2026-11-29/start-roles-before.png) | 버튼 바로 위에 `탐정 1 · 단서를 읽고 말하기`, `탐정 2 · 힌트를 듣고 사진 고르기`를 한 줄씩 배치했다. 두 사람이 시작 전에 자신이 할 일을 바로 찾아볼 수 있도록 탐정 번호를 굵게 표시했다. | 버튼 위에서 두 역할을 따로 읽을 수 있다. [변경 후 화면](improvements/2026-11-29/start-roles-after.png) |
| 3. 오답 결과 화면 · 완료 | 오답 화면에는 정답 동물과 설명이 나왔다. 어떤 동물을 골랐는지는 화면에 표시되지 않았다. [변경 전 화면](improvements/2026-11-29/incorrect-result-before.png) | `내 선택`과 `정답`을 사진 위에 나란히 배치했다. 두 사람이 방금 고른 동물과 단서가 가리킨 동물을 한눈에 비교할 수 있도록 했다. | 같은 문제에서 붉은여우를 골랐다. 왼쪽에 `내 선택 · 붉은여우`, 오른쪽에 `정답 · 아프리카사바나코끼리`가 표시된다. [변경 후 화면](improvements/2026-11-29/incorrect-result-after.png) |

## 작업할 때 추가할 증거

| 비교 항목 | 실제 구현 요청 원문 | 실제 변경과 이유 | 수정 후 화면·커밋 | 플레이 관찰 |
| --- | --- | --- | --- | --- |
| 휴대폰 넘기기 | 위에 원문 기록 | 받는 탐정 번호를 제목에 표시하고 수신 확인형 버튼으로 변경 | 390 × 844 CSS 픽셀 수정 후 화면 2장 저장 | 모바일 터치 자동 검증 완료. 실제 두 사람의 플레이 관찰은 기록 대기. |
| 시작 화면 역할 안내 | 위에 원문 기록 | 역할 이름과 할 일을 첫 라운드 시작 버튼 바로 위에 배치 | 동일한 390 × 844 CSS 픽셀에서 변경 전후 촬영 | 실제 두 사람의 플레이 관찰은 기록 대기. |
| 오답 결과 화면 | 위에 원문 기록 | 사진 위에 선택한 동물과 정답 동물을 나란히 표시 | 같은 문제와 오답 선택을 재현해 동일한 390 × 844 CSS 픽셀에서 변경 전후 촬영 | 실제 두 사람의 플레이 관찰은 기록 대기. |

전후 화면은 기존 캡처와 같은 390 × 844 CSS 픽셀에서, 같은 동물과 게임 단계로 찍는다. 실제로 플레이하며 막혔던 행동이나 질문을 간단히 적고, 그 관찰 때문에 바꾼 점은 변경 이유에 남긴다.

동물 문제는 4종에서 70종으로 늘렸다. 종마다 단서 두 가지와 정답 설명, 사진 출처를 넣었다. 같은 접속에서 70종이 한 번씩 정답으로 나오도록 섞고, 매 라운드는 네 장 중 한 장을 고르게 구성했다. 문제 확장은 휴대폰 넘기기 디자인 개선과 함께 영상에서 시연할 수 있다. [추가 문제](../src/species-questions.js) · [사진 출처](../src/photo-credits.json)

## 5라운드와 발견 도감, 사진 API

> DB와 API 실제 구동이 정상적인지까지 확인하고 커밋 후 배포해

한 판을 5라운드로 구성하고 정답으로 맞힌 동물을 도감에 남기도록 했다. 같은 브라우저에서 다시 접속해도 저장된 기록을 볼 수 있다. 사진 선택 화면에 필요한 파일을 Wikimedia Commons에서 불러오고, 요청이 실패하면 게임에 포함된 사진을 표시한다.

영상에서는 5라운드 종료 후 최종 점수와 새로 발견한 동물을 보여주고, 브라우저를 다시 연 뒤 같은 기록이 조회되는 장면을 넣는다. 사진 API 시연은 네 장 중 하나의 실제 Wikimedia 이미지 요청과 표시를 함께 보여준다.

## 과정 영상 구성 초안

2분 20초 기준으로 첫 12초에 게임과 기준 버전을 소개한다. 이후 비교 3건에 36초씩 써서 각각 **변경 전 → 실제 AI 요청 → 변경 후 → 바꾼 이유**를 보여준다. 마지막 20초에는 수정된 휴대폰 넘기기부터 결과까지 이어서 시연한다. 제출용은 2~3분 MP4로 만들고 Claude 또는 Codex로 작성한 영상 코드를 `video/`에 커밋한다. [패들릿 과제안내](https://padlet.com/limtaehyeong/15-s025jqwfv5267xpqq43o/wish/XGyBQb3KDqM9ZL6K)

## 12월 3일 어린이용 디자인 개선

> 좋아, 이제 디자인을 바꾸고 싶어 평범한 AI 디자인 말고 어린이들이 즐거울 수 있는 것으로 지금 디자인은 너무 단조롭고 폰트도 지겨워 어린이들이 흥미를 갖을 수 있는 디자인으로 바꿔봐

| 화면 | 바꾼 점과 이유 | 모바일 비교 |
| --- | --- | --- |
| 시작 | 명조 제목과 사진 모음을 둥근 주아체 제목과 여우 탐정 삽화로 바꿨다. 첫 화면에서 놀이의 주제를 보여주고, 두 탐정의 할 일과 시작 버튼을 이어서 읽을 수 있게 했다. | [변경 전](improvements/2026-12-03/start-before.png) · [변경 후](improvements/2026-12-03/start-after.png) |
| 사진 선택 | 사진에 스티커처럼 두꺼운 테두리를 두르고 선택 시 체크를 표시했다. 색을 구별하기 어려워도 자신이 고른 사진을 알 수 있고, 위쪽에서 현재 단계를 확인할 수 있다. | [변경 전](improvements/2026-12-03/choices-before.png) · [변경 후](improvements/2026-12-03/choices-after.png) |

전후 화면은 390 × 844 CSS 픽셀에서 같은 문제로 촬영했다. 단서 화면에는 번호가 붙은 메모지를, 넘기기 화면에는 두 탐정 번호와 이동 방향을 추가했다. 결과 화면의 `내 선택`과 `정답`은 서로 다른 카드로 구분했다. [주아체 원본과 라이선스](https://github.com/google/fonts/tree/main/ofl/jua) · [앱에 사용한 여우 삽화](../src/art/fox-detective.webp)

### ImageGen에 입력한 여우 삽화 요청

> Original illustration for a Korean elementary-school cooperative animal detective game. Wide 3:2 composition, designed for a 16:10 crop. Create a cheerful orange fox mascot wearing a teal neckerchief and small ochre explorer's cap, looking through a big round magnifying glass at three navy animal footprints on a sandy trail. Fox centered slightly right, with full face, hat, magnifier and main pawprints all in the central 75% of image. Surround it with a playful outdoors field-guide scene: simple rounded mint bushes, oversized paper leaves, a pale turquoise sky, soft grass, little wildflowers. Art direction: exceptionally charming modern children's picture-book cut-paper collage, crisp bold navy outlines, layered cut cardstock, subtle printed texture, coral orange, butter yellow, jade and mint. Flat illustrations and large clean shapes, friendly bright expression, generous breathing room. Absolutely no lettering, logo, words, watermarks, UI, cards or border. This is the illustration asset itself, not a mockup.
