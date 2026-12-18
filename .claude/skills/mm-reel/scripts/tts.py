"""Voice-over for a reel: one clip per script line, joined with gaps, timings written for the captions.

  python -I tts.py script.json <template dir>        writes public/vo.wav and src/vo.json

script.json: {"engine": "gemini"|"elevenlabs"|"kokoro", "voice": "...", "style": "...", "say": {"Růžička": "Roozhitchka"},
              "lines": [{"key": "hook", "text": "...", "gap": 0.35}, ...], "tail": 1.6}
- "say" swaps words for the voice only; captions keep the real spelling.
- gemini: env GEMINI_TOKEN, model env GEMINI_TTS_MODEL or the first model whose name has "tts". Falls back to kokoro
  when the key is missing or the call fails, and says so.
- elevenlabs: env ELEVENLABS_TOKEN (or ELEVENLABS_API_KEY); "voice" is a voice_id (default Chris, iP95p4xoKVk53GoZ742B).
  Falls back to kokoro on failure. "style" is not used.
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


def elevenlabs(text, voice, key):
    body = {"text": text, "model_id": "eleven_multilingual_v2", "voice_settings": {"stability": 0.5, "similarity_boost": 0.75}}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=pcm_24000",
                                 data=json.dumps(body).encode(),
                                 headers={"xi-api-key": key, "Content-Type": "application/json"})
    return np.frombuffer(urllib.request.urlopen(req, timeout=120).read(), dtype="<i2").astype(np.float32) / 32768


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
    voice = s.get("voice") if s.get("engine", "gemini") == engine and s.get("voice") else {"gemini": "Charon", "elevenlabs": "iP95p4xoKVk53GoZ742B"}.get(engine, "am_michael")
    parts, meta, t = [np.zeros(int(0.2 * SR), np.float32)], [], 0.2
    for line in s["lines"]:
        spoken = line["text"]
        for a, b in s.get("say", {}).items():
            spoken = spoken.replace(a, b)
        if engine == "gemini":
            a = gemini(spoken, voice, s.get("style", ""), key, model)
        elif engine == "elevenlabs":
            a = elevenlabs(spoken, voice, key)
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
