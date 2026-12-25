"""Speaks the lines of a reel with Supertonic 3, offline. The CLI sends a job as JSON on stdin and reads JSON from stdout."""
import hashlib, json, os, re, sys
import numpy as np
import soundfile as sf

STEPS = 12

def load_lexicon(path):
    with open(path, encoding="utf-8") as f:
        return {k.lower(): v for k, v in json.load(f).items() if not k.startswith("_")}

def respell(text, lexicon, voice):
    """Swaps words the voice gets wrong for a spelling it reads correctly."""
    if not lexicon: return text
    words = "|".join(re.escape(w) for w in sorted(lexicon, key=len, reverse=True))
    def swap(m):
        v = lexicon[m.group(0).lower()]
        return v if isinstance(v, str) else v.get(str(voice), v["default"])
    return re.sub(rf"(?<![A-Za-z])(?:{words})(?![A-Za-z])", swap, text, flags=re.I)

def clean(a, sr):
    """Trims silence, gives every line the same loudness and rounds off peaks."""
    loud = np.where(np.abs(a) > 0.01)[0]
    if not len(loud): raise SystemExit("The voice came back silent.")
    a = a[max(0, loud[0] - int(.06 * sr)): loud[-1] + int(.08 * sr)]
    a = a * (0.16 / np.sqrt(np.mean(a ** 2)))
    return np.where(np.abs(a) > .7, np.sign(a) * (.7 + .25 * np.tanh((np.abs(a) - .7) / .25)), a)

class Supertonic:
    def __init__(self, folder):
        import sherpa_onnx as so
        p = lambda n: os.path.join(folder, n)
        config = so.OfflineTtsModelConfig()
        config.supertonic = so.OfflineTtsSupertonicModelConfig(
            duration_predictor=p("duration_predictor.int8.onnx"), text_encoder=p("text_encoder.int8.onnx"),
            vector_estimator=p("vector_estimator.int8.onnx"), vocoder=p("vocoder.int8.onnx"),
            tts_json=p("tts.json"), unicode_indexer=p("unicode_indexer.bin"), voice_style=p("voice.bin"))
        config.num_threads = min(4, os.cpu_count() or 1)
        self.so, self.tts = so, so.OfflineTts(so.OfflineTtsConfig(model=config))

    def speak(self, text, voice, speed, lang):
        g = self.so.GenerationConfig()
        g.sid, g.speed, g.num_steps, g.extra = voice - 1, speed, STEPS, {"lang": lang}
        r = self.tts.generate(text, g)
        return np.array(r.samples, dtype=np.float32), r.sample_rate

def main():
    job = json.load(sys.stdin)
    os.makedirs(job["cache"], exist_ok=True)
    lexicon = {**load_lexicon(job["lexicon"]), **{k.lower(): v for k, v in job.get("say_as", {}).items()}}
    engine, out = None, []
    for l in job["lines"]:
        if l.get("audio"):
            a, sr = sf.read(l["audio"], dtype="float32")
            a = a if a.ndim == 1 else a.mean(axis=1)
            with open(l["audio"], "rb") as f: key = f.read()
        else:
            text = respell(l["say"], lexicon, l["voice"])
            key = json.dumps(["supertonic-3", STEPS, l["voice"], l["speed"], l["lang"], text]).encode()
        path = os.path.join(job["cache"], hashlib.sha256(key).hexdigest()[:16] + ".wav")
        if not os.path.exists(path):
            if not l.get("audio"):
                engine = engine or Supertonic(job["model"])
                a, sr = engine.speak(text, l["voice"], l["speed"], l["lang"])
            sf.write(path + ".tmp", clean(a, sr), sr, format="WAV")
            os.replace(path + ".tmp", path)
        i = sf.info(path)
        out.append({"file": path, "sec": i.frames / i.samplerate})
    print(json.dumps(out))

if __name__ == "__main__":
    main()
