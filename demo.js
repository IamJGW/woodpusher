// Woodpusher: the demo of a chess set growing and shrinking over one run. Run after words.js.
// The story: an easy fight, a puzzle bench, a hard fight, then the armies ahead, a comparison, and what goes home.
globalThis.WP_DEMO = [
  { id: 'start', title: 'A small chess set',
    say: 'A Learner\'s chess set: a king, a rook and two pawns, each at strength 1. At the yard fence, one enemy pawn is left.',
    army: 'R1 P1 P1',
    board: { fen: '4k3/8/8/8/R2p4/8/1PP5/4K3 w - - 0 1' },
    beats: [
      { do: 'move', u: 'a4d4' },
      { do: 'band', i: 0, say: 'Only their king is left, so the fight is won. An easy fight pays 1 strength: the rook goes to 2.' },
      { do: 'join', t: 'N', say: 'Then one card. A knight joins your chess set at strength 1.' },
      { do: 'timber', n: 1, say: 'And 1 timber, put by to go home when the run ends.' }
    ] },
  { id: 'bench', title: 'A puzzle bench',
    say: 'Next, a puzzle bench. There is no enemy here, so nothing of yours can be captured.',
    army: 'R2 P1 P1 N1',
    beats: [
      { do: 'band', i: 3, say: 'Two boards solved is a pass, and a pass pays 2 strength. The knight goes to 2.' },
      { do: 'band', i: 0, say: 'The rook takes the other and reaches 3, the most a piece can have.' },
      { do: 'join', t: 'P', say: 'The card here is a habit or a pawn. A third pawn joins.' }
    ] },
  { id: 'hard', title: 'A hard fight',
    say: 'Then a hard fight. Your knight can take their bishop, and their pawn takes back. A fair trade.',
    army: 'R3 P1 P1 N2 P1',
    board: { fen: '4k3/6pp/3p4/4b3/8/3N4/5PPP/3R2K1 w - - 0 1' },
    beats: [
      { do: 'move', u: 'd3e5' },
      { do: 'move', u: 'd6e5' },
      { do: 'hit', i: 3, say: 'Fair or not, a capture costs 1 strength. The knight sits out this fight and comes back at 1.' },
      { do: 'hit', i: 4, say: 'Later a pawn is captured at strength 1. It has none to spare, so it leaves the run.' },
      { do: 'band', i: 3, say: 'The fight is won all the same. It pays 1 strength, and the knight goes back to 2.' },
      { do: 'join', t: 'R', say: 'Then a strong card. A second rook joins, and hard fights are where rooks are won.' }
    ] },
  { id: 'ahead', title: 'What waits ahead',
    say: 'Why build at all? Because the enemy armies grow as you climb.',
    army: 'R3 P1 P1 N2 R1',
    beats: [
      { do: 'foes', list: 'PPP', label: 'Row 1, an easy fight', say: 'The first row can be three pawns.' },
      { do: 'foes', list: 'RNBPPPP', label: 'Row 5, a hard fight', say: 'By the fifth row a hard fight can bring seven pieces, a rook among them.' },
      { do: 'foes', list: 'RBNPPPPP', label: 'The Old Barn, game 1', say: 'The dungeon is two full games in a row. The first keeper brings eight pieces.' },
      { do: 'foes', list: 'RRBNNPPPPPP', label: 'The Old Barn, game 2', say: 'The second brings eleven. Later lands, when they open, will bring more.' }
    ] },
  { id: 'compare', title: 'Small against built up',
    say: 'Here is the last keeper again, with two chess sets that might walk in to meet it.',
    army: 'R3 P1 P1 N2 R1',
    beats: [
      { do: 'foes', list: 'RRBNNPPPPPP', label: 'The Old Barn, game 2' },
      { do: 'mine', list: 'R1 P1 P1', label: 'The starting chess set' },
      { do: 'mine', list: 'R3 P2 P1 N2 R2 B2 P1', label: 'Built up over five stops' }
    ] },
  { id: 'home', title: 'What goes home',
    say: 'Two more stops on, your chess set looks like this. Say the run then ends in the first dungeon game. That is normal.',
    army: 'R3 P2 P1 N2 R2 B2 P1',
    beats: [
      { do: 'empty', say: 'The pieces, strength and habits won on the run leave with it. Your starting chess set remains.' },
      { do: 'timber', n: 5, say: 'Five stops won, so 5 timber goes home, win or lose. The workshop sells pieces for it, for good.' },
      { do: 'mine', list: 'R1 P1 P1 P1 N1', label: 'A later start, bought' }
    ] }
];
