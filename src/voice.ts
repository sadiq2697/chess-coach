import LINES from "./voice-lines.json";

const PHRASES = new Map(Object.entries(LINES.phrases).map(([text, p]) => [text, p.id]));
const LONGEST_FIRST = [...PHRASES.keys()].sort((a, b) => b.length - a.length);
const PIECES: Record<string, string> = { N: "knight", B: "bishop", R: "rook", Q: "queen", K: "king" };
const SAN = "((?:O-O-O|O-O|[NBRQK][a-h]?[1-8]?x?[a-h][1-8]|(?:[a-h]x)?[a-h][1-8](?:=[NBRQ])?)[+#]?)";

/** The clips that say one move, such as "knight takes e5" and "check". */
export function moveClips(san: string): string[] {
  const end = san.endsWith("#") ? ["mate"] : san.endsWith("+") ? ["check"] : [], bare = san.replace(/[+#]$/, "");
  if (bare === "O-O") return ["castles-kingside", ...end];
  if (bare === "O-O-O") return ["castles-queenside", ...end];
  const [move, promotion = null] = bare.split("="), square = move.slice(-2), takes = move.includes("x"), piece = PIECES[move[0]] ?? null;
  if (piece !== null) {
    const target = `${piece}-${takes ? "takes-" : ""}${square}`;
    const origin = move.slice(1, -2).replace("x", "");
    if (!origin) return [target, ...end];
    if (origin.length === 2) return ["from", `square-${origin}`, target, ...end];
    const kind = /[a-h]/.test(origin) ? "file" : "rank";
    return [`from-${kind}-${origin}`, target, ...end];
  }
  return [takes ? `pawn-${move[0]}-takes-${square}` : `square-${square}`, ...(promotion === null ? [] : [`to-${PIECES[promotion]}`]), ...end];
}

const TEMPLATES: { match: RegExp; clips: (a: string) => string[] }[] = [
  { match: new RegExp(`^That (pawn|knight|bishop|rook|queen) is hanging to ${SAN}\\.`), clips: () => [] },
  { match: new RegExp(`^It allows ${SAN}\\.`), clips: (m) => ["it-allows", ...moveClips(m)] },
  { match: new RegExp(`^${SAN} was better\\.`), clips: (m) => [...moveClips(m), "was-better"] },
  { match: new RegExp(`^${SAN} takes a (pawn|knight|bishop|rook|queen)\\.`), clips: () => [] },
  { match: new RegExp(`^The strongest reply is ${SAN}\\.`), clips: (m) => ["strongest-reply", ...moveClips(m)] },
  { match: new RegExp(`^That works\\. ${SAN} is the first choice, but only just\\.`), clips: (m) => ["that-works", ...moveClips(m), "first-choice"] },
  { match: new RegExp(`^Playable, but ${SAN} is better\\.`), clips: (m) => ["playable-but", ...moveClips(m), "is-better"] },
  { match: new RegExp(`^That does not work\\. The problem is ${SAN}\\.`), clips: (m) => ["does-not-work", "the-problem-is", ...moveClips(m)] },
  { match: new RegExp(`^Try ${SAN}\\.`), clips: (m) => ["try", ...moveClips(m)] },
];

// Until the extra clips are recorded, let the browser read the full comment.
const ORIGIN_CLIPS = new Set(Object.keys(import.meta.glob("/public/voice/from*.mp3")));

/** The clips for a comment, in order. Null when some of it was never recorded. */
export function script(comment: string): string[] | null {
  const out: string[] = [];
  let rest = comment.trim();
  while (rest) {
    const phrase = LONGEST_FIRST.find((p) => rest.startsWith(p)) ?? null;
    if (phrase !== null) { out.push(PHRASES.get(phrase) ?? ""); rest = rest.slice(phrase.length).trimStart(); continue; }
    const found = TEMPLATES.map((t, i) => ({ i, t, m: t.match.exec(rest) })).find((x) => x.m !== null) ?? null;
    if (found === null || found.m === null) return null;
    const [all, a = "", b = ""] = found.m;
    out.push(...(found.i === 0 ? [`hanging-${a}`, ...moveClips(b)] : found.i === 3 ? [...moveClips(a), `takes-a-${b}`] : found.t.clips(a)));
    rest = rest.slice(all.length).trimStart();
  }
  return out.some((c) => /^from(?:$|-(?:file|rank)-)/.test(c) && !ORIGIN_CLIPS.has(`/public/voice/${c}.mp3`)) ? null : out;
}

const GAP = 0.05, cache = new Map<string, Promise<AudioBuffer>>();
function load(audio: AudioContext, clip: string): Promise<AudioBuffer> {
  const known = cache.get(clip) ?? null;
  if (known !== null) return known;
  const loading = fetch(`/voice/${clip}.mp3`).then(async (r) => {
    if (!r.ok) throw new Error(`Voice clip ${clip} returned ${r.status}`);
    return audio.decodeAudioData(await r.arrayBuffer());
  });
  loading.catch(() => cache.delete(clip));
  cache.set(clip, loading);
  return loading;
}

let playing: AudioBufferSourceNode[] = [], turn = 0;
export function stopClips() { turn++; playing.forEach((n) => { n.onended = null; n.stop(); }); playing = []; }

/** Resolves when the last clip ends. False when it was cut off before it started. */
export async function playClips(audio: AudioContext, clips: string[], delay: number): Promise<boolean> {
  stopClips();
  const mine = turn, from = audio.currentTime + delay;
  const buffers = await Promise.all(clips.map((c) => load(audio, c)));
  if (mine !== turn) return false;
  let at = Math.max(from, audio.currentTime + 0.02);
  playing = buffers.map((buffer) => {
    const n = audio.createBufferSource();
    n.buffer = buffer; n.connect(audio.destination); n.start(at); at += buffer.duration + GAP;
    return n;
  });
  const last = playing.at(-1) ?? null;
  if (last !== null) await new Promise<null>((done) => { last.onended = () => done(null); });
  return true;
}
