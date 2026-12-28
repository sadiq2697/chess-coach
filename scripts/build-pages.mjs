// Writes the guide pages and the sitemap into public/. Boards are drawn from the moves, so text and picture cannot disagree.
import { Chess } from "chess.js";
import { readFileSync, writeFileSync } from "node:fs";
const SITE = "https://chess-coach-bry.pages.dev";
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function board(moves, caption) {
  const g = new Chess();
  moves.split(" ").filter(Boolean).forEach((m) => g.move(m));
  const last = g.history({ verbose: true }).at(-1);
  const cells = g.board().flat().map((p, i) => {
    const x = (i % 8) * 45, y = (i >> 3) * 45, sq = "abcdefgh"[i % 8] + (8 - (i >> 3)), dark = ((i % 8) + (i >> 3)) % 2, on = last && (last.from === sq || last.to === sq);
    return `<rect x="${x}" y="${y}" width="45" height="45" fill="${on ? (dark ? "#c9b56e" : "#f1dc92") : dark ? "#8ba3b8" : "#e8edf2"}"/>${p ? `<image href="/pieces/${p.color}${p.type.toUpperCase()}.svg" x="${x + 1}" y="${y + 1}" width="43" height="43"/>` : ""}`;
  }).join("");
  return `<figure><svg viewBox="0 0 360 360" role="img" aria-label="${esc(caption)}">${cells}</svg><figcaption>${esc(caption)}</figcaption></figure>`;
}
const LEGAL = "e4 e5 Nf3 Nc6 Bc4 d6 Nc3 Bg4 h3 Bh5 Nxe5", TRAP = "d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2";


const GAMBITS = JSON.parse(readFileSync("src/gambits.json", "utf8"));
const movesOf = (id) => GAMBITS.find((g) => g.id === id).moves;
const ST = movesOf("stafford-gambit"), VI = movesOf("vienna-gambit"), KG = movesOf("kings-gambit"), SC = movesOf("scotch-gambit"), QG = movesOf("queens-gambit"), SM = movesOf("smith-morra-gambit"), DK = movesOf("danish-gambit");
const numbered = (moves) => moves.split(" ").map((m, i) => (i % 2 ? m : `${i / 2 + 1}. ${m}`)).join(" ");

const PAGES = [
  { path: "analyse-chess-com-games", name: "Analyse Chess.com games", title: "Analyse Chess.com Games for Free | Chess Coach",
    description: "Import your last Chess.com games by username, or paste a PGN. Every move is rated, with the better move and the idea behind it. Free, no account.",
    body: `<h1>Analyse your Chess.com games for free</h1>
<p class="lead">Enter your username, pick a game, and see where it turned. The analysis runs in your browser, so there is no daily limit.</p>
<h2>Import by username</h2>
<ol><li>Open <a href="/">Chess Coach</a> and choose <b>Chess.com</b>.</li><li>Type your username and select <b>Show games</b>. Your newest finished games show first. Select <b>Show older games</b> to go further back.</li><li>A quick scan marks games with blunders and brilliant moves. Use the filter to find them.</li><li>Select a game, then <b>Analyse game</b>.</li></ol>
<p>We read only public, finished games. You never enter a password. Games against bots are not in the public list, so paste those as a PGN.</p>
<h2>Or paste the PGN</h2>
<p>Open a finished game on Chess.com, open its share menu, and copy the PGN. In Chess Coach, choose <b>Paste a game</b> and paste it. The board shows your game when the text is complete.</p>
<h2>What the review shows</h2>
<ul><li>A rating for every move, for both players.</li><li>The move you should have played, the idea behind it, and where it leads.</li><li>Any brilliant move you missed.</li><li>The way to checkmate, even when your opponent resigned.</li><li>Your mistakes as positions to practise.</li></ul>
<h2>Why a rating can differ from Chess.com</h2>
<p>Our ratings use our own rules, based on how much each move lowers your winning chances. Chess.com uses its own rules and engine settings. Both can be useful, but they will not always match.</p>
<p class="small">Chess Coach is independent. It is not connected to Chess.com.</p>` },
  { path: "pgn-analyser", name: "PGN analyser", title: "PGN Analyser: Paste a Chess Game, Get It Reviewed",
    description: "Free online PGN analyser. Paste a chess game and Stockfish checks every move in your browser. See mistakes, better moves and what-if lines.",
    body: `<h1>PGN analyser</h1>
<p class="lead">Paste a chess game in PGN format. Stockfish checks every position, and the coach explains what went wrong.</p>
<h2>What is a PGN?</h2>
<p>PGN means Portable Game Notation. It is plain text that holds the moves of a chess game, and often the players, the date and the result. Most chess sites and apps can export it. A short one looks like this:</p>
<pre>[White "You"]
[Black "Your opponent"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 d6 4. Nc3 Bg4</pre>
<p>The lines in square brackets are optional. The moves are enough.</p>
<h2>How to use it</h2>
<ol><li>Open <a href="/">Chess Coach</a> and choose <b>Paste a game</b>.</li><li>Paste the text. The board shows the last position when the game can be read.</li><li>Choose an analysis level, then select <b>Analyse game</b>.</li></ol>
<h2>Which level should I choose?</h2>
<table><tr><th>Level</th><th>Positions Stockfish looks at, per move</th></tr><tr><td>Quick</td><td>150,000</td></tr><tr><td>Normal</td><td>400,000</td></tr><tr><td>Deep</td><td>1,200,000</td></tr></table>
<p>Normal is right for most games. The same level always gives the same result for the same game.</p>
<h2>Ask "what if?"</h2>
<p>Drag any piece on the review board to try your own move. The coach rates it, shows the best replies, and explains where the line leads.</p>
<h2>Is my game private?</h2>
<p>A game that you paste is analysed on your own device. We do not upload it. The results are saved in your browser, so the same game opens at once next time.</p>` },
  { path: "brilliant-move", name: "Brilliant moves", title: "What Is a Brilliant Move in Chess? With Examples",
    description: "A brilliant move is a good move that gives up material. See a famous example on the board, the rules we use, and how to find brilliant moves in your games.",
    body: `<h1>What is a brilliant move in chess?</h1>
<p class="lead">A brilliant move is a sacrifice that works. You leave a piece for your opponent to take, and your position is still just as good, or better.</p>
<h2>A famous example: Légal's Mate</h2>
${board(LEGAL, "White has just played 6. Nxe5 and leaves the queen on d1.")}
<p>After <b>1. e4 e5 2. Nf3 Nc6 3. Bc4 d6 4. Nc3 Bg4 5. h3 Bh5</b>, White plays <b>6. Nxe5</b>. Black can take the queen with 6... Bxd1. But then <b>7. Bxf7+ Ke7 8. Nd5</b> is checkmate.</p>
<p>Black should refuse the queen and play 6... Nxe5 instead. White then takes the bishop with 7. Qxh5 and is a pawn up. So the move is good even when Black finds the best answer. That is what separates a brilliant move from a cheap trick.</p>
<h2>The rules we use</h2>
<ul><li>The move leaves the opponent at least two points of material to take. A pawn is one point, a knight or bishop three, a rook five and a queen nine.</li><li>The piece was safe before the move. Leaving a piece that was already lost does not count.</li><li>The move is nearly as good as the engine's best move.</li><li>You were not already winning easily, and you are not losing after it.</li></ul>
<p>These are our own rules. Other sites use different ones, so the same move can get a different mark.</p>
<h2>How to find brilliant moves in your own games</h2>
<ol><li><a href="/">Analyse a game</a>.</li><li>Step to any position and select <b>Brilliant move?</b></li><li>The coach tests every sacrifice in that position. It shows the one that works, or tells you that none does.</li></ol>
<p>Most positions have no brilliant move. That is normal, and it is why they feel special.</p>` },
  { path: "gambits", name: "All gambits", title: "Chess Gambits You Can Practise for Free",
    description: "Learn seven popular chess gambits with their traps and best replies, then play each one against Stockfish with a coach. Free, no account.",
    body: `<h1>Chess gambits you can practise</h1>
<p class="lead">A gambit gives up a pawn, or more, early in the game to get a fast attack. Read the idea, see the trap, then play it against Stockfish.</p>
${GAMBITS.map((g) => `<h2><a href="/${g.id}">${g.name}</a></h2><p><b>${numbered(g.moves)}</b>. Played by ${g.side === "w" ? "White" : "Black"}. <a href="/#play=${g.id}">Play it now</a></p>`).join("\n")}
<h2>Are gambits good?</h2>
<p>Against perfect play, many gambits are a little worse for the side that gives up the pawn. In real games, your opponent has to find the right moves with the clock running. That is why gambits work so well in fast games.</p>` },
  { path: "stafford-gambit", play: "stafford-gambit", name: "Stafford Gambit", title: "Stafford Gambit: The Trap and How to Beat It",
    description: "The Stafford Gambit is 1. e4 e5 2. Nf3 Nf6 3. Nxe5 Nc6. See the famous queen trap that ends in checkmate, and the calm moves that beat it.",
    body: `<h1>Stafford Gambit: the trap, and how to beat it</h1>
<p class="lead">Black gives up a pawn with <b>1. e4 e5 2. Nf3 Nf6 3. Nxe5 Nc6</b> and sets one trap after another.</p>
${board(ST, "The Stafford Gambit: Black offers a pawn with 3... Nc6.")}
<h2>The idea</h2>
<p>After <b>4. Nxc6 dxc6</b>, Black has open lines for both bishops and the queen. Black wants quick threats against the pawn on f2.</p>
<h2>The trap</h2>
<p>White often plays <b>5. d3 Bc5</b> and then the natural <b>6. Bg5</b>, to pin the knight. It loses. Black plays <b>6... Nxe4</b> and leaves the queen to be taken. After <b>7. Bxd8 Bxf2+ 8. Ke2 Bg4</b> it is checkmate.</p>
${board(ST + " Nxc6 dxc6 d3 Bc5 Bg5 Nxe4 Bxd8 Bxf2+ Ke2 Bg4#", "The end of the trap: 8... Bg4 is checkmate.")}
<h2>How to beat it</h2>
<p>Take the knight with 4. Nxc6. After <b>4... dxc6 5. d3 Bc5</b>, play <b>6. Be2</b> and castle. Stockfish gives White almost two pawns of advantage. The gambit is not fully sound, but it is dangerous if you do not know it.</p>
${board(ST + " Nxc6 dxc6 d3 Bc5 Be2", "The calm answer: 6. Be2.")}` },
  { path: "vienna-gambit", play: "vienna-gambit", name: "Vienna Gambit", title: "Vienna Gambit: Main Ideas and Black's Best Reply",
    description: "The Vienna Gambit is 1. e4 e5 2. Nc3 Nf6 3. f4. See why taking the pawn is risky, and the one reply that makes the game equal.",
    body: `<h1>Vienna Gambit: ideas and the best reply</h1>
<p class="lead">White plays <b>1. e4 e5 2. Nc3 Nf6 3. f4</b> and offers a pawn to open the f-file and push the black knight away.</p>
${board(VI, "The Vienna Gambit: 3. f4.")}
<h2>If Black takes the pawn</h2>
<p>After <b>3... exf4 4. e5</b> the knight on f6 is attacked, and its best square is back home: <b>4... Ng8</b>. White has more space and easy moves. Stockfish gives White about half a pawn.</p>
${board(VI + " exf4 e5 Ng8", "Black took the pawn, and the knight had to go home.")}
<h2>The mistake to punish</h2>
<p>If Black does not see the attack and plays <b>4... Nc6</b>, White takes the knight with <b>5. exf6</b>. White is then about three pawns ahead.</p>
<h2>The best reply for Black</h2>
<p>Black should answer in the centre with <b>3... d5</b>. After <b>4. fxe5 Nxe4 5. Nf3</b> the game is about equal. If you play the Vienna, study this position first, because good players will choose it.</p>
${board(VI + " d5 fxe5 Nxe4 Nf3", "Black's best line: 3... d5. The game is about equal.")}` },
  { path: "kings-gambit", play: "kings-gambit", name: "King's Gambit", title: "King's Gambit: Is It Good? Ideas and a Quick Trap",
    description: "The King's Gambit is 1. e4 e5 2. f4. See the attacking idea, what Stockfish thinks of it, and the trap that costs White a rook.",
    body: `<h1>King's Gambit: is it good?</h1>
<p class="lead"><b>1. e4 e5 2. f4</b> is one of the oldest and wildest openings. White gives up a pawn to open the f-file and attack.</p>
${board(KG, "The King's Gambit: 2. f4.")}
<h2>What the engine says</h2>
<p>After <b>2... exf4</b>, Stockfish prefers Black by about half a pawn. So the gambit is not the best move, but it is far from losing. Both kings can get into trouble, and that suits players who like to attack.</p>
<h2>The main move</h2>
<p>Play <b>3. Nf3</b>. It develops a piece and stops the queen check on h4.</p>
${board(KG + " exf4 Nf3", "3. Nf3 stops the check on h4.")}
<h2>The trap that catches White</h2>
<p>If Black refuses the pawn with <b>2... Bc5</b>, do not take on e5. After <b>3. fxe5 Qh4+</b> White is in real trouble:</p>
<ul><li><b>4. g3 Qxe4+</b> attacks the king and the rook on h1. Black wins the rook.</li><li><b>4. Ke2 Qxe4</b> is checkmate.</li></ul>
${board(KG + " Bc5 fxe5 Qh4+ Ke2 Qxe4#", "4. Ke2 runs into checkmate.")}
<p>Play <b>3. Nf3</b> here too, and the game is about equal.</p>` },
  { path: "scotch-gambit", play: "scotch-gambit", name: "Scotch Gambit", title: "Scotch Gambit: Easy Attack for White, with a Trick",
    description: "The Scotch Gambit is 1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Bc4. Learn the simple plan, a bishop trick on f7, and Black's best reply.",
    body: `<h1>Scotch Gambit: a simple attacking plan</h1>
<p class="lead">After <b>1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Bc4</b>, White does not take the pawn back. White develops fast and aims at f7.</p>
${board(SC, "The Scotch Gambit: 4. Bc4.")}
<h2>The trick on f7</h2>
<p>Many players answer <b>4... Bc5 5. c3 dxc3</b> and take a second pawn. Then White plays <b>6. Bxf7+ Kxf7 7. Qd5+</b> and takes the bishop back with <b>8. Qxc5</b>.</p>
${board(SC + " Bc5 c3 dxc3 Bxf7+ Kxf7 Qd5+", "7. Qd5+ attacks the king and the bishop on c5.")}
<p>White gets the piece back, and the black king can no longer castle. Stockfish gives White a little less than one pawn of advantage.</p>
<h2>The best replies for Black</h2>
<ul><li><b>4... Nf6</b>, and after <b>5. e5</b> the counter <b>5... d5</b>. The game is about equal.</li><li><b>4... Bc5 5. c3 Nf6</b> is also equal. Black does not take the second pawn.</li></ul>
${board(SC + " Nf6 e5 d5", "Black's best answer to 5. e5 is 5... d5.")}
<h2>Who should play it?</h2>
<p>It is a good first gambit. The plan is easy to remember, and White is not worse even when Black plays well.</p>` },
  { path: "queens-gambit", play: "queens-gambit", name: "Queen's Gambit", title: "Queen's Gambit: The Idea and Two Traps to Know",
    description: "The Queen's Gambit is 1. d4 d5 2. c4. See why it is not a real sacrifice, how to win the pawn back, and two traps every player should know.",
    body: `<h1>Queen's Gambit: the idea and two traps</h1>
<p class="lead">White plays <b>1. d4 d5 2. c4</b> and offers a pawn to pull Black away from the centre.</p>
${board(QG, "The Queen's Gambit: 2. c4.")}
<h2>Is it a real gambit?</h2>
<p>Not quite. If Black takes with <b>2... dxc4</b>, White can win the pawn back, for example with <b>3. e3</b> and Bxc4. Stockfish calls the position about equal, with a small plus for White.</p>
<h2>Trap 1: Black holds on to the pawn</h2>
<p>After <b>3. e3 b5 4. a4 c6 5. axb5 cxb5</b>, White plays <b>6. Qf3</b>. The queen attacks the rook on a8, and Black must lose a piece to save it.</p>
${board(QG + " dxc4 e3 b5 a4 c6 axb5 cxb5 Qf3", "6. Qf3 attacks the rook on a8.")}
<h2>Trap 2: White is too greedy</h2>
<p>After <b>2... e6 3. Nc3 Nf6 4. Bg5 Nbd7 5. cxd5 exd5</b>, the pawn on d5 looks free, because the knight on f6 is pinned. It is not free. After <b>6. Nxd5 Nxd5 7. Bxd8 Bb4+</b> White must give the queen back, and Black is a piece ahead.</p>
${board(QG + " e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+", "7... Bb4+ wins the queen back, and Black stays a piece ahead.")}
<p>This one is known as the Elephant Trap.</p>
<h2>The usual replies</h2>
<p>Most players protect the pawn on d5 with <b>2... e6</b> or <b>2... c6</b>. Both are solid.</p>` },
  { path: "smith-morra-gambit", play: "smith-morra-gambit", name: "Smith-Morra Gambit", title: "Smith-Morra Gambit: Ideas and What the Engine Says",
    description: "The Smith-Morra Gambit is 1. e4 c5 2. d4 cxd4 3. c3. See the idea, what Stockfish thinks of it, and how both sides should play.",
    body: `<h1>Smith-Morra Gambit: a pawn for open lines</h1>
<p class="lead">After <b>1. e4 c5 2. d4 cxd4 3. c3</b>, White offers a pawn to take the c5 pawn off the board and open the c- and d-files for the pieces.</p>
${board(SM, "The Smith-Morra Gambit: 3. c3.")}
<h2>What the engine says</h2>
<p>After <b>3... dxc3 4. Nxc3</b>, Stockfish scores the position about a third of a pawn for Black. The extra pawn is real, but White's pieces come out quickly and Black has to be careful.</p>
<h2>How both sides play</h2>
<p>White develops with <b>Nf3</b>, <b>Bc4</b> and <b>O-O</b>, and aims at f7 and the open d-file. Black is a pawn up, so the plan is to finish development, keep the pawn and trade pieces.</p>
${board(SM + " dxc3 Nxc3", "4. Nxc3: the knight is active and the d-file is open.")}` },
  { path: "danish-gambit", play: "danish-gambit", name: "Danish Gambit", title: "Danish Gambit: Two Pawns for the Attack",
    description: "The Danish Gambit is 1. e4 e5 2. d4 exd4 3. c3. See what White gets for the pawns, how Black should give material back, and how to decline.",
    body: `<h1>Danish Gambit: two pawns for the attack</h1>
<p class="lead">After <b>1. e4 e5 2. d4 exd4 3. c3</b>, White offers a second pawn to open the centre.</p>
${board(DK, "The Danish Gambit: 3. c3.")}
<h2>What White gets</h2>
<p>If Black takes with <b>3... dxc3</b>, White plays <b>4. Bc4</b>. If Black takes again with <b>4... cxb2</b>, then <b>5. Bxb2</b> leaves White two pawns down with both bishops aimed at the kingside and open lines for the queen and rooks. The compensation is development, not a forced win, so White has to play quickly.</p>
${board(DK + " dxc3 Bc4 cxb2 Bxb2", "5. Bxb2: two pawns for the bishop pair and the open lines.")}
<h2>What Black should do</h2>
<p>Black is two pawns up, so the aim is to give material back at the right moment and finish development. <b>4... d5</b> does both: it opens the light-squared bishop and offers a pawn back.</p>
${board(DK + " dxc3 Bc4 d5", "4... d5: a pawn back, and the bishop on c8 comes out.")}
<h2>The safe way to decline</h2>
<p>Black can decline at once with <b>3... d5</b>, giving the pawn back and reaching a normal position.</p>
${board(DK + " d5", "3... d5: declining and returning the pawn.")}` },
  { path: "englund-gambit", play: "englund-gambit", name: "Englund Gambit", title: "Englund Gambit: Best Reply and the Trap to Avoid",
    description: "The Englund Gambit is 1. d4 e5. See why White should take the pawn, the queen trap that ends in checkmate, and the move that beats it.",
    body: `<h1>Englund Gambit: the best reply, and the trap to avoid</h1>
<p class="lead">The Englund Gambit starts with <b>1. d4 e5</b>. Black gives up a pawn on the first move and hopes that you fall into a trap.</p>
${board("d4 e5", "The Englund Gambit: 1. d4 e5.")}
<h2>Take the pawn</h2>
<p>The best reply is <b>2. dxe5</b>. In our Stockfish check, White is about one pawn better after it. If you play 2. e3 instead, the position is about equal, so Black gets away with it.</p>
<h2>The trap</h2>
<p>Black's main idea is <b>2... Nc6 3. Nf3 Qe7 4. Bf4 Qb4+ 5. Bd2 Qxb2</b>. The queen now attacks your rook on a1.</p>
${board(TRAP, "Black has just played 5... Qxb2. White must choose carefully.")}
<p>The natural move is <b>6. Bc3</b>, to attack the queen. It loses. Black plays <b>6... Bb4</b>, and after <b>7. Qd2 Bxc3 8. Qxc3 Qc1</b> it is checkmate.</p>
${board(TRAP + " Bc3 Bb4 Qd2 Bxc3 Qxc3 Qc1#", "The end of the trap: 8... Qc1 is checkmate.")}
<h2>The move that beats it</h2>
<p>Play <b>6. Nc3</b>. It protects the rook on a1 through the queen on d1, and it develops a piece. Stockfish gives White about two pawns of advantage.</p>
${board(TRAP + " Nc3", "The right answer: 6. Nc3.")}
<h2>Did this happen to you?</h2>
<p><a href="/">Paste your game</a> to see the first move that went wrong, and what you should have played.</p>` },
];

const CSS = `:root[data-theme=light]{color-scheme:light!important}:root[data-theme=dark]{color-scheme:dark!important}.theme{width:40px;height:40px;padding:0;border:0;border-radius:8px;background:none;color:var(--mut);display:grid;place-items:center;cursor:pointer}:root{color-scheme:light dark;--bg:light-dark(#fff,#161617);--ink:light-dark(#1d1d1f,#f5f5f7);--mut:light-dark(#6e6e73,#a1a1a6);--line:light-dark(#e3e3e8,#38383b);--fill:light-dark(#f2f2f7,#2a2a2d);--acc:light-dark(#0066cc,#4da3ff);--on:light-dark(#fff,#06203a)}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 -apple-system,BlinkMacSystemFont,system-ui,sans-serif}header{display:flex;align-items:center;gap:22px;padding:0 28px;border-bottom:1px solid var(--line);font-size:15px}header a{color:var(--ink);text-decoration:none;line-height:55px}header a:first-child{margin-right:auto;font-size:17px;font-weight:600}main{max-width:680px;margin:0 auto;padding:36px 20px 24px}h1{font-size:36px;line-height:1.12;letter-spacing:-.02em;margin:0 0 14px}h2{font-size:22px;line-height:1.25;letter-spacing:-.01em;margin:36px 0 8px}p{margin:0 0 14px}.lead{font-size:20px;line-height:1.45;color:var(--mut)}.lead b{color:var(--ink)}a{color:var(--acc)}li{margin-bottom:6px}figure{margin:20px 0}figure svg{display:block;width:min(100%,400px);border-radius:4px}figcaption,.small{font-size:14px;color:var(--mut);margin-top:8px}pre{background:var(--fill);padding:14px 16px;border-radius:8px;font:14px/1.5 ui-monospace,Menlo,monospace;overflow:auto}table{border-collapse:collapse;width:100%;margin:0 0 14px}th,td{text-align:left;padding:8px 12px 8px 0;border-bottom:1px solid var(--line)}.cta.quiet{background:var(--fill)!important;color:var(--ink)!important}.cta{display:inline-block;margin:18px 0 0;padding:12px 20px;border-radius:8px;background:var(--acc);color:var(--on);font-weight:600;text-decoration:none}footer{max-width:680px;margin:0 auto;padding:24px 20px 48px;border-top:1px solid var(--line);font-size:15px;display:flex;flex-wrap:wrap;gap:6px 18px}:focus-visible{outline:2px solid var(--acc);outline-offset:2px}@media(max-width:560px){header{padding:0 16px;gap:16px}h1{font-size:30px}}`;

for (const p of PAGES) {
  const url = `${SITE}/${p.path}`, data = { "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.description, mainEntityOfPage: url, author: { "@type": "Organization", name: "Chess Coach", url: `${SITE}/` } };
  writeFileSync(`public/${p.path}.html`, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<script src="/theme.js"></script>
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/svg+xml" href="/pieces/wN.svg">
<meta property="og:type" content="article"><meta property="og:site_name" content="Chess Coach"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.description)}"><meta property="og:url" content="${url}">
<script type="application/ld+json">${JSON.stringify(data)}</script>
<style>${CSS}</style>
</head>
<body>
<header><a href="/">Chess Coach</a><a href="/">Review</a><a href="/#play">Play</a><a href="/ideas">Ideas</a><button type="button" class="theme" data-theme-switch aria-label="Switch between light and dark"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 2.8a7.2 7.2 0 0 1 0 14.4z" fill="currentColor"/></svg></button></header>
<main>
${p.body}
${p.play ? `<a class="cta" href="/#play=${p.play}">Play this gambit now</a> <a class="cta quiet" href="/">Analyse a game</a>` : `<a class="cta" href="/">Analyse a game</a>`}
</main>
<footer>${PAGES.filter((x) => x !== p).map((x) => `<a href="/${x.path}">${esc(x.name)}</a>`).join("")}</footer>
</body>
</html>
`);
}
const urls = ["/", ...PAGES.map((p) => `/${p.path}`), "/ideas"];
writeFileSync("public/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${SITE}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
console.log(`pages: ${PAGES.length}`);
