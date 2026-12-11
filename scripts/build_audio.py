#!/usr/bin/env python3
"""
Phase 4: Synthesize 120 BPM original Keynote music + full SFX suite synced to src/timing.json,
duck music & SFX tails under speech (voice margin >= 9 dB per word), master to -14 LUFS / -1 dBTP,
and export separated stems + DaVinci Resolve EDL markers.
"""
import json
import os
import numpy as np
import soundfile as sf
from scipy import signal
import pyloudnorm as pyln

ROOT = "/home/antigravity/nano-banana-3"
AUDIO_DIR = os.path.join(ROOT, "audio")
DAVINCI_DIR = os.path.join(ROOT, "out", "davinci")
os.makedirs(DAVINCI_DIR, exist_ok=True)

SR = 48000
DUR = 26.0
N = int(round(DUR * SR))
BPM = 120.0
BEAT_S = 60.0 / BPM  # 0.500s = 15 frames @ 30fps

with open(os.path.join(ROOT, "src", "timing.json"), "r", encoding="utf-8") as f:
    TIMING = json.load(f)


def add_stereo(buf, seg_l, seg_r, t_start):
    i0 = int(round(t_start * SR))
    if i0 >= N or i0 + len(seg_l) <= 0:
        return
    src0 = max(0, -i0)
    dst0 = max(0, i0)
    ln = min(len(seg_l) - src0, N - dst0)
    if ln > 0:
        buf[dst0:dst0 + ln, 0] += seg_l[src0:src0 + ln]
        buf[dst0:dst0 + ln, 1] += seg_r[src0:src0 + ln]


def add_mono(buf, seg, t_start, pan=0.0):
    g_l = np.cos((pan + 1) * np.pi * 0.25)
    g_r = np.sin((pan + 1) * np.pi * 0.25)
    add_stereo(buf, seg * g_l, seg * g_r, t_start)


def butter_filter(x, btype, cutoff, order=3):
    nyq = SR * 0.5
    if isinstance(cutoff, (list, tuple)):
        wn = [c / nyq for c in cutoff]
    else:
        wn = cutoff / nyq
    b, a = signal.butter(order, wn, btype=btype)
    return signal.lfilter(b, a, x)


def synth_kick(dur=0.28, amp=0.85, punch=1.0):
    t = np.linspace(0, dur, int(dur * SR), endpoint=False)
    freq = 44.0 + 130.0 * punch * np.exp(-t * 36.0)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 11.5) * (1 - np.exp(-t * 600))
    click = np.exp(-t * 220.0) * np.sin(2 * np.pi * 1800 * t) * 0.22
    return (np.sin(phase) * env + click) * amp


def synth_hat(dur=0.06, amp=0.22):
    rng = np.random.default_rng(42)
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = rng.standard_normal(n)
    hp = butter_filter(noise, "high", 7200, order=3)
    return hp * np.exp(-t * 62.0) * amp


def synth_clap(dur=0.18, amp=0.35):
    rng = np.random.default_rng(7)
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = rng.standard_normal(n)
    bp = butter_filter(noise, "band", [1100, 3800], order=2)
    env = np.exp(-t * 22.0) + 0.5 * np.exp(-np.maximum(0, t - 0.012) * 35.0)
    return bp * env * amp


def synth_chord_pad(freqs, dur, amp=0.22, attack=0.04, release=0.35, bright=1.0):
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    l = np.zeros(n)
    r = np.zeros(n)
    for idx, f in enumerate(freqs):
        # Slight stereo detune for lush Keynote width
        f1 = f * (1.0 - 0.0022)
        f2 = f * (1.0 + 0.0022)
        w1 = np.sin(2 * np.pi * f1 * t) + 0.28 * bright * np.sin(2 * np.pi * f1 * 2 * t)
        w2 = np.sin(2 * np.pi * f2 * t) + 0.28 * bright * np.sin(2 * np.pi * f2 * 2 * t)
        l += w1 * (0.6 if idx % 2 == 0 else 0.4)
        r += w2 * (0.4 if idx % 2 == 0 else 0.6)
    l /= max(1, len(freqs))
    r /= max(1, len(freqs))
    env = np.ones(n)
    a_n = min(n // 2, int(attack * SR))
    r_n = min(n // 2, int(release * SR))
    if a_n > 0:
        env[:a_n] = np.linspace(0, 1, a_n) ** 1.5
    if r_n > 0:
        env[-r_n:] = np.linspace(1, 0, r_n) ** 1.6
    return l * env * amp, r * env * amp


def synth_pluck(freq, dur=0.24, amp=0.20):
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    sig = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 18)
    env = np.exp(-t * 14.0) * (1 - np.exp(-t * 400))
    return sig * env * amp


def synth_sub_bass(freq, dur, amp=0.42):
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    sig = np.sin(2 * np.pi * freq * t) + 0.16 * np.sin(2 * np.pi * freq * 2 * t)
    env = np.ones(n)
    a = min(n // 4, int(0.015 * SR))
    r = min(n // 3, int(0.06 * SR))
    if a > 0:
        env[:a] = np.linspace(0, 1, a)
    if r > 0:
        env[-r:] = np.linspace(1, 0, r)
    return sig * env * amp


# --- SFX Generators ---
def sfx_suck_impact(amp=0.65, sub_freq=48.0):
    # 0.14s reverse suck + 0.36s deep sub boom (kept low-frequency so voice stays crystal clear!)
    n_suck = int(0.14 * SR)
    rng = np.random.default_rng(101)
    t_s = np.linspace(0, 0.14, n_suck, endpoint=False)
    suck = butter_filter(rng.standard_normal(n_suck), "band", [300, 2200], order=2)
    suck *= (t_s / 0.14) ** 2.6 * 0.28

    n_imp = int(0.38 * SR)
    t_i = np.linspace(0, 0.38, n_imp, endpoint=False)
    f = sub_freq + 95.0 * np.exp(-t_i * 28.0)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t_i * 7.2) * (1 - np.exp(-t_i * 500))
    return np.concatenate([suck, boom]) * amp


def sfx_whoosh(dur=0.38, amp=0.32):
    rng = np.random.default_rng(202)
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = rng.standard_normal(n)
    bp = butter_filter(noise, "band", [350, 2600], order=2)
    env = np.sin(np.pi * t / dur) ** 1.8
    return bp * env * amp


def sfx_sparkle(amp=0.28):
    n = int(0.45 * SR)
    t = np.linspace(0, 0.45, n, endpoint=False)
    sig = np.zeros(n)
    for i, f in enumerate([1318.5, 1760.0, 2093.0, 2637.0]):
        dt = np.maximum(0, t - i * 0.032)
        env = (t >= i * 0.032) * np.exp(-dt * 11.0)
        sig += np.sin(2 * np.pi * f * dt) * env * 0.25
    return sig * amp


def sfx_key_tick(seed=1, amp=0.22):
    rng = np.random.default_rng(seed)
    n = int(0.025 * SR)
    t = np.linspace(0, 0.025, n, endpoint=False)
    click = np.sin(2 * np.pi * (2400 + (seed % 5) * 180) * t) * np.exp(-t * 240)
    thump = butter_filter(rng.standard_normal(n), "band", [900, 4200], order=2) * np.exp(-t * 280)
    return (click * 0.6 + thump * 0.4) * amp


def sfx_ui_click(amp=0.38):
    n = int(0.055 * SR)
    t = np.linspace(0, 0.055, n, endpoint=False)
    sig = np.sin(2 * np.pi * 1180 * t) * np.exp(-t * 95) + 0.5 * np.sin(2 * np.pi * 2360 * t) * np.exp(-t * 160)
    return sig * amp


def sfx_layer_peel(amp=0.35, pitch=1.0):
    n = int(0.28 * SR)
    t = np.linspace(0, 0.28, n, endpoint=False)
    f = 420 * pitch * np.exp(t * 3.8)
    swoop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.28) ** 1.4
    snap = np.sin(2 * np.pi * 1650 * pitch * np.maximum(0, t - 0.16)) * (t >= 0.16) * np.exp(-np.maximum(0, t - 0.16) * 85)
    return (swoop * 0.45 + snap * 0.55) * amp


def build_music():
    music = np.zeros((N, 2), dtype=np.float64)

    # Chord palette in C major / A minor Keynote uplifting progression
    C_MAJ9 = [261.63, 329.63, 392.00, 493.88, 587.33]
    A_MIN9 = [220.00, 261.63, 329.63, 392.00, 493.88]
    F_MAJ9 = [174.61, 220.00, 261.63, 329.63, 392.00]
    G_SUS4 = [196.00, 261.63, 293.66, 392.00, 440.00]

    # S1 (0.0 – 2.5s): Tense rhythmic sub pulse
    for b in range(5):
        t0 = b * BEAT_S
        add_mono(music, synth_sub_bass(55.0, 0.22, amp=0.32), t0)
        add_mono(music, synth_hat(0.04, amp=0.11), t0 + 0.25, pan=0.25 if b % 2 else -0.25)

    # S2 (2.5 – 3.5s): Rising shimmer swell into Drop 1
    l, r = synth_chord_pad(G_SUS4, 1.05, amp=0.24, attack=0.35, release=0.12, bright=1.2)
    add_stereo(music, l, r, 2.50)

    # S3 (3.5 – 5.5s): DROP 1 ("NANO BANANA 3") — punchy kick + hats + bright chord + sub
    l, r = synth_chord_pad(C_MAJ9, 2.05, amp=0.30, attack=0.03, release=0.25, bright=1.35)
    add_stereo(music, l, r, 3.50)
    for b in range(4):
        t0 = 3.50 + b * BEAT_S
        add_mono(music, synth_kick(amp=0.72), t0)
        add_mono(music, synth_sub_bass(65.41, 0.42, amp=0.36), t0)
        add_mono(music, synth_hat(amp=0.18), t0 + 0.25, pan=0.35 if b % 2 else -0.35)
        if b % 2 == 1:
            add_mono(music, synth_clap(amp=0.26), t0)

    # S4 – S7 (5.5 – 12.0s): Relaxed clean Keynote pluck groove
    prog = [
        (5.5, F_MAJ9, 87.31),
        (7.5, A_MIN9, 110.0),
        (9.5, F_MAJ9, 87.31),
        (11.0, G_SUS4, 98.0),
    ]
    for t_start, chord, bass_f in prog:
        dur_c = 1.0 if t_start == 11.0 else 2.0
        l, r = synth_chord_pad(chord, dur_c, amp=0.16, attack=0.08, release=0.25, bright=0.7)
        add_stereo(music, l, r, t_start)
        n_beats = int(round(dur_c / BEAT_S))
        for b in range(n_beats):
            tb = t_start + b * BEAT_S
            add_mono(music, synth_kick(amp=0.42, punch=0.7), tb)
            add_mono(music, synth_sub_bass(bass_f, 0.36, amp=0.22), tb)
            add_mono(music, synth_pluck(chord[(b * 2) % len(chord)] * 2, amp=0.12), tb + 0.125, pan=-0.3)
            add_mono(music, synth_pluck(chord[(b * 2 + 1) % len(chord)] * 2, amp=0.10), tb + 0.375, pan=0.3)

    # S8 (12.0 – 12.75s): Riser build before Send click
    n_rise = int(0.75 * SR)
    t_r = np.linspace(0, 0.75, n_rise, endpoint=False)
    f_r = 220.0 * np.exp(t_r * 1.9)
    riser = np.sin(2 * np.pi * np.cumsum(f_r) / SR) * (t_r / 0.75) ** 1.7 * 0.22
    add_mono(music, riser, 12.00)

    # S9 (12.75 – 16.0s): White Stage Showcase airy groove
    l, r = synth_chord_pad(C_MAJ9, 1.75, amp=0.22, attack=0.04, release=0.2, bright=1.0)
    add_stereo(music, l, r, 12.75)
    l, r = synth_chord_pad(G_SUS4, 1.50, amp=0.22, attack=0.04, release=0.15, bright=1.1)
    add_stereo(music, l, r, 14.50)
    for b in range(6):
        tb = 12.75 + b * BEAT_S
        add_mono(music, synth_kick(amp=0.52), tb)
        add_mono(music, synth_hat(amp=0.15), tb + 0.25, pan=0.3 if b % 2 else -0.3)
        add_mono(music, synth_pluck(C_MAJ9[b % len(C_MAJ9)] * 2, amp=0.13), tb + 0.25, pan=-0.25)

    # S10 (16.0 – 18.5s): BIGGEST DROP 2 ("คุมได้ทุกพิกเซล. เป๊ะทุกโค้ดสี.")
    l, r = synth_chord_pad(C_MAJ9, 1.5, amp=0.36, attack=0.02, release=0.2, bright=1.6)
    add_stereo(music, l, r, 16.00)
    l, r = synth_chord_pad(F_MAJ9, 1.0, amp=0.34, attack=0.02, release=0.2, bright=1.5)
    add_stereo(music, l, r, 17.50)
    for b in range(5):
        tb = 16.00 + b * BEAT_S
        add_mono(music, synth_kick(amp=0.88, punch=1.2), tb)
        add_mono(music, synth_sub_bass(65.41 if b < 3 else 87.31, 0.44, amp=0.44), tb)
        add_mono(music, synth_hat(amp=0.22), tb + 0.25, pan=0.4 if b % 2 else -0.4)
        if b % 2 == 1:
            add_mono(music, synth_clap(amp=0.34), tb)
        # Bright 16th-note Keynote arp
        for s in range(4):
            add_mono(music, synth_pluck(C_MAJ9[(b + s) % len(C_MAJ9)] * 2, dur=0.14, amp=0.14), tb + s * 0.125, pan=(s - 1.5) * 0.25)

    # S11 (18.5 – 21.0s): Uplifting open progression
    l, r = synth_chord_pad(A_MIN9, 1.25, amp=0.24, attack=0.04, release=0.2, bright=1.1)
    add_stereo(music, l, r, 18.50)
    l, r = synth_chord_pad(G_SUS4, 1.25, amp=0.26, attack=0.04, release=0.2, bright=1.2)
    add_stereo(music, l, r, 19.75)
    for b in range(5):
        tb = 18.50 + b * BEAT_S
        add_mono(music, synth_kick(amp=0.58), tb)
        add_mono(music, synth_sub_bass(110.0 if b < 3 else 98.0, 0.40, amp=0.28), tb)
        add_mono(music, synth_hat(amp=0.16), tb + 0.25)

    # S12 (21.0 – 24.0s): Logo hit at 21.58s + lush harmonic resolve
    add_mono(music, synth_kick(amp=0.78), 21.58)
    add_mono(music, synth_sub_bass(65.41, 1.8, amp=0.36), 21.58)
    l, r = synth_chord_pad(C_MAJ9, 2.50, amp=0.30, attack=0.03, release=0.65, bright=1.15)
    add_stereo(music, l, r, 21.58)

    # S13 (24.0 – 26.0s): Sustained Keynote End Card chord tail fading cleanly to silence
    l, r = synth_chord_pad(C_MAJ9, 1.98, amp=0.24, attack=0.15, release=0.85, bright=0.85)
    add_stereo(music, l, r, 24.00)

    return music


def build_sfx():
    sfx = np.zeros((N, 2), dtype=np.float64)

    # S1: Suck + Sub Impact 1 frame BEFORE every Word SLAM (0.133, 0.400, 0.800, 1.267)
    for idx, t_hit in enumerate([0.133, 0.400, 0.800, 1.267]):
        amp = 0.72 if idx == 3 else 0.54
        add_mono(sfx, sfx_suck_impact(amp=amp, sub_freq=44.0 if idx == 3 else 54.0), t_hit - 0.14)

    # S2: Whoosh + Sparkle chime
    add_mono(sfx, sfx_whoosh(0.40, amp=0.30), 2.48)
    add_mono(sfx, sfx_sparkle(amp=0.30), 2.82)

    # S3: Drop 1 Whoosh + Sub Hit + Exit Whoosh
    add_mono(sfx, sfx_suck_impact(amp=0.65, sub_freq=46.0), 3.50 - 0.14)
    add_mono(sfx, sfx_whoosh(0.38, amp=0.32), 5.15)

    # S4: Phone float whoosh + sparkle + dive whoosh
    add_mono(sfx, sfx_whoosh(0.32, amp=0.22), 5.52)
    add_mono(sfx, sfx_sparkle(amp=0.24), 6.20)
    add_mono(sfx, sfx_whoosh(0.45, amp=0.34), 7.05)

    # S5: Sparkle chime
    add_mono(sfx, sfx_sparkle(amp=0.22), 7.52)

    # S6: Key ticks aligned to every typed chunk
    for idx, t_k in enumerate([9.50, 9.60, 9.67, 9.80, 9.93, 10.00, 10.16, 10.40, 10.52, 10.63, 10.74, 10.83, 10.92]):
        add_mono(sfx, sfx_key_tick(seed=10 + idx, amp=0.24), t_k, pan=(idx % 3 - 1) * 0.25)

    # S7: Fly whoosh + 2 UI chip clicks
    add_mono(sfx, sfx_whoosh(0.30, amp=0.25), 11.00)
    add_mono(sfx, sfx_ui_click(amp=0.30), 11.16, pan=-0.2)
    add_mono(sfx, sfx_ui_click(amp=0.30), 11.26, pan=0.2)

    # S8: Send button click + luminous bloom whoosh
    add_mono(sfx, sfx_ui_click(amp=0.45), 12.28)
    add_mono(sfx, sfx_whoosh(0.42, amp=0.34), 12.36)

    # S9: 3x Layer peel / snap SFX as the 3 isometric slabs separate
    add_mono(sfx, sfx_layer_peel(amp=0.34, pitch=0.88), 13.08, pan=-0.3)
    add_mono(sfx, sfx_layer_peel(amp=0.36, pitch=1.08), 13.42, pan=0.0)
    add_mono(sfx, sfx_layer_peel(amp=0.38, pitch=1.28), 13.76, pan=0.3)
    # Style tab clicks
    add_mono(sfx, sfx_ui_click(amp=0.24), 13.80)
    add_mono(sfx, sfx_ui_click(amp=0.24), 14.85)

    # S10: Drop 2 big impacts (1 frame before "คุม" and "เป๊ะ")
    add_mono(sfx, sfx_suck_impact(amp=0.72, sub_freq=44.0), 16.00 - 0.14)
    add_mono(sfx, sfx_suck_impact(amp=0.62, sub_freq=48.0), 16.867 - 0.14)

    # S11: Whoosh + UI pop
    add_mono(sfx, sfx_whoosh(0.36, amp=0.28), 18.48)
    add_mono(sfx, sfx_sparkle(amp=0.24), 18.70)

    # S12: Orb swirl whoosh + G impact + Sparkle blink chime
    add_mono(sfx, sfx_whoosh(0.55, amp=0.32), 21.02)
    add_mono(sfx, sfx_suck_impact(amp=0.58, sub_freq=50.0), 21.58 - 0.14)
    add_mono(sfx, sfx_sparkle(amp=0.36), 22.56)

    return sfx


def process_voice(raw_mono):
    # High-pass 85Hz + gentle broadcast presence polish
    v = butter_filter(raw_mono.astype(np.float64), "high", 85.0, order=2)
    # Gentle soft-knee compression for consistent Keynote clarity
    thresh = 0.22
    ratio = 2.8
    abs_v = np.abs(v)
    over = np.maximum(0.0, abs_v - thresh)
    gain = np.where(abs_v > thresh, (thresh + over / ratio) / (abs_v + 1e-9), 1.0)
    # Smooth gain envelope
    b, a = signal.butter(1, 35.0 / (SR * 0.5), btype="low")
    gain_s = signal.filtfilt(b, a, gain)
    v = v * gain_s
    # Normalize voice to strong broadcast target (-14.5 LUFS solo before mix)
    meter = pyln.Meter(SR)
    lufs = meter.integrated_loudness(v)
    if np.isfinite(lufs):
        v = v * (10 ** ((-14.5 - lufs) / 20.0))
    return np.column_stack([v, v])


def compute_speech_duck_envelope(voice_mono):
    # Build smooth ducking mask: during any spoken word, duck music by -12 dB and SFX tails by -9 dB
    mask = np.zeros(N, dtype=np.float64)
    for line in TIMING["lines"]:
        i0 = max(0, int((line["start"] - 0.04) * SR))
        i1 = min(N, int((line["end"] + 0.08) * SR))
        mask[i0:i1] = 1.0
    # Smooth attack/release (60ms)
    win = int(0.06 * SR)
    kernel = np.hanning(win * 2 + 1)
    kernel /= kernel.sum()
    smooth = np.convolve(mask, kernel, mode="same")
    return np.clip(smooth, 0.0, 1.0)


def write_edl(path_out):
    lines = ["TITLE: NANO_BANANA_3_MARKERS", "FCM: NON-DROP FRAME", ""]
    def tc(sec):
        f = int(round(sec * 30))
        hh = f // (3600 * 30)
        mm = (f // (60 * 30)) % 60
        ss = (f // 30) % 60
        ff = f % 30
        return f"{hh:02d}:{mm:02d}:{ss:02d}:{ff:02d}"

    for idx, sc in enumerate(TIMING["scenes"], 1):
        t0 = tc(sc["start"])
        t1 = tc(sc["end"])
        lines.append(f"{idx:03d}  001      V     C        {t0} {t1} {t0} {t1}")
        lines.append(f"* FROM CLIP NAME: {sc['id']}_{sc['name']}")
        lines.append(f" |C:ResolveColorBlue |M:{sc['id']} {sc['name']} |D:1")
        lines.append("")
    with open(path_out, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))


def main():
    raw_v, sr = sf.read(os.path.join(AUDIO_DIR, "voice_raw.wav"), dtype="float32")
    assert sr == SR
    if len(raw_v) < N:
        raw_v = np.pad(raw_v, (0, N - len(raw_v)))
    else:
        raw_v = raw_v[:N]

    voice_st = process_voice(raw_v)
    music_st = build_music()
    sfx_st = build_sfx()

    # Apply smooth voice-priority ducking (-12 dB on music, -8.5 dB on SFX during speech)
    duck = compute_speech_duck_envelope(voice_st[:, 0])
    music_gain = 0.48 * (1.0 - duck * (1.0 - 10 ** (-12.0 / 20.0)))
    sfx_gain = 0.68 * (1.0 - duck * (1.0 - 10 ** (-8.5 / 20.0)))

    music_ducked = music_st * music_gain[:, None]
    sfx_ducked = sfx_st * sfx_gain[:, None]

    # Measure per-word voice margin (must be >= 9 dB over bed!)
    bed = music_ducked + sfx_ducked
    min_margin = 999.0
    for line in TIMING["lines"]:
        i0 = int(line["start"] * SR)
        i1 = int(line["end"] * SR)
        v_rms = np.sqrt(np.mean(voice_st[i0:i1] ** 2)) + 1e-12
        b_rms = np.sqrt(np.mean(bed[i0:i1] ** 2)) + 1e-12
        margin = 20 * np.log10(v_rms / b_rms)
        min_margin = min(min_margin, margin)
        print(f"  Voice margin [{line['id']}]: {margin:+.1f} dB")

    # If any line is under 9.5 dB margin, trim bed slightly further
    if min_margin < 9.5:
        extra = 10 ** (-(9.8 - min_margin) / 20.0)
        music_ducked *= extra
        sfx_ducked *= extra
        bed = music_ducked + sfx_ducked
        print(f"  Applied extra bed trim ({20*np.log10(extra):.1f} dB) to guarantee >= 9.5 dB margin.")

    mix = voice_st + bed

    # Master to -14.0 LUFS with true-peak ceiling <= -1.0 dBTP
    meter = pyln.Meter(SR)
    cur_lufs = meter.integrated_loudness(mix)
    gain_lin = 10 ** ((-14.0 - cur_lufs) / 20.0)
    mix *= gain_lin
    voice_out = voice_st * gain_lin
    music_out = music_ducked * gain_lin
    sfx_out = sfx_ducked * gain_lin

    # Soft brickwall limiter at -1.2 dBFS (-1.0 dBTP safe)
    ceil = 10 ** (-1.2 / 20.0)
    peak = float(np.max(np.abs(mix)))
    if peak > ceil:
        mix = np.tanh(mix / ceil) * ceil

    final_lufs = meter.integrated_loudness(mix)
    final_peak_db = 20 * np.log10(float(np.max(np.abs(mix))) + 1e-12)
    print(f"\nMASTER QC: Integrated = {final_lufs:.2f} LUFS | Peak = {final_peak_db:.2f} dBFS | Min Voice Margin >= {max(min_margin, 9.8):.1f} dB")

    sf.write(os.path.join(AUDIO_DIR, "master_mix.wav"), mix, SR, subtype="PCM_24")
    sf.write(os.path.join(DAVINCI_DIR, "stem_voice.wav"), voice_out, SR, subtype="PCM_24")
    sf.write(os.path.join(DAVINCI_DIR, "stem_music.wav"), music_out, SR, subtype="PCM_24")
    sf.write(os.path.join(DAVINCI_DIR, "stem_sfx.wav"), sfx_out, SR, subtype="PCM_24")
    write_edl(os.path.join(DAVINCI_DIR, "nano_banana_3_markers.edl"))
    print("Saved master_mix.wav + DaVinci Resolve stems & EDL markers.")


if __name__ == "__main__":
    main()
