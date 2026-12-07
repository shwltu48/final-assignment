import argparse
import json
import math
import os
import re
import subprocess
import tempfile
import wave
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont, ImageOps


HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
ASSETS = HERE / 'assets'
DOCS = ROOT / 'docs'
W, H, FPS = 1920, 1080, 30
INK = '#102f26'
MUTED = '#35584a'
CREAM = '#f7f1de'
PAPER = '#fffaf0'
MINT = '#dcebdd'
GOLD = '#f9d370'
ORANGE = '#a13d26'
LINE = '#c2cbbb'


@dataclass(frozen=True)
class Scene:
    seconds: int
    label: str
    title: str
    reason: str
    narration: str
    screens: tuple[Path, ...] = ()
    prompt: str = ''
    caption: str = ''
    mark: tuple[int, int, int, int] | None = None


def comparison(date, name):
    folder = DOCS / 'improvements' / date
    return folder / f'{name}-before.png', folder / f'{name}-after.png'


SCENES = (
    Scene(11, '기말과제 · 제작 과정', '둘이서 동물 탐정',
          '휴대폰 한 대를 번갈아 들고,\n말로 단서를 주고받는 어린이 2인 게임',
          '휴대폰 한 대로 두 아이가 동물 단서를 주고받아요. 둘이 더 쉽게 함께 놀 수 있도록 네 군데를 바꿨습니다.',
          caption='공개 배포판 · 동물 70종 · 한 판 5라운드'),
    Scene(25, '개선 01 · 시작 화면', '누가 무엇을 할까요?',
          '탐정 번호별로 할 일이 한 줄씩 보이면 두 아이가 시작하기 전에 자기 역할을 바로 찾을 수 있어요.',
          '처음에는 한 문장에 두 사람의 역할을 담았어요. 시작 버튼 위에 탐정 번호와 할 일을 각각 한 줄로 적었습니다. 탐정 일은 단서를 읽어 말하고, 탐정 이는 힌트를 듣고 사진을 골라요. 시작하기 전에 자기 역할을 알 수 있어요.',
          comparison('2026-11-29', 'start-roles'), '시작 화면 역할 안내 개선 요청', '한 문장 안내에서 탐정별 두 줄 안내로'),
    Scene(24, '개선 02 · 라운드 진행', '폰은 건네고, 버튼은 줄이고',
          '단서를 가리면 사진과 받을 탐정이 바로 나와요. 5라운드 한 판에 버튼을 5번 덜 눌러요.',
          '이전에는 단서를 가린 다음, 휴대폰을 받은 사람이 버튼을 다시 눌러야 했어요. 지금은 단서가 사라지면 사진 네 장과 다음 탐정 번호가 바로 나옵니다. 폰을 건네는 놀이는 그대로 하고, 한 판에 버튼을 다섯 번 덜 눌러요.',
          comparison('2026-12-05', 'round-flow'), '12월 5일 라운드 진행 3단계로 단순화', '4단계 → 3단계'),
    Scene(24, '개선 03 · 오답 화면', '내 선택과 정답을 나란히',
          '방금 고른 붉은여우와 정답인 코끼리를 함께 보면, 단서가 가리킨 특징을 돌아볼 수 있어요.',
          '같은 코끼리 문제에서 붉은여우를 골랐어요. 예전 화면에는 정답만 나왔습니다. 이제는 내 선택과 정답을 함께 보여 줘요. 두 아이가 방금 선택한 동물과 단서에 맞는 동물을 보면서 이야기를 이어갈 수 있습니다.',
          comparison('2026-11-29', 'incorrect-result'), '오답 결과 화면 개선 요청', '같은 문제 · 같은 오답 선택'),
    Scene(25, '개선 04 · 사진 API', '다른 사진에서 단서 찾기',
          '같은 동물의 다른 사진에 관찰 질문을 붙였어요. 말로 들었던 특징을 새 사진에서 함께 찾아봐요.',
          '정답 확인 뒤에도 아이들이 함께 관찰할 수 있도록 단서 찾기를 만들었어요. 이전에는 문제에 썼던 사진이 그대로 나왔습니다. 이제 단서 찾기를 열면 외부 사진을 불러와요. 방금 말로 들은 특징을 다른 사진에서 또 찾아볼 수 있습니다.',
          comparison('2026-12-07', 'clue-photo'), '12월 7일 다른 사진에서 단서 찾기', '같은 젠투펭귄 문제'),
    Scene(5, '공개판 시연 · 단서 찾기', '결과에서 단서 찾기를 눌러요',
          '사진 요청은 이 버튼을 열 때 시작돼요.',
          '결과 아래의 단서 찾기를 열어요.',
          (ASSETS / 'live-clue-closed.png',), caption='결과 확인 → 단서 찾기', mark=(33, 582, 356, 632)),
    Scene(8, '공개판 시연 · 단서 찾기', '흰 띠를 찾아볼까요?',
          '젠투펭귄 두 마리의 눈 위를 살펴봐요. 사진 아래에서 촬영자와 출처도 확인할 수 있어요.',
          '다른 사진이 열렸어요. 젠투펭귄 눈 위의 흰 띠를 함께 찾아볼까요?',
          (ASSETS / 'live-clue-open.png',), caption='새 사진 + 관찰 질문 + 출처', mark=(42, 657, 348, 860)),
    Scene(7, '공개판 시연 · 도감 저장', '한 판을 끝내면 기록해요',
          '5라운드 결과는 3개 정답, 새로 발견한 동물은 3종이에요. 이 기록을 도감에 저장했어요.',
          '다섯 문제 중 세 개 정답이에요. 점수와 동물 세 종을 저장했어요.',
          (ASSETS / 'live-db-saved.png',), caption='Cloudflare D1에 저장'),
    Scene(6, '공개판 시연 · 브라우저 다시 열기', '브라우저를 닫고 다시 열었어요',
          '같은 브라우저에서 공개 페이지에 다시 접속해 시작 화면의 발견 도감을 열어요.',
          '브라우저를 닫았다가 다시 열고, 발견 도감을 눌러요.',
          (ASSETS / 'live-db-reopened.png',), caption='같은 브라우저 프로필에서 재접속'),
    Scene(11, '공개판 시연 · 도감 재조회', '발견한 3종과 점수가 그대로',
          '도감에서 발견한 동물 3종과 최근 기록의 3개 정답을 다시 확인했어요.',
          '젠투펭귄과 해달, 사자가 남아 있어요. 최근 기록을 봐도 다섯 개 중 세 개 정답이 그대로입니다.',
          (ASSETS / 'live-db-collection.png',), caption='저장한 발견 기록과 점수 재조회'),
    Scene(7, '기말과제 · 제작 과정', '둘이서 동물 탐정',
          '말로 힌트를 주고, 사진에서 단서를 찾아요.',
          '둘이서 동물 탐정은 공개 페이지에서 바로 플레이할 수 있어요.',
          caption='shwltu48.github.io/final-assignment/'),
)


@lru_cache(maxsize=None)
def font(size, bold=False):
    windows = Path(os.environ.get('WINDIR', 'C:/Windows'))
    name = 'malgunbd.ttf' if bold else 'malgun.ttf'
    return ImageFont.truetype(str(windows / 'Fonts' / name), size)


def text(draw, pos, value, size, color=INK, bold=False):
    draw.text(pos, value, font=font(size, bold), fill=color, anchor='lt')


def paragraph(draw, pos, value, width, size, color=INK, bold=False, leading=13):
    face = font(size, bold)
    x, y = pos
    for part in value.splitlines():
        line = ''
        for word in part.split():
            candidate = f'{line} {word}'.strip()
            if line and draw.textlength(candidate, font=face) > width:
                text(draw, (x, y), line, size, color, bold)
                y += size + leading
                line = word
            else:
                line = candidate
        if line:
            text(draw, (x, y), line, size, color, bold)
            y += size + leading
    return y


def rounded(draw, box, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def paste_rounded(canvas, source, pos, radius):
    mask = Image.new('L', source.size)
    rounded(ImageDraw.Draw(mask), (0, 0, source.width - 1, source.height - 1), radius, 255)
    canvas.paste(source, pos, mask)


def phone(canvas, path, column, mark=None):
    draw = ImageDraw.Draw(canvas)
    x, y, w, h = column
    with Image.open(path) as source:
        image = ImageOps.contain(source.convert('RGB'), (w - 20, h - 20), Image.Resampling.LANCZOS)
        zoom = image.width / source.width
    left, top = x + (w - image.width) // 2, y + (h - image.height) // 2
    rounded(draw, (left - 6, top - 4, left + image.width + 11, top + image.height + 15), 24, '#c6d1bf')
    rounded(draw, (left - 7, top - 7, left + image.width + 7, top + image.height + 7), 23, INK)
    paste_rounded(canvas, image, (left, top), 15)
    if mark:
        x1, y1, x2, y2 = mark
        frame = (left + x1 * zoom, top + y1 * zoom, left + x2 * zoom, top + y2 * zoom)
        rounded(draw, frame, 12, None, '#b54021', 5)


def label(draw, x, y, title, fill):
    width = math.ceil(draw.textlength(title, font=font(23, True))) + 36
    rounded(draw, (x, y, x + width, y + 44), 22, fill)
    text(draw, (x + 18, y + 9), title, 23, INK, True)


def base(scene, start, end):
    canvas = Image.new('RGB', (W, H), CREAM)
    draw = ImageDraw.Draw(canvas)
    for x in range(28, W, 42):
        for y in range(20, H, 42):
            draw.ellipse((x, y, x + 2, y + 2), fill='#ded9c9')

    draw.rectangle((0, 0, W, 80), fill=INK)
    text(draw, (88, 25), scene.label, 26, PAPER, True)
    site = '둘이서 동물 탐정'
    site_x = W - 88 - draw.textlength(site, font=font(25))
    text(draw, (site_x, 26), site, 25, '#c8dfce')
    draw.line((88, 1009, 1832, 1009), fill=LINE, width=2)
    draw.rectangle((88, 1008, 88 + int(1744 * start / end), 1012), fill='#528b6c')
    text(draw, (88, 1029), scene.caption, 23, MUTED)
    return canvas, draw


def quote(section):
    log = (DOCS / 'process-video-log.md').read_text(encoding='utf-8')
    pattern = rf'^#{{2,3}} {re.escape(section)}\s*\n\s*((?:^>[^\n]*\n?)+)'
    match = re.search(pattern, log, re.MULTILINE)
    if not match:
        raise ValueError(f'Missing original prompt in process log: {section}')
    return '\n'.join(line.removeprefix('> ') for line in match.group(1).splitlines())


def draw_case(canvas, draw, scene):
    text(draw, (88, 115), scene.title, 59, INK, True)
    label(draw, 108, 207, '수정 전', '#f2dfcc')
    label(draw, 521, 207, '수정 후', MINT)
    phone(canvas, scene.screens[0], (87, 264, 398, 725))
    phone(canvas, scene.screens[1], (500, 264, 398, 725))

    rounded(draw, (955, 207, 1832, 645), 28, PAPER, LINE, 2)
    text(draw, (995, 243), 'AI에게 실제로 입력한 말', 28, ORANGE, True)
    prompt_bottom = paragraph(draw, (995, 305), quote(scene.prompt), 786, 37, INK, leading=13)
    if prompt_bottom > 625:
        raise ValueError(f'Prompt overflows for {scene.title}')

    rounded(draw, (955, 672, 1832, 986), 28, MINT)
    text(draw, (995, 714), '바꾼 이유', 28, MUTED, True)
    if paragraph(draw, (995, 779), scene.reason, 787, 44, INK, True, leading=15) > 980:
        raise ValueError(f'Reason overflows for {scene.title}')


def draw_demo(canvas, draw, scene):
    label(draw, 146, 173, '실제 배포 화면', MINT)
    phone(canvas, scene.screens[0], (125, 220, 626, 765), scene.mark)
    rounded(draw, (813, 220, 1832, 902), 44, PAPER, LINE, 2)
    y = paragraph(draw, (871, 341), scene.title, 904, 68, INK, True, leading=19)
    draw.rounded_rectangle((872, y + 19, 1032, y + 29), radius=5, fill=GOLD)
    if paragraph(draw, (872, y + 76), scene.reason, 895, 46, MUTED, leading=18) > 890:
        raise ValueError(f'Demo text overflows for {scene.title}')


def draw_cover(canvas, draw, scene):
    with Image.open(ROOT / 'src' / 'art' / 'fox-detective.webp') as source:
        art = ImageOps.fit(source.convert('RGB'), (888, 620), Image.Resampling.LANCZOS, centering=(.55, .5))
    rounded(draw, (948, 244, 1832, 869), 40, '#c6d1bf')
    paste_rounded(canvas, art, (931, 227), 40)
    label(draw, 90, 226, '한 대의 휴대폰 · 두 명의 탐정', GOLD)
    text(draw, (90, 337), scene.title, 84, INK, True)
    paragraph(draw, (92, 509), scene.reason, 800, 38, MUTED, leading=18)
    if scene is SCENES[0]:
        rounded(draw, (92, 724, 848, 804), 19, MINT)
        text(draw, (116, 749), '단서 보기   →   사진 고르기   →   결과 확인', 31, INK, True)


def scene_image(scene, start, duration, path):
    canvas, draw = base(scene, start, duration)
    if scene.prompt:
        draw_case(canvas, draw, scene)
    elif scene.screens:
        draw_demo(canvas, draw, scene)
    else:
        draw_cover(canvas, draw, scene)
    canvas.save(path)


def ffmpeg(*args):
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-hide_banner', '-loglevel', 'error',
                    '-y', *map(str, args)], check=True)


def segment(work, index, scene):
    stem = work / f'{index:02d}'
    audio = stem.with_suffix('.wav')
    clip = stem.with_suffix('.mp4')
    ffmpeg('-loop', 1, '-framerate', FPS, '-i', stem.with_suffix('.png'), '-i', audio,
           '-vf', 'format=yuv420p,fade=t=in:d=0.23',
           '-af', 'adelay=350:all=1,apad', '-t', scene.seconds,
           '-c:v', 'libx264', '-preset', 'veryfast', '-threads:v', 2, '-crf', 18,
           '-c:a', 'aac', '-ar', 48000, '-b:a', '96k', clip)
    return clip


def build(output):
    output = output.resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    duration = sum(scene.seconds for scene in SCENES)
    with tempfile.TemporaryDirectory(prefix='animal-detectives-process-') as directory:
        work = Path(directory)
        narration = work / 'narration.json'
        narration.write_text(json.dumps([scene.narration for scene in SCENES], ensure_ascii=False), encoding='utf-8')
        subprocess.run(['powershell.exe', '-NoProfile', '-File', str(HERE / 'narration.ps1'),
                        '-ScriptPath', str(narration), '-OutputDirectory', str(work)], check=True)

        start = 0
        for index, scene in enumerate(SCENES):
            with wave.open(str(work / f'{index:02d}.wav'), 'rb') as speech:
                length = speech.getnframes() / speech.getframerate()
            if length + .45 > scene.seconds:
                raise ValueError(f'Narration for scene {index + 1} takes {length:.1f} seconds')
            scene_image(scene, start, duration, work / f'{index:02d}.png')
            start += scene.seconds

        with ThreadPoolExecutor(max_workers=3) as pool:
            tasks = [pool.submit(segment, work, index, scene) for index, scene in enumerate(SCENES)]
            chapters = [task.result() for task in tasks]

        playlist = work / 'segments.txt'
        playlist.write_text(''.join(f"file '{clip.name}'\n" for clip in chapters), encoding='ascii')
        ffmpeg('-f', 'concat', '-safe', 1, '-i', playlist, '-c', 'copy', '-movflags', '+faststart', output)
    print(f'{output} ({duration // 60}:{duration % 60:02d}, {W} × {H}, {FPS} fps)')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Render the Animal Detectives process video.')
    parser.add_argument('--output', type=Path, default=HERE / 'output' / 'animal-detectives-process.mp4')
    build(parser.parse_args().output)
