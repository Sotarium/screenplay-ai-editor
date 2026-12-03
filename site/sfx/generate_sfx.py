import math
import struct
import wave
from pathlib import Path

OUT = Path(__file__).parent
SR = 48000

def write_wav(name, samples):
    path = OUT / name
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        frames = b''.join(struct.pack('<h', int(max(-1, min(1, x)) * 32767)) for x in samples)
        w.writeframes(frames)

def env(t, dur, attack=0.015, release=0.12):
    return min(1, t / max(attack, 1e-4)) * min(1, (dur - t) / max(release, 1e-4)) if 0 <= t <= dur else 0

def whoosh():
    dur = 0.52
    out = []
    phase = 0
    for i in range(int(SR * dur)):
        t = i / SR
        f = 180 + 1450 * (t / dur) ** 1.7
        phase += 2 * math.pi * f / SR
        noise = math.sin(phase) * 0.45 + math.sin(phase * 1.73) * 0.18
        out.append(noise * env(t, dur, .02, .18) * (0.55 - .2 * t / dur))
    return out

def pop():
    dur = 0.18
    out = []
    phase = 0
    for i in range(int(SR * dur)):
        t = i / SR
        f = 180 + 520 * math.exp(-t * 24)
        phase += 2 * math.pi * f / SR
        out.append(math.sin(phase) * math.exp(-t * 24) * .72)
    return out

def click():
    dur = 0.09
    out = []
    for i in range(int(SR * dur)):
        t = i / SR
        burst = (1 if (i % 7) < 3 else -1) * math.exp(-t * 62)
        tone = math.sin(2 * math.pi * 1500 * t) * math.exp(-t * 40)
        out.append((burst * .28 + tone * .42) * env(t, dur, .002, .04))
    return out

write_wav('ai-whoosh.wav', whoosh())
write_wav('ai-pop.wav', pop())
write_wav('ai-click.wav', click())
