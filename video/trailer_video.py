import argparse
from array import array
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
import json
import math
from pathlib import Path
import subprocess
import tempfile
import wave

from PIL import Image, ImageDraw, ImageOps

from process_video import (ASSETS, CREAM, FPS, GOLD, H, HERE, INK, MINT, PAPER, ROOT, W,
                           ffmpeg, paragraph, paste_rounded, rounded, text)


TRAILER = ASSETS / 'trailer'
SAMPLE_RATE = 24000
TEAL = '#165443'
PEACH = '#f6c38d'
CORAL = '#963e2a'


@dataclass(frozen=True)
class Shot:
    seconds: int
    title: str
    line: str
    speaker: str
    visual: str


SHOTS = (
    Shot(6, '이 동물,\n무슨 동물일까?', '휴대폰 한 대, 탐정 두 명.\n어떤 동물인지 맞혀 봐!', '안내', 'opening'),
    Shot(6, '단서를\n말해요', '눈 위에 하얀 띠가 이어진대.', '탐정 1', 'hint'),
    Shot(5, '휴대폰을\n건네요', '자, 이제 네 차례!', '탐정 1', 'handoff'),
    Shot(9, '사진 네 장 중\n누구일까?', '음… 이 사진이다!', '탐정 2', 'pick'),
    Shot(8, '다른 사진에서\n단서 찾기', '정답! 다른 사진에도 그 띠가 있을까?', '탐정 1', 'observe'),
    Shot(6, '둘이서\n발견했어요!', '여기 있다! 눈 위에 흰 띠!', '탐정 2', 'discovery'),
    Shot(8, '둘이서\n동물 탐정', '친구 한 명과 휴대폰 한 대면\n지금 시작할 수 있어!', '안내', 'end'),
)


def illustration(canvas, filename, box, *, center=(.5, .5)):
    x, y, width, height = box
    with Image.open(filename) as source:
        art = ImageOps.fit(source.convert('RGB'), (width, height), Image.Resampling.LANCZOS, centering=center)
    draw = ImageDraw.Draw(canvas)
    rounded(draw, (x + 13, y + 15, x + width + 13, y + height + 15), 46, '#112f26')
    paste_rounded(canvas, art, (x, y), 46)


def dialogue(draw, shot, y, width=781):
    if shot.speaker == '안내':
        paragraph(draw, (101, y + 20), shot.line, width - 30, 37, INK, True)
        return

    fill, role_color = (MINT, TEAL) if shot.speaker == '탐정 1' else (PEACH, CORAL)
    rounded(draw, (97, y, 97 + width, y + 165), 36, fill)
    text(draw, (127, y + 22), shot.speaker, 25, role_color, True)
    paragraph(draw, (127, y + 65), f'“{shot.line}”', width - 60, 44, INK, True, leading=9)


def scene_image(shot, path):
    gameplay = shot.visual in {'hint', 'pick', 'observe'}
    dark = shot.visual in {'observe', 'end'}
    canvas = Image.new('RGB', (W, H), TEAL if dark else CREAM)
    draw = ImageDraw.Draw(canvas)
    title_color = PAPER if dark else INK

    if gameplay:
        accent = {'hint': MINT, 'pick': GOLD, 'observe': '#34765f'}[shot.visual]
        draw.ellipse((1032, 45, 1780, 1035), fill=accent)
        rounded(draw, (1175, 109, 1613, 987), 37, '#153a30')
        rounded(draw, (1176, 101, 1604, 981), 34, '#102b23')
    elif shot.visual == 'end':
        illustration(canvas, ROOT / 'src/art/fox-detective.webp', (885, 183, 934, 690), center=(.55, .48))
    else:
        asset = 'discovery.webp' if shot.visual == 'discovery' else 'handoff.webp'
        if shot.visual == 'handoff':
            draw.rectangle((0, 0, W, 50), fill=GOLD)
            art_box = (887, 164, 941, 749)
        else:
            art_box = (863, 145, 960, 782)
        illustration(canvas, TRAILER / asset, art_box, center=(.5, .5))

    if shot.visual == 'end':
        paragraph(draw, (96, 188), shot.title, 794, 131, PAPER, True, leading=14)
        label = '친구 한 명 · 휴대폰 한 대'
        text(draw, (105, 566), label, 38, '#d9f0dd', True)
        rounded(draw, (98, 666, 829, 758), 32, GOLD)
        text(draw, (122, 690), 'shwltu48.github.io/final-assignment/', 35, INK, True)
    else:
        label = '둘이서 동물 탐정'
        label_fill = GOLD if shot.visual in {'opening', 'pick', 'observe'} else MINT
        rounded(draw, (98, 119, 410, 180), 30, label_fill)
        text(draw, (124, 137), label, 29, INK, True)
        size = 109 if gameplay else 101
        paragraph(draw, (96, 280), shot.title, 840, size, title_color, True, leading=14)
        dialogue(draw, shot, 677 if gameplay else 699, width=781 if gameplay else 744)

    canvas.save(path)


def render_shot(work, index, shot, cuts):
    still = work / f'shot-{index}.png'
    result = work / f'shot-{index}.mp4'
    scene_image(shot, still)
    if shot.visual in cuts:
        cut = cuts[shot.visual]
        filters = (
            f"[1:v]fps={FPS},scale=390:844,trim=duration={cut['length']},setpts=PTS-STARTPTS,"
            'tpad=stop_mode=clone:stop_duration=2,setsar=1[screen];'
            '[0:v][screen]overlay=x=1195:y=119,format=yuv420p'
        )
        args = ['-loop', 1, '-framerate', FPS, '-i', still, '-ss', cut['start'], '-i', TRAILER / 'gameplay.webm',
                '-filter_complex_threads', 1, '-filter_complex', filters]
    else:
        zoom = f"zoompan=z='1+0.00010*on':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d={shot.seconds * FPS}:s={W}x{H}:fps={FPS}"
        args = ['-i', still, '-vf', f'{zoom},format=yuv420p']
    ffmpeg(*args, '-t', shot.seconds, '-an', '-c:v', 'libx264', '-threads:v', 2,
           '-crf', 18, '-preset', 'fast', result)
    return result


def write_wav(path, samples):
    with wave.open(str(path), 'wb') as track:
        track.setparams((1, 2, SAMPLE_RATE, 0, 'NONE', 'not compressed'))
        track.writeframes(samples.tobytes())


def read_voice(path, speed):
    with wave.open(str(path), 'rb') as track:
        if (track.getnchannels(), track.getsampwidth(), track.getframerate()) != (1, 2, SAMPLE_RATE):
            raise ValueError(f'Unexpected narration audio format: {path.name}')
        source = array('h', track.readframes(track.getnframes()))
    result = array('h')
    for position in range(int((len(source) - 1) / speed)):
        left = position * speed
        index = int(left)
        fraction = left - index
        result.append(round(source[index] * (1 - fraction) + source[index + 1] * fraction))
    return result


def soundtrack(work):
    script = work / 'dialogue.json'
    script.write_text(json.dumps([shot.line.replace('\n', ' ') for shot in SHOTS], ensure_ascii=False), encoding='utf-8')
    subprocess.run(['powershell.exe', '-NoProfile', '-File', str(HERE / 'narration.ps1'),
                    '-ScriptPath', str(script), '-OutputDirectory', str(work)], check=True)

    duration = sum(shot.seconds for shot in SHOTS)
    voices = array('h', [0]) * (duration * SAMPLE_RATE)
    music = array('h', [0]) * len(voices)
    start = 0
    for index, shot in enumerate(SHOTS):
        speed = {'탐정 1': .96, '탐정 2': 1.09, '안내': 1.0}[shot.speaker]
        line = read_voice(work / f'{index:02d}.wav', speed)
        offset = int((start + .37) * SAMPLE_RATE)
        if offset + len(line) > (start + shot.seconds - .15) * SAMPLE_RATE:
            raise ValueError(f'Dialogue exceeds the shot: {shot.visual}')
        voices[offset:offset + len(line)] = line
        start += shot.seconds

    # Short plucked notes form an original backing track under the dialogue.
    tune = (67, 72, 76, 74, 72, 69, 71, 67, 65, 69, 72, 74, 72, 76, 74, 67)
    bass = (48, 55, 53, 55)

    def note(second, midi, gain, decay):
        begin = round(second * SAMPLE_RATE)
        count = min(round(.58 * SAMPLE_RATE), len(music) - begin)
        freq = 440 * 2 ** ((midi - 69) / 12)
        for k in range(count):
            time = k / SAMPLE_RATE
            phase = math.tau * freq * time
            envelope = min(1, time * 180) * math.exp(-decay * time) * min(1, (count - k) / 700)
            music[begin + k] += round(gain * envelope * (math.sin(phase) + .24 * math.sin(phase * 2)))

    beat = 60 / 108
    for step in range(int(duration / (beat / 2))):
        if step % 4 != 3:
            note(step * beat / 2, tune[step % len(tune)], 1330, 9)
        if step % 4 == 0:
            note(step * beat / 2, bass[(step // 4) % len(bass)], 1050, 7)

    write_wav(work / 'voices.wav', voices)
    write_wav(work / 'music.wav', music)


def build(output):
    output = output.resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    cuts = json.loads((TRAILER / 'gameplay-cuts.json').read_text(encoding='utf-8'))
    with tempfile.TemporaryDirectory(prefix='animal-detectives-trailer-') as directory:
        work = Path(directory)
        soundtrack(work)
        with ThreadPoolExecutor(max_workers=3) as pool:
            jobs = [pool.submit(render_shot, work, index, shot, cuts) for index, shot in enumerate(SHOTS)]
            clips = [job.result() for job in jobs]

        playlist = work / 'shots.txt'
        playlist.write_text(''.join(f"file '{clip.name}'\n" for clip in clips), encoding='ascii')
        duration = sum(shot.seconds for shot in SHOTS)
        filters = (f'[2:a]afade=t=out:st={duration - 1.2}:d=1.2[music];'
                   '[1:a][music]amix=inputs=2:normalize=0,alimiter=limit=0.90:level=0[audio]')
        ffmpeg('-f', 'concat', '-safe', 1, '-i', playlist, '-i', work / 'voices.wav', '-i', work / 'music.wav',
               '-filter_complex', filters, '-map', '0:v:0', '-map', '[audio]', '-c:v', 'copy',
               '-c:a', 'aac', '-ar', 48000, '-b:a', '128k', '-t', duration, '-movflags', '+faststart', output)
    print(f'{output} ({duration} s, {W} × {H}, {FPS} fps)')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Render the Animal Detectives trailer.')
    parser.add_argument('--output', type=Path, default=HERE / 'output' / 'animal-detectives-trailer.mp4')
    build(parser.parse_args().output)
