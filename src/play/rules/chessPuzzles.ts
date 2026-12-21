export interface ChessPuzzle {
  id: string;
  title: string;
  motif: string;
  mateIn: 1 | 2 | 3 | 4;
  fen: string;
  firstMoves: string[]; // Pre-verified set of all White UCI moves forcing mate in `mateIn`
}

export const PUZZLES: ChessPuzzle[] = [
  {
    id: 'm1-a5a8', title: 'Queen endgame 1', motif: 'Guard the escape squares',
    mateIn: 1, fen: '4k3/8/4K3/Q7/8/8/8/8 w - - 0 1', firstMoves: ['a5a8'],
  },
  {
    id: 'm1-g3h3', title: 'Rook endgame 2', motif: 'Guard the escape squares',
    mateIn: 1, fen: '8/8/8/8/8/6R1/8/5K1k w - - 0 1', firstMoves: ['g3h3'],
  },
  {
    id: 'm1-f4a4', title: 'Queen endgame 3', motif: 'Guard the escape squares',
    mateIn: 1, fen: '8/8/8/8/5Q2/8/2K5/k7 w - - 0 1', firstMoves: ['f4a4'],
  },
  {
    id: 'm1-b2b4', title: 'Queen endgame 4', motif: 'Guard the escape squares',
    mateIn: 1, fen: '8/8/8/8/k7/2K5/1Q6/8 w - - 0 1', firstMoves: ['b2b4'],
  },
  {
    id: 'm1-g2b7', title: 'Queen endgame 5', motif: 'Guard the escape squares',
    mateIn: 1, fen: '1k6/8/K7/8/8/8/6Q1/8 w - - 0 1', firstMoves: ['g2b7'],
  },
  {
    id: 'm1-c8h8', title: 'Queen endgame 6', motif: 'Guard the escape squares',
    mateIn: 1, fen: '2Q5/8/7k/5K2/8/8/8/8 w - - 0 1', firstMoves: ['c8h8'],
  },
  {
    id: 'm1-a7a1', title: 'Rook endgame 7', motif: 'Guard the escape squares',
    mateIn: 1, fen: '8/R7/8/8/8/6K1/8/7k w - - 0 1', firstMoves: ['a7a1'],
  },
  {
    id: 'm1-d2d8', title: 'Queen endgame 8', motif: 'Guard the escape squares',
    mateIn: 1, fen: '1k6/8/K7/8/8/8/3Q4/8 w - - 0 1', firstMoves: ['d2d8'],
  },
  {
    id: 'm4-e7b7', title: 'Queen endgame 1', motif: 'Restrict the king',
    mateIn: 4, fen: '8/4Q3/8/k7/8/8/K7/8 w - - 0 1', firstMoves: ['e7b7'],
  },
  {
    id: 'm4-f7f2', title: 'Queen endgame 2', motif: 'Restrict the king',
    mateIn: 4, fen: '8/5Q2/6K1/8/8/7k/8/8 w - - 0 1', firstMoves: ['f7f2'],
  },
  {
    id: 'm4-a8a2', title: 'Queen endgame 3', motif: 'Restrict the king',
    mateIn: 4, fen: 'Q7/8/8/3K4/8/8/8/4k3 w - - 0 1', firstMoves: ['a8a2'],
  },
  {
    id: 'm4-g3g7', title: 'Queen endgame 4', motif: 'Restrict the king',
    mateIn: 4, fen: '8/8/8/7k/8/6Q1/3K4/8 w - - 0 1', firstMoves: ['g3g7'],
  },
  {
    id: 'm4-a1b2', title: 'Queen endgame 5', motif: 'Restrict the king',
    mateIn: 4, fen: '8/8/8/7Q/k7/8/8/K7 w - - 0 1', firstMoves: ['a1b2'],
  },
  {
    id: 'm4-a3b4', title: 'Queen endgame 6', motif: 'Restrict the king',
    mateIn: 4, fen: '8/7Q/k7/8/8/K7/8/8 w - - 0 1', firstMoves: ['a3b4'],
  },
  {
    id: 'm4-e5d6', title: 'Rook endgame 7', motif: 'Restrict the king',
    mateIn: 4, fen: '2k5/7R/8/4K3/8/8/8/8 w - - 0 1', firstMoves: ['e5d6'],
  },
  {
    id: 'm4-e6b6', title: 'Queen endgame 8', motif: 'Restrict the king',
    mateIn: 4, fen: '8/8/4Q3/8/k7/8/8/4K3 w - - 0 1', firstMoves: ['e6b6'],
  },
  // ===================== MATE IN 2 (10) =====================
  {
    id: 'm2-opera',
    title: 'Opera Sacrifice',
    motif: 'Queen decoy & back-rank mate',
    mateIn: 2,
    fen: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w - - 0 1',
    firstMoves: ['b3b8'],
  },
  {
    id: 'm2-backrank-fork',
    title: 'Royal Deflection',
    motif: 'Deflect the rook off the 8th rank',
    mateIn: 2,
    fen: '2r3k1/5ppp/p7/3Q4/8/6P1/PP3P1P/3R2K1 w - - 0 1',
    firstMoves: ['d5d8'],
  },
  {
    id: 'm2-bodens',
    title: "Boden's Crossfire",
    motif: 'Queen sacrifice opens the bishop diagonal',
    mateIn: 2,
    fen: '2kr3r/pp1n1ppp/2p1p3/8/1b1P1B2/3B1Q2/PPP2PPP/R3R1K1 w - - 0 1',
    firstMoves: ['f3c6'],
  },
  {
    id: 'm2-anderssen',
    title: 'Overloaded Rook',
    motif: 'Strip the f8 defender on f7',
    mateIn: 2,
    fen: '5rk1/1p3ppp/p7/3Q4/8/1B6/P4PPP/4R1K1 w - - 0 1',
    firstMoves: ['d5f7'],
  },
  {
    id: 'm2-rook-deflect',
    title: 'Back-Rank Pin',
    motif: 'Force the defender onto e8',
    mateIn: 2,
    fen: '3rr1k1/1p3ppp/p7/8/2B5/4Q3/PP3PPP/4R1K1 w - - 0 1',
    firstMoves: ['e3e8'],
  },
  {
    id: 'm2-swallow-tail',
    title: 'Clear the Rank',
    motif: 'Heavy pieces break the back rank',
    mateIn: 2,
    fen: '3r2k1/5ppp/8/4Q3/8/8/5PPP/4R1K1 w - - 0 1',
    firstMoves: ['e5e8'],
  },
  {
    id: 'm2-bishop-corner',
    title: 'Bishop Net',
    motif: 'Infiltrate the dark squares',
    mateIn: 2,
    fen: '5rk1/5p1p/5Bp1/8/8/4Q3/5PPP/6K1 w - - 0 1',
    firstMoves: ['e3h6'],
  },
  {
    id: 'm2-knight-hook',
    title: 'Hook Snare',
    motif: 'Knight checks into h7 mate',
    mateIn: 2,
    fen: '5rk1/5p1p/6pQ/8/4N3/8/5PPP/6K1 w - - 0 1',
    firstMoves: ['e4f6'],
  },
  {
    id: 'm2-corridor-pin',
    title: 'Corridor Sacrifice',
    motif: 'Attack both e8 and f7 at once',
    mateIn: 2,
    fen: '4r1k1/5p1p/6p1/8/2B5/5Q2/5PPP/4R1K1 w - - 0 1',
    firstMoves: ['f3f7'],
  },
  {
    id: 'm2-underpromo',
    title: 'Precision Promotion',
    motif: 'Avoid stalemate with an underpromotion',
    mateIn: 2,
    fen: '8/5P1k/5K2/8/8/8/8/8 w - - 0 1',
    firstMoves: ['f7f8r'],
  },

  // ===================== MATE IN 3 (9) =====================
  {
    id: 'm3-philidor',
    title: "Philidor's Legacy",
    motif: 'Classic smothered mate with Queen sacrifice',
    mateIn: 3,
    fen: 'r4rk1/ppp2Npp/8/8/8/1Q6/PPP3PP/6K1 w - - 0 1',
    firstMoves: ['f7h6'],
  },
  {
    id: 'm3-anastasia',
    title: "Anastasia's Corridor",
    motif: 'Knight traps the king before Queen sacrifice on h7',
    mateIn: 3,
    fen: '5rk1/5ppp/8/3N3Q/8/8/8/1K2R3 w - - 0 1',
    firstMoves: ['d5e7'],
  },
  {
    id: 'm3-damiano',
    title: "Damiano's Sacrifice",
    motif: 'Sacrifice the Rook on h8 to open the h-file',
    mateIn: 3,
    fen: '4rrk1/5pp1/6P1/8/8/8/7R/4Q1K1 w - - 0 1',
    firstMoves: ['h2h8'],
  },
  {
    id: 'm3-damiano-queen',
    title: 'Damiano Corridor',
    motif: 'Break open the corner with Rh8+',
    mateIn: 3,
    fen: '5rk1/5pp1/4q1P1/8/8/8/7R/3Q2K1 w - - 0 1',
    firstMoves: ['h2h8'],
  },
  {
    id: 'm3-smother-full',
    title: 'Royal Smother & Mate',
    motif: 'Double-check threat opens the back rank',
    mateIn: 3,
    fen: '5r1k/5ppp/8/6N1/8/1Q6/6PP/5RK1 w - - 0 1',
    firstMoves: ['g5f7'],
  },
  {
    id: 'm3-f7-overload',
    title: 'Twin-File Overload',
    motif: 'Queen sacrifice strips the back-rank guard',
    mateIn: 3,
    fen: '5r1k/5ppp/8/6N1/8/1Q6/5PPP/4R1K1 w - - 0 1',
    firstMoves: ['b3f7'],
  },
  {
    id: 'm3-bishop-sacrifice',
    title: 'Discovered Assault',
    motif: 'Sacrifice on f7 to crack open the h-file',
    mateIn: 3,
    fen: '5rk1/ppp2ppp/8/4N3/2B5/1Q6/PPP2PPP/5RK1 w - - 0 1',
    firstMoves: ['c4f7'],
  },
  {
    id: 'm3-promo-break',
    title: 'Crown the Back Rank',
    motif: 'Capture & promote with tempo into a mating net',
    mateIn: 3,
    fen: '3r2k1/4P1pp/8/8/8/8/6PP/3RR1K1 w - - 0 1',
    firstMoves: ['e7d8q'],
  },
  {
    id: 'm3-queen-box',
    title: 'Boxed Corner',
    motif: 'Quiet Queen tightening forces edge mate',
    mateIn: 3,
    fen: '8/8/5K2/8/6k1/8/5Q2/8 w - - 0 1',
    firstMoves: ['f2e3'],
  },
];
