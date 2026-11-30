"""
Synthesizes an original, copyright-free 52-second dynamic electronic / ambient-glass
soundtrack with a 3-act energy arc synced to PrismGlass v2 promo cues:
  - Act 1 (0.0 - 14.4s): Slow spacious glass intro + rising arpeggio build
  - Act 2 (14.4 - 44.8s): Fast-paced 126 BPM driving electronic groove
      (punchy kick, 16th hi-hats, soft snare, sidechained bass, sparkling arps)
  - Act 3 (44.8 - 52.0s): Drums drop out into warm glowing chords & smooth fade-out
Pure NumPy + standard library wave (48 kHz stereo, 16-bit PCM).
"""
import math
import sys
import wave
import numpy as np

SR = 48000
DURATION = 52.0
N = int(SR * DURATION)
t = np.linspace(0.0, DURATION, N, endpoint=False, dtype=np.float64)

BPM = 126.0
BEAT = 60.0 / BPM        # ~0.47619s
STEP16 = BEAT / 4.0      # ~0.11905s


def env_asr(start: float, dur: float, attack: float, release: float) -> np.ndarray:
    e = np.zeros(N, dtype=np.float64)
    i0 = max(0, int(start * SR))
    i1 = min(N, int((start + dur) * SR))
    if i1 <= i0:
        return e
    lt = np.linspace(0.0, (i1 - i0) / SR, i1 - i0, endpoint=False)
    a = np.clip(lt / max(attack, 1e-4), 0.0, 1.0)
    r = np.clip((dur - lt) / max(release, 1e-4), 0.0, 1.0)
    a = 0.5 - 0.5 * np.cos(a * math.pi)
    r = 0.5 - 0.5 * np.cos(r * math.pi)
    e[i0:i1] = np.minimum(a, r)
    return e


def lowpass_smooth(x: np.ndarray, width: int) -> np.ndarray:
    if width <= 1:
        return x
    k = np.ones(width, dtype=np.float64) / width
    return np.convolve(x, k, mode="same")


def add_note(L: np.ndarray, R: np.ndarray, start: float, sig: np.ndarray, pan: float = 0.5):
    i0 = int(start * SR)
    if i0 < 0 or i0 >= N:
        return
    i1 = min(N, i0 + len(sig))
    s = sig[: i1 - i0]
    L[i0:i1] += s * math.cos(pan * math.pi / 2)
    R[i0:i1] += s * math.sin(pan * math.pi / 2)


def make_kick(amp: float = 0.42) -> np.ndarray:
    dur = 0.24
    ln = int(dur * SR)
    lt = np.linspace(0.0, dur, ln, endpoint=False)
    # Punchy electronic pitch sweep 150 Hz -> 46 Hz
    freq = 46.0 + 104.0 * np.exp(-lt / 0.026)
    phase = 2.0 * math.pi * np.cumsum(freq) / SR
    click = np.sin(2.0 * math.pi * 1800.0 * lt) * np.exp(-lt / 0.004) * 0.16
    env = np.clip(lt / 0.003, 0.0, 1.0) * np.exp(-lt / 0.085)
    return (np.sin(phase) * env + click) * amp


def make_hat(rng: np.random.Generator, amp: float = 0.10, open_hat: bool = False) -> np.ndarray:
    dur = 0.14 if open_hat else 0.045
    ln = int(dur * SR)
    lt = np.linspace(0.0, dur, ln, endpoint=False)
    white = rng.standard_normal(ln)
    # High-pass via difference filter twice for crisp metallic sizzle
    hp = np.diff(np.diff(white, prepend=0.0), prepend=0.0)
    decay = 0.055 if open_hat else 0.015
    env = np.clip(lt / 0.0015, 0.0, 1.0) * np.exp(-lt / decay)
    return hp * env * amp


def make_snare(rng: np.random.Generator, amp: float = 0.22) -> np.ndarray:
    dur = 0.17
    ln = int(dur * SR)
    lt = np.linspace(0.0, dur, ln, endpoint=False)
    tone = np.sin(2.0 * math.pi * (210.0 - 55.0 * lt / dur) * lt) * np.exp(-lt / 0.035) * 0.55
    noise = rng.standard_normal(ln)
    noise = np.diff(noise, prepend=0.0) * np.exp(-lt / 0.055) * 0.55
    env = np.clip(lt / 0.002, 0.0, 1.0)
    return (tone + noise) * env * amp


def make_pluck(freq: float, amp: float = 0.11, decay: float = 0.28) -> np.ndarray:
    dur = min(1.0, decay * 3.2)
    ln = int(dur * SR)
    lt = np.linspace(0.0, dur, ln, endpoint=False)
    att = np.clip(lt / 0.005, 0.0, 1.0)
    env = att * np.exp(-lt / decay)
    # Warm bright electronic pluck (fundamental + decaying upper harmonics)
    sig = (
        0.65 * np.sin(2 * math.pi * freq * lt)
        + 0.28 * np.sin(4 * math.pi * freq * lt) * np.exp(-lt / (decay * 0.55))
        + 0.12 * np.sin(6 * math.pi * freq * lt) * np.exp(-lt / (decay * 0.28))
    )
    return sig * env * amp


def make_bass_pulse(freq: float, dur: float, amp: float = 0.20) -> np.ndarray:
    ln = int(dur * SR)
    lt = np.linspace(0.0, dur, ln, endpoint=False)
    att = np.clip(lt / 0.008, 0.0, 1.0)
    rel = np.clip((dur - lt) / 0.04, 0.0, 1.0)
    # Rich analog sub + muted 2nd/3rd harmonics
    sig = (
        0.78 * np.sin(2 * math.pi * freq * lt)
        + 0.24 * np.sin(4 * math.pi * freq * lt) * np.exp(-lt / 0.14)
        + 0.09 * np.sin(6 * math.pi * freq * lt) * np.exp(-lt / 0.08)
    )
    return sig * att * rel * amp


def make_crystal_bell(freq: float, amp: float = 0.12, decay: float = 2.4) -> np.ndarray:
    dur = decay * 2.4
    ln = int(dur * SR)
    lt = np.linspace(0.0, dur, ln, endpoint=False)
    att = np.clip(lt / 0.012, 0.0, 1.0)
    dec = np.exp(-lt / (decay * 0.45))
    sig = (
        0.72 * np.sin(2 * math.pi * freq * lt)
        + 0.22 * np.sin(4 * math.pi * freq * lt) * np.exp(-lt / 0.50)
        + 0.08 * np.sin(6.02 * math.pi * freq * lt) * np.exp(-lt / 0.22)
    )
    return sig * att * dec * amp


def glass_pad_chord(freqs, start: float, dur: float, amp: float = 0.16, attack: float = 1.4, release: float = 1.8):
    e = env_asr(start, dur, attack=attack, release=release)
    L = np.zeros(N, dtype=np.float64)
    R = np.zeros(N, dtype=np.float64)
    for idx, f in enumerate(freqs):
        detune = 1.0 + (idx - len(freqs) / 2) * 0.0018
        lfo = 1.0 + 0.07 * np.sin(2 * math.pi * (0.20 + idx * 0.05) * t + idx)
        sl = np.sin(2 * math.pi * f * detune * t) + 0.20 * np.sin(4 * math.pi * f * detune * t + 0.4)
        sr = np.sin(2 * math.pi * f * (2 - detune) * t + 0.3) + 0.20 * np.sin(4 * math.pi * f * (2 - detune) * t + 0.9)
        pan = 0.30 + 0.40 * (idx / max(1, len(freqs) - 1))
        L += sl * lfo * (1.0 - pan)
        R += sr * lfo * pan
    norm = max(1.0, len(freqs) * 0.65)
    return (L / norm) * e * amp, (R / norm) * e * amp


def riser_swell(rng: np.random.Generator, start: float, dur: float, amp: float = 0.12):
    i0 = max(0, int(start * SR))
    i1 = min(N, int((start + dur) * SR))
    L = np.zeros(N, dtype=np.float64)
    R = np.zeros(N, dtype=np.float64)
    if i1 <= i0:
        return L, R
    lt = np.linspace(0.0, (i1 - i0) / SR, i1 - i0, endpoint=False)
    p = lt / max(dur, 1e-4)
    # Rising pitch shimmer + airy noise sweep
    freq = 280.0 + 920.0 * (p ** 2.2)
    phase = 2.0 * math.pi * np.cumsum(freq) / SR
    noise = lowpass_smooth(rng.standard_normal(i1 - i0), 14)
    env = (p ** 2.0) * np.clip((dur - lt) / 0.08, 0.0, 1.0)
    sig = (0.55 * np.sin(phase) + 0.45 * noise) * env * amp
    L[i0:i1] = sig * 0.92
    R[i0:i1] = sig * 1.08
    return L, R


def simple_stereo_reverb(L: np.ndarray, R: np.ndarray):
    outL = L.copy()
    outR = R.copy()
    taps = [(0.11, 0.24), (0.23, 0.17), (0.37, 0.11), (0.54, 0.07)]
    for delay_s, gain in taps:
        d = int(delay_s * SR)
        outL[d:] += R[:-d] * gain
        outR[d:] += L[:-d] * gain
    return outL, outR


def main(out_wav: str):
    rng = np.random.default_rng(2026)
    padL = np.zeros(N, dtype=np.float64)
    padR = np.zeros(N, dtype=np.float64)
    dryL = np.zeros(N, dtype=np.float64)
    dryR = np.zeros(N, dtype=np.float64)

    # =========================================================================
    # 1. Harmonic Glass Pad Foundation (Full 52s arc)
    # =========================================================================
    # Chord progression in D major / B minor (bright, modern Apple-electronic mood)
    sections = [
        # (start, dur, bass_hz, chord_freqs, arp_notes, pad_amp)
        (0.0,  7.6,  73.42, [146.83, 220.00, 293.66, 369.99, 440.00], [293.66, 369.99, 440.00, 587.33], 0.19),  # Act 1 Intro Dmaj9
        (7.6,  6.8,  61.74, [123.47, 185.00, 246.94, 329.63, 369.99], [246.94, 329.63, 369.99, 493.88, 587.33], 0.20),  # Build Bm9
        (14.4, 6.2,  98.00, [196.00, 293.66, 369.99, 440.00, 587.33], [392.00, 440.00, 587.33, 739.99, 880.00], 0.21),  # Drop 1 Gmaj9
        (20.6, 8.0,  55.00, [110.00, 220.00, 277.18, 329.63, 493.88], [329.63, 440.00, 554.37, 659.25, 880.00], 0.20),  # Scene 5 Aadd9
        (28.6, 4.8,  73.42, [146.83, 220.00, 293.66, 369.99, 554.37], [293.66, 369.99, 554.37, 587.33, 739.99], 0.22),  # Scene 6a Dmaj7
        (33.4, 4.8,  98.00, [196.00, 246.94, 369.99, 440.00, 587.33], [392.00, 493.88, 587.33, 739.99, 987.77], 0.23),  # Scene 6b Gmaj9 lift
        (38.2, 6.6,  61.74, [123.47, 246.94, 293.66, 369.99, 440.00], [293.66, 369.99, 440.00, 587.33, 739.99], 0.21),  # Scene 7 Bm7
        (44.8, 3.4,  98.00, [196.00, 246.94, 293.66, 369.99, 493.88], [293.66, 369.99, 493.88, 587.33], 0.19),          # Act 3 Release Gmaj7
        (48.2, 3.8,  73.42, [146.83, 220.00, 293.66, 369.99, 587.33], [293.66, 440.00, 587.33], 0.20),                  # End Card Dmaj9
    ]

    for s, d, _b, freqs, _arp, amp in sections:
        att = 1.6 if s < 8.0 else 0.7
        rel = 2.0 if s >= 44.8 else 0.9
        cl, cr = glass_pad_chord(freqs, s, d + 0.5, amp=amp, attack=att, release=rel)
        padL += cl
        padR += cr

    # Helper to look up active section at any timestamp
    def section_at(sec: float):
        for item in sections:
            if item[0] <= sec < item[0] + item[1]:
                return item
        return sections[-1]

    # =========================================================================
    # 2. Act 1 Slow Atmospheric Chimes & Rising Build (0.0 - 14.4s)
    # =========================================================================
    intro_chimes = [
        (587.33, 0.58, 0.14, 0.34, 2.8),
        (880.00, 1.05, 0.11, 0.62, 2.6),
        (1174.66, 1.65, 0.08, 0.48, 2.8),
        (739.99, 4.45, 0.12, 0.42, 2.6),
        (1108.73, 5.45, 0.09, 0.60, 2.6),
        # Soft bass drone in intro
    ]
    for f, st, a, pan, dec in intro_chimes:
        add_note(padL, padR, st, make_crystal_bell(f, a, dec), pan)

    # Gentle intro sub-bass bed
    intro_sub = np.sin(2 * math.pi * 73.42 * t) * env_asr(0.4, 7.2, 1.2, 1.4) * 0.13
    intro_sub += np.sin(2 * math.pi * 61.74 * t) * env_asr(7.6, 6.8, 0.8, 0.6) * 0.14
    dryL += intro_sub
    dryR += intro_sub

    # Pre-drop build (7.6s -> 14.4s): Soft 8th-note glass pluck arpeggio accelerating energy + riser into 14.4s!
    build_t = 7.6
    build_idx = 0
    while build_t < 14.35:
        sec_info = section_at(build_t)
        arp_pool = sec_info[4]
        prog = (build_t - 7.6) / (14.4 - 7.6)
        f = arp_pool[build_idx % len(arp_pool)]
        pan = 0.25 + 0.50 * ((build_idx % 4) / 3.0)
        amp = 0.055 + 0.065 * prog
        add_note(padL, padR, build_t, make_pluck(f, amp=amp, decay=0.26), pan)
        # Soft muffled pulse kick starts gently at 10.8s (Midnight Navy solo zoom)
        if build_t >= 10.8 and build_idx % 2 == 0:
            add_note(dryL, dryR, build_t, make_kick(amp=0.14 + 0.12 * prog), 0.5)
        build_t += STEP16 * 2.0  # 8th notes
        build_idx += 1

    # Riser sweep directly into Hero Brand Drop at 14.4s & into Scene 6 at 28.6s
    for rs, rd, ra in [(12.7, 1.7, 0.11), (19.6, 1.0, 0.07), (27.4, 1.2, 0.10), (33.5, 0.85, 0.07)]:
        rl, rr = riser_swell(rng, rs, rd, ra)
        padL += rl
        padR += rr

    # =========================================================================
    # 3. Act 2 Fast-Paced Driving Electronic Groove (14.4s - 44.8s @ 126 BPM!)
    # =========================================================================
    kick_sample = make_kick(amp=0.36)
    snare_sample = make_snare(rng, amp=0.19)

    step = 0
    cur_t = 14.4
    while cur_t < 44.8:
        sec_info = section_at(cur_t)
        bass_f = sec_info[2]
        arp_pool = sec_info[4]
        in_beat = step % 4        # 0,1,2,3 (16th inside a beat)
        beat_in_bar = (step // 4) % 4  # 0,1,2,3 (quarter inside a bar)

        # Intensity ramp: high energy during Scene 5 & Scene 6 (20.6 - 38.2s)
        peak_zone = 20.6 <= cur_t < 38.2
        vel_scale = 1.08 if peak_zone else 0.90

        # 1) Punchy four-on-the-floor kick on every quarter beat (with brief air-gap at 38.2-39.8s)
        if in_beat == 0 and not (38.2 <= cur_t < 39.8):
            add_note(dryL, dryR, cur_t, kick_sample * vel_scale, 0.5)

        # 2) Crisp backbeat snare/rim on beats 2 & 4 (from 18.2s onward)
        if in_beat == 0 and (beat_in_bar == 1 or beat_in_bar == 3) and cur_t >= 18.2 and not (38.2 <= cur_t < 40.0):
            add_note(dryL, dryR, cur_t, snare_sample * vel_scale, 0.5)

        # 3) Fast driving 16th-note electronic hi-hats with accent on off-beats!
        if not (38.2 <= cur_t < 39.4):
            if in_beat == 2:
                # Bright off-beat hat
                hat = make_hat(rng, amp=0.095 * vel_scale, open_hat=(beat_in_bar == 3 and peak_zone))
                add_note(dryL, dryR, cur_t, hat, 0.62 if step % 2 == 0 else 0.38)
            elif in_beat in (1, 3):
                # Subtle ghost 16th groove tick
                hat = make_hat(rng, amp=0.042 * vel_scale, open_hat=False)
                add_note(dryL, dryR, cur_t, hat, 0.42 if in_beat == 1 else 0.58)

        # 4) Syncopated driving bassline (pumps around the kick on 16th slots 2, 3, and off-beat lifts)
        if not (38.2 <= cur_t < 39.6):
            if in_beat in (1, 2, 3):
                b_amp = (0.19 if in_beat == 2 else 0.13) * vel_scale
                oct_mul = 2.0 if (in_beat == 3 and beat_in_bar in (1, 3)) else 1.0
                add_note(dryL, dryR, cur_t, make_bass_pulse(bass_f * oct_mul, STEP16 * 1.15, b_amp), 0.5)

        # 5) Sparkling fast 16th-note crystalline arpeggio!
        arp_pattern = [0, 2, 1, 3, 2, 4, 3, 1, 0, 3, 2, 4, 1, 3, 4, 2]
        note_idx = arp_pattern[step % len(arp_pattern)] % len(arp_pool)
        f_arp = arp_pool[note_idx]
        # Accent pattern gives hypnotic forward momentum
        arp_vel = (0.115 if in_beat in (0, 2) else 0.072) * vel_scale
        if 38.2 <= cur_t < 40.0:
            arp_vel *= 0.65
        pan = 0.22 + 0.56 * ((step % 6) / 5.0)
        add_note(padL, padR, cur_t, make_pluck(f_arp, amp=arp_vel, decay=0.20), pan)

        cur_t += STEP16
        step += 1

    # =========================================================================
    # 4. Key Visual Cue Sparkle Chimes + Act 3 Graceful Outro Fade (44.8 - 52.0s)
    # =========================================================================
    accent_cues = [
        # Hero Drop (14.4s)
        (587.33, 14.40, 0.14, 0.38, 2.8),
        (880.00, 14.62, 0.13, 0.62, 2.8),
        (1174.66, 14.88, 0.11, 0.50, 3.0),
        # Optical Sweep (21.1s)
        (880.00, 21.12, 0.13, 0.35, 2.2),
        (1318.51, 21.70, 0.10, 0.65, 2.2),
        # Scene 6 Light-Mode Auto Sync Flip (34.3s)
        (1174.66, 34.32, 0.13, 0.50, 2.4),
        # Act 3 Release & Outro Chimes (44.8s -> 52.0s)
        (739.99, 44.85, 0.12, 0.38, 3.0),
        (987.77, 45.75, 0.10, 0.64, 3.0),
        (587.33, 48.20, 0.13, 0.40, 3.8),
        (880.00, 48.55, 0.12, 0.60, 3.8),
        (1174.66, 49.00, 0.10, 0.50, 3.8),
    ]
    for f, st, a, pan, dec in accent_cues:
        add_note(padL, padR, st, make_crystal_bell(f, a, dec), pan)

    # Warm release bass note in Act 3
    outro_sub = (
        np.sin(2 * math.pi * 98.00 * t) * env_asr(44.8, 3.4, 0.4, 1.0) * 0.12
        + np.sin(2 * math.pi * 73.42 * t) * env_asr(48.0, 4.0, 0.5, 2.4) * 0.12
    )
    dryL += outro_sub
    dryR += outro_sub

    # Reverb ONLY on pads/chimes/arps so kick/snare/bass stay super punchy & clean!
    wetL, wetR = simple_stereo_reverb(padL, padR)
    L = dryL + wetL
    R = dryR + wetR

    # Gentle sidechain ducking on pad/arp bus during Act 2 kicks for authentic electronic pump!
    sc_env = np.ones(N, dtype=np.float64)
    kt = 14.4
    while kt < 44.8:
        if not (38.2 <= kt < 39.8):
            i0 = int(kt * SR)
            i1 = min(N, int((kt + 0.16) * SR))
            if i1 > i0:
                lt = np.linspace(0.0, (i1 - i0) / SR, i1 - i0, endpoint=False)
                duck = 1.0 - 0.32 * np.exp(-lt / 0.055)
                sc_env[i0:i1] = np.minimum(sc_env[i0:i1], duck)
        kt += BEAT
    L = dryL + wetL * sc_env
    R = dryR + wetR * sc_env

    # Smooth Master Intro Fade-In (0.45s) & Lush Outro Fade-Out (2.6s -> 52.0s)
    master_env = env_asr(0.0, DURATION, attack=0.45, release=2.6)
    L *= master_env
    R *= master_env

    # Soft mastering limiter to -1.2 dBFS
    peak = max(float(np.max(np.abs(L))), float(np.max(np.abs(R))), 1e-6)
    target = 0.87
    L = np.tanh((L / peak) * 1.25) * (target / math.tanh(1.25))
    R = np.tanh((R / peak) * 1.25) * (target / math.tanh(1.25))

    interleaved = np.empty(N * 2, dtype=np.int16)
    interleaved[0::2] = np.clip(L * 32767.0, -32767, 32767).astype(np.int16)
    interleaved[1::2] = np.clip(R * 32767.0, -32767, 32767).astype(np.int16)

    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(interleaved.tobytes())

    print(f"Synthesized dynamic 3-act soundtrack: {out_wav} ({DURATION}s @ {BPM} BPM, {SR}Hz stereo)")


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "output/soundtrack.wav"
    main(out)
