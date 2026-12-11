#!/usr/bin/env python3
"""
Phase 1: Generate Thai Neural TTS voice-over (th-TH-NiwatNeural) with WordBoundary
timestamps, trim only leading/trailing silence (never mid-phrase), place each line
onto the 26.0 s (780 frames @ 30 fps) beat-sheet timeline, and export:
  - audio/voice_raw.wav  (48 kHz mono float32/int16)
  - src/timing.json      (scene windows, line spans, exact word & cue frames)
"""
import asyncio
import json
import os
import subprocess
import numpy as np
import soundfile as sf
import edge_tts

ROOT = "/home/antigravity/nano-banana-3"
AUDIO_DIR = os.path.join(ROOT, "audio")
SRC_DIR = os.path.join(ROOT, "src")
TMP_DIR = os.path.join(AUDIO_DIR, "lines")
os.makedirs(TMP_DIR, exist_ok=True)
os.makedirs(SRC_DIR, exist_ok=True)

SR = 48000
FPS = 30
TOTAL_DUR = 26.0
TOTAL_FRAMES = int(round(TOTAL_DUR * FPS))
VOICE = "th-TH-NiwatNeural"

# 6 lines aligned to the 13-scene beat sheet (never cut mid-phrase)
LINES = [
    {
        "id": "L1_hook",
        "scene": "S1",
        "text": "วันนี้ ภาพนิ่ง แยกเลเยอร์ ได้เอง.",
        "target_start": 0.16,
        "max_end": 2.42,
        "rate": "+8%",
    },
    {
        "id": "L2_reveal",
        "scene": "S2_S3",
        "text": "Gemini Nano Banana สาม.",
        "target_start": 3.15,
        "max_end": 5.30,
        "rate": "+0%",
    },
    {
        "id": "L3_prompt_q",
        "scene": "S5",
        "text": "อยากแก้อะไรในภาพนี้?",
        "target_start": 7.65,
        "max_end": 9.35,
        "rate": "+4%",
    },
    {
        "id": "L4_typing",
        "scene": "S6",
        "text": "แยกวัตถุเป็นเลเยอร์ พร้อมพื้นโปร่งใส.",
        "target_start": 9.55,
        "max_end": 11.75,
        "rate": "+12%",
    },
    {
        "id": "L5_drop2",
        "scene": "S10",
        "text": "คุมได้ทุกพิกเซล เป๊ะทุกโค้ดสี.",
        "target_start": 16.08,
        "max_end": 18.35,
        "rate": "+6%",
    },
    {
        "id": "L6_try",
        "scene": "S11",
        "text": "ลองใช้ Nano Banana สาม บน Gemini.",
        "target_start": 18.62,
        "max_end": 20.90,
        "rate": "+8%",
    },
]

# Fixed 13-scene beat sheet (seconds & frames)
SCENES = [
    {"id": "S1",  "name": "Hook: Word SLAM",              "start": 0.00,  "end": 2.50},
    {"id": "S2",  "name": "Sparkle Window & Gemini",      "start": 2.50,  "end": 3.50},
    {"id": "S3",  "name": "Drop 1: 3D NANO BANANA 3",     "start": 3.50,  "end": 5.50},
    {"id": "S4",  "name": "Phone Float & Model Picker",   "start": 5.50,  "end": 7.50},
    {"id": "S5",  "name": "Image UI & Question",          "start": 7.50,  "end": 9.50},
    {"id": "S6",  "name": "Kinetic Typing",               "start": 9.50,  "end": 11.00},
    {"id": "S7",  "name": "Fly into Prompt & Chips",      "start": 11.00, "end": 12.00},
    {"id": "S8",  "name": "Send Button & Luminous Wipe",  "start": 12.00, "end": 12.75},
    {"id": "S9",  "name": "White Stage 3D Layers",        "start": 12.75, "end": 16.00},
    {"id": "S10", "name": "Drop 2: Every Pixel & Hex",    "start": 16.00, "end": 18.50},
    {"id": "S11", "name": "Try Nano Banana 3 Mockups",    "start": 18.50, "end": 21.00},
    {"id": "S12", "name": "Orb to Google G Logo",         "start": 21.00, "end": 24.00},
    {"id": "S13", "name": "End Card & CTA",               "start": 24.00, "end": 26.00},
]


async def synth_line(line):
    mp3_path = os.path.join(TMP_DIR, f"{line['id']}.mp3")
    wav_path = os.path.join(TMP_DIR, f"{line['id']}.wav")
    comm = edge_tts.Communicate(
        line["text"],
        voice=VOICE,
        rate=line["rate"],
        boundary="WordBoundary",
    )
    words = []
    with open(mp3_path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({
                    "text": chunk["text"],
                    "offset": chunk["offset"] / 1e7,
                    "duration": chunk["duration"] / 1e7,
                })
    # Convert to 48 kHz mono WAV
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", mp3_path, "-ar", str(SR), "-ac", "1", wav_path],
        check=True,
    )
    audio, sr = sf.read(wav_path, dtype="float32")
    if audio.ndim > 1:
        audio = audio.mean(axis=1)

    # Trim ONLY leading and trailing silence (threshold -46 dBFS, keep 18 ms pad)
    thresh = 10 ** (-46.0 / 20.0)
    nz = np.where(np.abs(audio) > thresh)[0]
    pad = int(0.018 * SR)
    if len(nz) > 0:
        i0 = max(0, int(nz[0]) - pad)
        i1 = min(len(audio), int(nz[-1]) + pad)
    else:
        i0, i1 = 0, len(audio)

    trim_start_s = i0 / SR
    trimmed = audio[i0:i1]
    # Gentle 8 ms fade in/out to avoid any click
    fade = min(int(0.008 * SR), len(trimmed) // 4)
    if fade > 0:
        trimmed[:fade] *= np.linspace(0, 1, fade, dtype="float32")
        trimmed[-fade:] *= np.linspace(1, 0, fade, dtype="float32")

    # Adjust word offsets relative to trimmed clip
    adj_words = []
    for w in words:
        ws = max(0.0, w["offset"] - trim_start_s)
        we = max(ws + 0.05, ws + w["duration"])
        adj_words.append({
            "text": w["text"],
            "local_start": round(ws, 4),
            "local_end": round(we, 4),
        })

    return trimmed, adj_words


async def main():
    timeline = np.zeros(int(round(TOTAL_DUR * SR)), dtype="float32")
    timing_lines = []
    all_words = []

    for line in LINES:
        clip, words = await synth_line(line)
        dur = len(clip) / SR
        t0 = line["target_start"]
        t1 = t0 + dur
        overflow = t1 - line["max_end"]
        print(f"[{line['id']}] dur={dur:.3f}s | {t0:.3f}s -> {t1:.3f}s (max {line['max_end']:.2f}s, diff={overflow:+.3f}s) | words={len(words)}")
        for w in words:
            abs_s = t0 + w["local_start"]
            abs_e = t0 + w["local_end"]
            # Visual cue 1 frame before spoken word
            cue_frame = max(0, int(round(abs_s * FPS)) - 1)
            w_entry = {
                "line_id": line["id"],
                "text": w["text"],
                "start": round(abs_s, 4),
                "end": round(abs_e, 4),
                "start_frame": int(round(abs_s * FPS)),
                "end_frame": int(round(abs_e * FPS)),
                "cue_frame": cue_frame,
            }
            all_words.append(w_entry)
            print(f"    {w_entry['start']:6.3f}s (f{w_entry['start_frame']:03d}, cue f{w_entry['cue_frame']:03d}): {w['text']}")

        s0 = int(round(t0 * SR))
        s1 = min(len(timeline), s0 + len(clip))
        timeline[s0:s1] += clip[: s1 - s0]

        timing_lines.append({
            "id": line["id"],
            "scene": line["scene"],
            "text": line["text"],
            "start": round(t0, 4),
            "end": round(t1, 4),
            "start_frame": int(round(t0 * FPS)),
            "end_frame": int(round(t1 * FPS)),
            "words": [w for w in all_words if w["line_id"] == line["id"]],
        })

    # Normalize raw voice cleanly to -3 dBFS peak before final mastering in build_audio.py
    peak = float(np.max(np.abs(timeline))) or 1.0
    timeline = timeline * (10 ** (-3.0 / 20.0) / peak)

    out_wav = os.path.join(AUDIO_DIR, "voice_raw.wav")
    sf.write(out_wav, timeline, SR, subtype="PCM_24")

    scenes_out = []
    for s in SCENES:
        scenes_out.append({
            "id": s["id"],
            "name": s["name"],
            "start": s["start"],
            "end": s["end"],
            "start_frame": int(round(s["start"] * FPS)),
            "end_frame": int(round(s["end"] * FPS)),
        })

    timing_data = {
        "project": "Today, pixels become layers. — Nano Banana 3",
        "voice": VOICE,
        "handle": "@shz_axen",
        "fps": FPS,
        "duration": TOTAL_DUR,
        "total_frames": TOTAL_FRAMES,
        "bpm": 120,
        "frames_per_beat": 15,
        "scenes": scenes_out,
        "lines": timing_lines,
        "words": all_words,
    }

    out_json = os.path.join(SRC_DIR, "timing.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(timing_data, f, ensure_ascii=False, indent=2)

    print(f"\nSaved {out_wav} and {out_json} successfully.")


if __name__ == "__main__":
    asyncio.run(main())
