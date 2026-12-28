# Records the coach's voice into public/voice with Kokoro (Apache 2.0), voice am_puck.
# Usage: python record.py <model folder> <project folder> [only,these,ids]
import json, os, subprocess, sys
import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro

models, project = sys.argv[1], sys.argv[2]
only = set(sys.argv[3].split(",")) if len(sys.argv) > 3 else None
options = ort.SessionOptions(); options.intra_op_num_threads = 3
voice = Kokoro.from_session(ort.InferenceSession(f"{models}/kokoro.onnx", options, providers=["CPUExecutionProvider"]), f"{models}/voices.bin")
SHORT = {"check", "mate", "try"}  # one word needs more time to be clear
RATE, out = 24000, f"{project}/public/voice"
os.makedirs(out, exist_ok=True)
ipa = lambda text: voice.tokenizer.phonemize(text, "en-us").strip()
# Spelled out, because "a three" would be read as the article.
FILE = dict(a="ˈeɪ", b="bˈiː", c="sˈiː", d="dˈiː", e="ˈiː", f="ˈɛf", g="dʒˈiː", h="ˈeɪtʃ")
RANK = {str(n): ipa(w) for n, w in enumerate("one two three four five six seven eight".split(), 1)}
PIECE = {w: ipa(w) for w in ["knight", "bishop", "rook", "queen", "king"]}
TAKES = ipa("takes")

def speak(text, speed, phonemes=False):
    audio, _ = voice.create(text, voice="am_puck", speed=speed, lang="en-us", is_phonemes=phonemes)
    return audio

def save(name, chunks):
    path = f"{out}/{name}.mp3"
    if (only and name not in only) or (not only and os.path.exists(path)): return 0
    parts = []
    for text, speed, phonemes in chunks: parts += [speak(text, speed, phonemes), np.zeros(int(.09 * RATE))]
    a = np.concatenate(parts[:-1]); a = a / max(np.abs(a).max(), 1e-6) * .92
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "40k", path], input=a.astype("<f4").tobytes(), check=True)
    return 1

lines, made = json.load(open(f"{project}/src/voice-lines.json")), 0
for p in lines["phrases"].values(): made += save(p["id"], [(t, s, False) for t, s in p["say"]])
for name, text in lines["parts"].items(): made += save(name, [(text, .92 if name in SHORT else 1.1, False)])
print("phrases done", made, flush=True)
# Reuse these prefixes with the existing piece and destination clips.
made += save("from", [("from", .92, False)])
for r, rank in RANK.items():
    made += save(f"from-rank-{r}", [(f"{ipa('from rank')} {rank}", 1.05, True)])
for f in "abcdefgh":
    made += save(f"from-file-{f}", [(f"{ipa('from file')} {FILE[f]}", 1.05, True)])
    for r in "12345678":
        square = f"{FILE[f]} {RANK[r]}"
        made += save(f"square-{f}{r}", [(square, 1.05, True)])
        for k, p in PIECE.items():
            made += save(f"{k}-{f}{r}", [(f"{p} {square}", 1.1, True)])
            made += save(f"{k}-takes-{f}{r}", [(f"{p} {TAKES} {square}", 1.1, True)])
        for g in (chr(ord(f) - 1), chr(ord(f) + 1)):
            if g in FILE: made += save(f"pawn-{g}-takes-{f}{r}", [(f"{FILE[g]} {TAKES} {square}", 1.05, True)])
    print(f, made, flush=True)
