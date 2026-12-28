import type { Option, Reviewed, Verdict } from "./analyse";
import { LOST, MATE, OPEN } from "./lines";

export const INTRO = "Ladies and gentlemen, let's begin! Let's see what you've got!";

const SHOUT: Record<string, string> = { rook: "ROOOOOK", queen: "QUEEEEEN", bishop: "BISHOOOOP", knight: "KNIIIIIGHT" };
/** `who` is a full subject with its verb, such as "YOU HAVE" or "BLACK HAS". */
export const shout = (who: string, piece: string | null): string =>
  piece === null ? "WHAT A SACRIFICE! And it works. Brilliant!" : `AND ${who} SACRIFICED THE ${SHOUT[piece] ?? piece.toUpperCase()}! And it works. Brilliant!`;

export function comment(m: Reviewed): string {
  if (m.rating === "brilliant") return shout(m.color === "w" ? "WHITE HAS" : "BLACK HAS", m.sacrificed);
  if (m.san.endsWith("#")) return MATE[m.nth % MATE.length];
  const lost = m.hung !== null && (m.rating === "blunder" || m.rating === "mistake") ? LOST[m.hung] ?? null : null;
  const list = lost ?? OPEN[m.rating], parts = [list[m.nth % list.length]];
  if (m.loss >= 5 && m.rating !== "book") {
    if (m.hung) parts.push(`That ${m.hung} is hanging to ${m.replyLine[0]}.`);
    else if (m.replyLine[0] && m.loss >= 10) parts.push(`It allows ${m.replyLine[0]}.`);
    if (m.best) parts.push(m.missedCapture ? `${m.best} takes a ${m.missedCapture}.` : `${m.best} was better.`);
  }
  return parts.join(" ");
}

const PIECE: Record<string, string> = { N: "knight", B: "bishop", R: "rook", Q: "queen", K: "king" };
/** Turns notation into words so a voice can read it. */
export const speakable = (t: string) =>
  t.replace(/O-O-O/g, "castles queenside").replace(/O-O/g, "castles kingside")
    .replace(/\b([NBRQK])([a-h]?[1-8]?)(x?)([a-h][1-8])/g, (_, p, d, x, q) => {
      if (!d) return `${PIECE[p]} ${x ? "takes " : ""}${q}`;
      const origin = d.length === 2 ? d : /[a-h]/.test(d) ? `file ${d}` : `rank ${d}`;
      return `${PIECE[p]} from ${origin} ${x ? "takes" : "to"} ${q}`;
    })
    .replace(/\b([a-h])x([a-h][1-8])/g, "$1 takes $2").replace(/\+/g, " check").replace(/#/g, " checkmate").replace(/Nooo/, "No")
    .replace(/RO+K\b/, "rook").replace(/QUEE+N\b/, "queen").replace(/BISHO+P\b/, "bishop").replace(/KNI+GHT\b/, "knight");

export const showEval = (cp: number, mate: number | null): string =>
  mate !== null ? (mate ? `Mate in ${Math.abs(mate)}` : "Checkmate") : `${cp > 0 ? "+" : ""}${(cp / 100).toFixed(1)}`;

export function tryComment(v: Verdict, who: string): string {
  if (v.mate === 0) return MATE[0];
  if (v.reply === null) return "That ends the game in a draw.";
  if (v.rating === "brilliant") return `${shout(who, v.sacrificed)} The strongest reply is ${v.reply}.`;
  if (v.best === null || v.rating === "best") return `Best move here. The strongest reply is ${v.reply}.`;
  if (v.loss < 5) return `That works. ${v.best} is the first choice, but only just.`;
  if (v.loss < 10) return `Playable, but ${v.best} is better.`;
  return `That does not work. The problem is ${v.reply}. Try ${v.best}.`;
}

export function optionTag(o: Option) {
  if (o.played) return "what was played";
  return o.loss < 0.05 ? "best" : o.loss < 2 ? "just as good" : o.loss < 5 ? "fine" : o.loss < 10 ? "playable" : o.loss < 20 ? "weak" : "avoid";
}

export interface Advice { dont: string; play: string; why: string; ply: number }

export function advise(moves: Reviewed[], color: "w" | "b") {
  const mine = moves.filter((m) => m.color === color);
  const worst: Advice[] = mine.filter((m) => m.loss >= 10).sort((a, b) => b.loss - a.loss).slice(0, 3).map((m) => ({
    ply: m.ply, dont: m.label, play: m.best,
    why: m.hung ? `Leaves a ${m.hung} hanging to ${m.replyLine[0]}.` : m.missedCapture ? `${m.best} takes a ${m.missedCapture}.` : m.replyLine[0] ? `Allows ${m.replyLine.slice(0, 3).join(" ")}.` : "Loses a lot of winning chances.",
  }));
  const habits: string[] = [];
  const hung = mine.filter((m) => m.hung).length, missed = mine.filter((m) => m.missedCapture).length;
  const early = mine.filter((m) => m.ply <= 20 && m.loss >= 5 && m.rating !== "book").length;
  if (hung) habits.push(`Material left hanging ${hung} time${hung > 1 ? "s" : ""}. Before each move, check what your opponent can take.`);
  if (missed) habits.push(`Missed ${missed} good capture${missed > 1 ? "s" : ""}. Look at every capture and check first.`);
  if (early >= 2) habits.push(`${early} loose moves in the first 10. Develop knights and bishops, then castle.`);
  if (!habits.length) habits.push("No repeated mistakes in this game. Nice.");
  const accuracy = mine.length ? Math.round(100 - mine.reduce((a, m) => a + m.loss, 0) / mine.length) : 100;
  return { worst, habits, keptChances: accuracy };
}
