#!/usr/bin/env python3
"""Create the two original Gutta Moments background tracks.

These are simple, slow synthesized pieces written for this project. They use
only sine/triangle harmonics, soft envelopes, and gentle filtered noise. No
third-party samples or melodies are used. Output is WAV; convert to MP3 with
ffmpeg (see README).
"""
import math
import random
import struct
import sys
import wave
from pathlib import Path

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public" / "audio"
OUT.mkdir(parents=True, exist_ok=True)

NOTE = {}
for octave in range(1, 8):
    for i, name in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]):
        midi = 12 * (octave + 1) + i
        NOTE[f"{name}{octave}"] = 440.0 * (2 ** ((midi - 69) / 12))


def add_tone(buf, start, dur, freq, amp, kind="music", pan=0.0, attack=0.012, release=0.4):
    """Mix one soft note into a mono float buffer at start (seconds)."""
    i0 = int(start * SR)
    n = int(dur * SR)
    if freq <= 0:
        return
    two_pi = 2 * math.pi
    l_gain = amp * (1.0 - max(0.0, pan)) * 0.82
    r_gain = amp * (1.0 + min(0.0, pan)) * 0.82
    for i in range(n):
        idx = i0 + i
        if idx >= len(buf):
            break
        t = i / SR
        env = min(1.0, t / max(0.001, attack))
        env *= math.exp(-t / (release if kind == "music" else 2.4))
        if kind == "music":
            # celesta / music box: fundamental + soft upper partials
            s = math.sin(two_pi * freq * t) * 0.72
            s += math.sin(two_pi * freq * 2.0 * t) * 0.16 * math.exp(-t * 5)
            s += math.sin(two_pi * freq * 4.01 * t) * 0.06 * math.exp(-t * 9)
        elif kind == "piano":
            s = math.sin(two_pi * freq * t) * 0.62
            s += math.sin(two_pi * freq * 2.0 * t) * 0.22 * math.exp(-t * 2.2)
            s += math.sin(two_pi * freq * 3.0 * t) * 0.10 * math.exp(-t * 3.5)
            s += math.sin(two_pi * freq * 4.0 * t) * 0.04 * math.exp(-t * 5.0)
        else:  # pad
            s = math.sin(two_pi * freq * t) * 0.6 + math.sin(two_pi * freq * 1.006 * t + 0.7) * 0.4
            env *= min(1.0, (dur - t) / 0.9) if t > dur - 0.9 else 1.0
        sample = s * env
        buf[idx][0] += sample * l_gain
        buf[idx][1] += sample * r_gain


def write_wav(name, buf):
    path = OUT / f"{name}.wav"
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        frames = bytearray()
        for l, r in buf:
            l = max(-1.0, min(1.0, l))
            r = max(-1.0, min(1.0, r))
            frames += struct.pack("<hh", int(l * 32767), int(r * 32767))
        w.writeframes(bytes(frames))
    print(f"wrote {path} ({len(buf) / SR:.1f}s)")


def paper_waltz():
    bpm = 92
    beat = 60.0 / bpm
    bars = 16
    total = bars * 3 * beat + 1.0
    buf = [[0.0, 0.0] for _ in range(int(total * SR))]
    chords = [
        ["F3", "A3", "C4", "E4"],
        ["C3", "E3", "G3", "C4"],
        ["D3", "F3", "A3", "C4"],
        ["A#2", "D3", "F3", "A3"],
    ]
    melody = [
        ["A5", None, "C6", "A5", None, "F5"],
        ["G5", None, "E5", "G5", None, None],
        ["F5", "A5", None, "D6", "C6", None],
        ["A5", None, "F5", None, None, None],
    ]
    for bar in range(bars):
        chord = chords[bar % 4]
        t0 = bar * 3 * beat
        for n in chord:
            add_tone(buf, t0, 3 * beat + 0.7, NOTE[n] / 2, 0.075, "pad", -0.25, 0.35, 2.2)
        # waltz: low bass on 1, soft piano chord on 2 and 3
        add_tone(buf, t0, 1.4, NOTE[chord[0]] / 2, 0.15, "piano", -0.1, 0.01, 1.0)
        for step in (1, 2):
            for n in chord[1:]:
                add_tone(buf, t0 + step * beat, 0.7, NOTE[n], 0.045, "piano", 0.12, 0.006, 0.5)
        line = melody[(bar // 2) % 4] if bar % 2 == 0 else melody[(bar // 2 + 1) % 4]
        if bar >= 8:
            line = melody[(bar // 4) % 4]
        for k, n in enumerate(line):
            if n and not (bar % 4 == 3 and k > 2):
                add_tone(buf, t0 + k * (beat / 2), 1.2, NOTE[n], 0.085, "music", 0.25, 0.008, 0.8)
                if bar % 4 == 1 and k == 0:
                    add_tone(buf, t0 + k * (beat / 2) + 0.025, 1.1, NOTE[n] * 2, 0.03, "music", -0.3, 0.008, 0.6)
    # gentle air layer
    rnd = random.Random(7)
    for i in range(len(buf)):
        t = i / SR
        fade = min(1.0, t / 1.6) * min(1.0, (total - t) / 2.0)
        air = (rnd.random() - 0.5) * 0.008
        buf[i][0] = (buf[i][0] + air) * fade
        buf[i][1] = (buf[i][1] + air * 0.8) * fade
    write_wav("paper-waltz", buf)


def slow_sunday():
    bpm = 74
    beat = 60.0 / bpm
    bars = 12
    total = bars * 4 * beat + 1.2
    buf = [[0.0, 0.0] for _ in range(int(total * SR))]
    chords = [
        ["C3", "G3", "C4", "E4", "G4"],
        ["G2", "D3", "G3", "B3", "D4"],
        ["A2", "E3", "A3", "C4", "E4"],
        ["F2", "C3", "F3", "A3", "C4"],
    ]
    patterns = [
        [0, 1, 2, 3, 4, 3, 2, 1],
        [0, 2, 1, 3, 4, 2, 3, 1],
    ]
    for bar in range(bars):
        chord = chords[bar % 4]
        t0 = bar * 4 * beat
        add_tone(buf, t0, 4 * beat + 0.8, NOTE[chord[0]] / 2, 0.11, "pad", -0.2, 0.5, 2.6)
        add_tone(buf, t0, 4 * beat + 0.8, NOTE[chord[2]] / 2, 0.06, "pad", 0.22, 0.6, 2.2)
        pat = patterns[bar % 2]
        for step, ci in enumerate(pat):
            t = t0 + step * (beat / 2)
            note = NOTE[chord[ci]]
            add_tone(buf, t, 1.3, note, 0.12 if ci == 0 else 0.075, "piano", -0.2 + 0.1 * ci, 0.005, 0.8)
        if bar >= 4:
            top = chord[4] if bar % 2 == 0 else chord[3]
            add_tone(buf, t0 + 2 * beat, 2.8, NOTE[top] * 2, 0.022, "pad", 0.3, 0.5, 1.5)
    rnd = random.Random(11)
    for i in range(len(buf)):
        t = i / SR
        fade = min(1.0, t / 1.8) * min(1.0, (total - t) / 2.2)
        air = (rnd.random() - 0.5) * 0.006
        buf[i][0] = (buf[i][0] + air) * fade
        buf[i][1] = (buf[i][1] + air * 0.8) * fade
    write_wav("slow-sunday", buf)


if __name__ == "__main__":
    which = sys.argv[1] if len(sys.argv) > 1 else "all"
    if which in ("all", "paper-waltz"):
        paper_waltz()
    if which in ("all", "slow-sunday"):
        slow_sunday()
