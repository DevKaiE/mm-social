"""Voice-over for a reel: one clip per script line, joined with gaps, timings written for the captions.

  python -I tts.py script.json <template dir>        writes public/vo.wav and src/vo.json

script.json: {"engine": "gemini"|"elevenlabs"|"kokoro", "voice": "...", "style": "...", "say": {"Růžička": "Roozhitchka"},
              "lines": [{"key": "hook", "text": "...", "gap": 0.35}, ...], "tail": 1.6}
- "say" swaps words for the voice only; captions keep the real spelling.
- gemini: env GEMINI_TOKEN, model env GEMINI_TTS_MODEL or the first model whose name has "tts". Falls back to kokoro
  when the key is missing or the call fails, and says so.
- elevenlabs: env ELEVENLABS_TOKEN (or ELEVENLABS_API_KEY); "voice" is a voice_id (default George, JBFqnCBsd6RMkjVDRZzb).
  "voice_settings": {"stability": 0.3, "style": 0.5} for more expression (lower stability = livelier). Falls back to kokoro on failure. "style" is not used.
  "continuous": true voices all lines as ONE take (smooth flow, no seams); line starts come from the character timestamps.
- kokoro: env KOKORO_DIR with kokoro.onnx + voices.bin (setup.sh downloads them).
"""
import base64, json, os, sys, urllib.request
import numpy as np, soundfile as sf

SR = 24000
API = "https://generativelanguage.googleapis.com/v1beta"


def gemini_model(key):
    if os.environ.get("GEMINI_TTS_MODEL"):
        return os.environ["GEMINI_TTS_MODEL"]
    req = urllib.request.Request(f"{API}/models?pageSize=200", headers={"x-goog-api-key": key})
    names = [m["name"].split("/")[-1] for m in json.load(urllib.request.urlopen(req, timeout=30))["models"]]
    tts = sorted((n for n in names if "tts" in n and "pro" not in n), reverse=True)
    if not tts:
        raise RuntimeError("no TTS model listed")
    return tts[0]


def gemini(text, voice, style, key, model):
    body = {"contents": [{"parts": [{"text": f"{style}: {text}" if style else text}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    req = urllib.request.Request(f"{API}/models/{model}:generateContent", data=json.dumps(body).encode(),
                                 headers={"x-goog-api-key": key, "Content-Type": "application/json"})
    part = json.load(urllib.request.urlopen(req, timeout=120))["candidates"][0]["content"]["parts"][0]["inlineData"]
    return np.frombuffer(base64.b64decode(part["data"]), dtype="<i2").astype(np.float32) / 32768


def elevenlabs(text, voice, key, vs=None):
    body = {"text": text, "model_id": "eleven_multilingual_v2", "voice_settings": {"stability": 0.5, "similarity_boost": 0.75, **(vs or {})}}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=pcm_24000",
                                 data=json.dumps(body).encode(),
                                 headers={"xi-api-key": key, "Content-Type": "application/json"})
    return np.frombuffer(urllib.request.urlopen(req, timeout=120).read(), dtype="<i2").astype(np.float32) / 32768


def elevenlabs_take(text, voice, key, vs):
    """One take with character timestamps: returns (audio, per-character start times)."""
    body = {"text": text, "model_id": "eleven_multilingual_v2", "voice_settings": {"stability": 0.5, "similarity_boost": 0.75, **(vs or {})}}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=pcm_24000",
                                 data=json.dumps(body).encode(),
                                 headers={"xi-api-key": key, "Content-Type": "application/json"})
    r = json.load(urllib.request.urlopen(req, timeout=180))
    a = np.frombuffer(base64.b64decode(r["audio_base64"]), dtype="<i2").astype(np.float32) / 32768
    return a, r["alignment"]["character_start_times_seconds"], r["alignment"]["character_end_times_seconds"]


def main(script_path, out):
    s = json.load(open(script_path, encoding="utf-8"))
    engine, key = s.get("engine", "gemini"), os.environ.get("GEMINI_TOKEN")
    model = None
    if engine == "elevenlabs":
        key = os.environ.get("ELEVENLABS_TOKEN") or os.environ.get("ELEVENLABS_API_KEY")
        try:
            if not key:
                raise RuntimeError("ELEVENLABS_TOKEN not set")
            build(s, engine, key, None, out)
            return
        except Exception as e:  # noqa: BLE001
            print(f"elevenlabs failed ({e}); using kokoro", file=sys.stderr)
            engine = "kokoro"
    if engine == "gemini":
        try:
            if not key:
                raise RuntimeError("GEMINI_TOKEN not set")
            model = gemini_model(key)
        except Exception as e:  # noqa: BLE001 - any failure means: use the local voice
            print(f"gemini unavailable ({e}); using kokoro", file=sys.stderr)
            engine = "kokoro"
    try:
        build(s, engine, key, model, out)
    except Exception as e:  # noqa: BLE001
        if engine not in ("gemini", "elevenlabs"):
            raise
        print(f"gemini failed ({e}); using kokoro", file=sys.stderr)
        build(s, "kokoro", key, None, out)


def build(s, engine, key, model, out):
    if engine == "kokoro":
        from kokoro_onnx import Kokoro
        d = os.environ.get("KOKORO_DIR", os.path.expanduser("~/.cache/kokoro"))
        kok = Kokoro(f"{d}/kokoro.onnx", f"{d}/voices.bin")
    voice = s.get("voice") if s.get("engine", "gemini") == engine and s.get("voice") else {"gemini": "Charon", "elevenlabs": "JBFqnCBsd6RMkjVDRZzb"}.get(engine, "bm_george" if s.get("engine") == "elevenlabs" else "am_michael")
    if engine == "elevenlabs" and s.get("continuous"):
        spoken = []
        for line in s["lines"]:
            sp = line["text"]
            for a, b in s.get("say", {}).items():
                sp = sp.replace(a, b)
            spoken.append(sp)
        a, starts, ends = elevenlabs_take(" ".join(spoken), voice, key, s.get("voice_settings"))
        a = np.concatenate([np.zeros(int(0.2 * SR), np.float32), a])
        meta, pos = [], 0
        for i, line in enumerate(s["lines"]):
            st = starts[pos] + 0.2
            nxt = starts[pos + len(spoken[i]) + 1] + 0.2 if i + 1 < len(spoken) else len(a) / SR
            words, c = [], pos
            for w in line["text"].split(" "):  # spoken word times, so captions follow the voice, not the line length
                sw = spoken[i].split(" ")[len(words)]
                words.append({"w": w, "s": round(starts[c] + 0.2, 2), "e": round(ends[c + len(sw) - 1] + 0.2, 2)})
                c += len(sw) + 1
            meta.append({"key": line["key"], "text": line["text"], "start": round(st, 2), "dur": round(nxt - st, 2), "words": words})
            pos += len(spoken[i]) + 1
        sf.write(f"{out}/public/vo.wav", a, SR)
        total = round(len(a) / SR + s.get("tail", 1.6), 2)
        json.dump({"engine": engine, "model": None, "voice": voice, "lines": meta, "total": total},
                  open(f"{out}/src/vo.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(f"{engine} {voice}: {len(a) / SR:.1f}s one take")
        return
    parts, meta, t = [np.zeros(int(0.2 * SR), np.float32)], [], 0.2
    for line in s["lines"]:
        spoken = line["text"]
        for a, b in s.get("say", {}).items():
            spoken = spoken.replace(a, b)
        if engine == "gemini":
            a = gemini(spoken, voice, s.get("style", ""), key, model)
        elif engine == "elevenlabs":
            a = elevenlabs(spoken, voice, key, s.get("voice_settings"))
        else:
            a, _ = kok.create(spoken, voice=voice, speed=s.get("speed", 1.12), lang="en-us" if voice[0] == "a" else "en-gb")
            a = a.astype(np.float32)
        a = np.trim_zeros(a, "fb") if engine != "kokoro" else a
        meta.append({"key": line["key"], "text": line["text"], "start": round(t, 2), "dur": round(len(a) / SR, 2)})
        parts += [a, np.zeros(int(line.get("gap", 0.3) * SR), np.float32)]
        t += len(a) / SR + line.get("gap", 0.3)
    sf.write(f"{out}/public/vo.wav", np.concatenate(parts), SR)
    json.dump({"engine": engine, "model": model, "voice": voice, "lines": meta, "total": round(t + s.get("tail", 1.6), 2)},
              open(f"{out}/src/vo.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{engine} {model or ''} {voice}: {t:.1f}s")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
