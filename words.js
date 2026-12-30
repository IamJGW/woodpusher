// Woodpusher words. Every key in CONTRACT.md. Plain strings, slots in {braces}.
// Checked by check_words.js (keys, slots, lengths) and check_prologue.py (positions, goals).
globalThis.WP_WORDS = {
  ui: {
    title: 'Woodpusher',
    tagline: 'Real chess with wooden pieces. Every loss shows you one move.',
    newToChess: 'I am new to chess',
    knowChess: 'I know how the pieces move',
    startRun: 'Start a run',
    continueRun: 'Back to the board',
    newRunAfterLoss: 'Go again',
    menu: 'Menu',
    close: 'Close',
    next: 'Next',
    skip: 'Skip',
    back: 'Back',
    gotIt: 'Got it',
    yourTurn: 'Your move',
    enemyThinking: 'They are thinking',
    inCheck: 'Check. Your king is attacked and must get safe now.',
    movesLeft: 'Moves left: {n}',
    sitsOut: 'Sitting out',
    army: 'Your pieces',
    enemyArmy: 'Their pieces',
    enemyLeft: 'Left to take: {n}',
    cantMoveCheck: 'That would leave your king in check. Try another move.',
    cantMoveBlocked: 'That piece has nowhere to go right now.',
    pickPromotion: 'Your pawn made it across. What should it become?',
    castled: 'Castling: the king slides two squares and the rook hops over it, all in one move.',
    castledEnemy: 'They castled: king two squares sideways, rook hops over it, all in one move.',
    enPassantYou: 'A rare rule, en passant: their pawn ran two squares past yours, and yours took it in passing.',
    enPassantEnemy: 'A rare rule, en passant: your pawn ran two squares past theirs, and theirs took it in passing.',
    promotedYou: 'Promotion: a pawn that reaches the far row becomes a stronger piece.',
    promotedEnemy: 'Their pawn reached the last row and was promoted to a stronger piece.',
    addPiece: { P: 'Add a pawn', N: 'Add a knight', B: 'Add a bishop', R: 'Add a rook', Q: 'Add the queen' },
    addPieceLine: {
      P: 'Steps one square ahead, or two from its home row. Takes one square diagonally ahead.',
      N: 'Jumps in an L: two squares one way, then one to the side. Only it can leap over pieces.',
      B: 'Slides diagonally as far as the way is clear. It never leaves its square color.',
      R: 'Slides straight along rows and columns as far as the way is clear.',
      Q: 'Slides straight or diagonally as far as the way is clear. A real chess set has only one.'
    },
    winMate: 'Checkmate. Their king is attacked with no way out, and the fight is yours.',
    winRout: 'A rout. Only their king is left standing, and that wins the fight.',
    drawStalemate: 'Stalemate: the side to move is not in check but has no move it may make. A draw.',
    drawRepetition: 'The same board has come up three times. That makes it a draw.',
    drawLimit: 'No winner after {n} of your moves. The fight is called a draw.',
    drawPass: 'A draw lets you walk on, but there is no reward.',
    lossMate: 'Checkmate. Your king is attacked and has no way out.',
    lossRout: 'Only your king is left, and a king cannot fight on alone.',
    puzzleN: 'Board {i} of 3',
    puzzleRight: 'That is the one.',
    puzzleWrongFirst: 'Not that one. You have one more try.',
    puzzleWrongSecond: 'Not that one either. Here is the move.',
    runNo: 'Run {n}',
    install: 'Add Woodpusher to your Home Screen: tap Share, then Add to Home Screen. Safari can clear a site\'s saved games after a week away, and this helps keep yours.',
    copyLog: 'Copy game log',
    copied: 'Copied',
    copyFailed: 'Could not copy. Try once more.',
    logLine: 'The log lists every move of every run. Paste it to whoever sent you this game.',
    abandon: 'Abandon run',
    abandonSure: 'End this run here? It cannot be picked up again.',
    saved: 'Saved after every move',
  },

  pieces: { P: 'pawn', N: 'knight', B: 'bishop', R: 'rook', Q: 'queen', K: 'king' },

  prologue: [
    { id: 'king',
      fen: '4k3/8/8/8/8/8/8/4K3 w - - 0 1',
      text: 'The light pieces are yours, the dark theirs. You move one, then they move one. This is your king: one step, any way. Tap it, then the marked square.',
      done: 'A king move: one step, any way. Guard it well. If your king is ever trapped, you lose the fight.',
      goal: { type: 'reach', sq: 'e2', piece: 'K' } },
    { id: 'slide',
      fen: '6k1/8/8/8/8/8/8/R5K1 w - - 0 1',
      text: 'This is your rook. It slides in a straight line, as far as you like. Tap it, then tap the marked square. Its name is a6: column a, row 6.',
      done: 'A rook move: up, down or sideways, never diagonally. Every square is named so: column letter, row number.',
      goal: { type: 'reach', sq: 'a6', piece: 'R' } },
    { id: 'around',
      fen: '8/6k1/8/8/8/8/K7/R7 w - - 0 1',
      text: 'A rook cannot jump. Your own king is in the way, so go around it or step the king aside. Get the rook to a8.',
      done: 'Around the block. Nothing jumps in chess except the knight, and you will meet it later.',
      goal: { type: 'reach', sq: 'a8', piece: 'R' } },
    { id: 'take',
      fen: '7k/8/p3p3/8/8/4p3/8/R6K w - - 0 1',
      text: 'To take a piece, land on it. It leaves the board and your rook stands in its place. Take all three pawns.',
      done: 'Three pawns, gone. In a real fight they will not stand still for it.',
      goal: { type: 'captureAll' } },
    { id: 'pawn',
      fen: '4k3/8/8/3p4/8/4P3/8/4K3 w - - 0 1',
      text: 'This is your pawn. It walks one square straight ahead, but it takes one square diagonally ahead. Walk it to e4, then take their pawn on d5.',
      done: 'Straight to walk, diagonal to take, never backward. From its first row a pawn may also step two squares.',
      goal: { type: 'captureAll' } },
    { id: 'guard',
      fen: '6k1/8/2p5/3n4/8/8/8/1n1R2K1 w - - 0 1',
      text: 'Your rook can take either knight. But one is guarded: take it, and their pawn takes your rook in return. Take the knight that nothing guards.',
      done: 'A knight for nothing. Guarded means a friend can take back, so look for that before every capture.',
      wrong: 'That knight is guarded: the pawn on c6 would take your rook. The board is set back. Try the other knight.',
      goal: { type: 'free', sq: 'b1' } },
    { id: 'check',
      fen: '4k3/8/8/4p3/8/8/8/R5K1 w - - 0 1',
      text: 'When a piece attacks the enemy king, that is called check. Put your rook where it attacks their king.',
      done: 'Check. A king in check has to get out of it at once.',
      goal: { type: 'check' } },
    { id: 'escape',
      fen: 'R5r1/8/8/7k/8/2R5/8/6K1 w - - 0 1',
      text: 'Now you are in check: their rook attacks your king. Step the king aside, block with a rook, or take the attacker.',
      done: 'Safe. Move, block or take: those are the only three ways out of check.',
      goal: { type: 'escape' } },
    { id: 'mate',
      fen: '1k6/ppp5/8/8/8/8/8/6KR w - - 0 1',
      text: 'Checkmate is check with no way out, and it wins the fight. Their king is shut in behind its own pawns. Find the check.',
      done: 'Checkmate. The king cannot step away, nothing can block, and nothing can take your rook.',
      goal: { type: 'mate' } },
    { id: 'rout',
      fen: '7k/8/8/p3n3/8/8/4b3/R5K1 w - - 0 1',
      text: 'The other way to win: take every enemy piece except the king. That is called a rout. Take all three.',
      done: 'A rout. Checkmate the king or take all the rest: either wins. Now out to the world, where they move too.',
      goal: { type: 'captureAll' } }
  ],

  lesson: {
    title: 'The turning point',
    lead: 'Before you set up again, look at one move.',
    replay: 'Find a better move',
    replayPrompt: 'Same board, same moment. Your move.',
    soundMove: 'Sound. That move holds together.',
    notSound: 'That one has a hole in it too.',
    showMe: 'Show me',
    shown: 'One sound move here was {move}.',
    claims: {
      missed_mate: 'There was a checkmate in one move here, and another move was played.',
      allows_mate1: 'Your {piece} went to {to}. Then the enemy {attacker} could go to {fsq}, and that is checkmate.',
      allows_mate2: 'After your {piece} went to {to}, the enemy could force checkmate in two moves, whatever you answered.',
      hung_moved: 'Your {piece} went to {to}, where the enemy {attacker} on {asq} could take it and nothing of yours could take back.',
      hung_moved_trade: 'Your {piece} went to {to}, where the enemy {attacker} on {asq} could take it. You could take back, but the {attacker} is worth less than the {piece}.',
      left_hanging: 'Your {victim} on {vsq} could already be taken for nothing by the enemy {attacker} on {asq}, and this move did not deal with it.',
      unguarded: 'The {piece} you moved was guarding your {victim} on {vsq}. With the guard gone, the enemy {attacker} on {asq} could take that {victim} for nothing.',
      opened_line: 'The {piece} you moved stood between the enemy {attacker} on {asq} and your {victim} on {vsq}. With the line open, that {victim} could be taken for nothing.',
      fork_king: 'After this move the enemy {attacker} could go to {fsq}, giving check and attacking your {b} at the same time.',
      fork: 'After this move the enemy {attacker} could go to {fsq} and attack your {a} and your {b} at the same time.',
      missed_free: 'Your {piece} could have taken the enemy {victim} on {vsq}, and nothing could take back.',
      allows_promotion: 'After this move the enemy pawn could step to {qsq} and become a queen.',
      exposed: 'After this move the enemy {attacker} on {asq} could take your {victim} on {vsq} for nothing.',
      plain: 'Of all your moves in this fight, this one cost the most, and a stronger move was on the board.',
      last_piece: 'That was your last piece, and with only the king left the fight is over.'
    }
  },

  habits: {
    danger: { name: 'Danger tint', line: 'Spend a use on any turn: every square the enemy attacks is shaded until you have moved.' },
    loose: { name: 'Loose piece mark', line: 'Spend a use on any turn: each piece of yours that nothing guards gets a dot until you have moved.' },
    takeback: { name: 'Take back', line: 'Spend a use after a move you regret, in any fight, and that move is undone.' }
  }
};

// Lines the build needed beyond the first list. Reworded in review; same keys, slots and meaning.
Object.assign(WP_WORDS.ui, {
  fight: 'Start the fight',
  boards: 'Show me the boards',
  onward: 'Walk on',
  takeIt: 'That one',
  chooseCard: 'Tap one to choose it.',
  testStart: 'Start the five boards',
  testN: 'Board {i} of 5',
  testWrong: 'Not that one. Here is the move.',
  startOver: 'Start over',
  prologueN: 'First lessons, {i} of {n}',
  prologueAgain: 'Do the first lessons again',
  notYet: 'Not mate yet. The board is back as it was, so try another check.',
  tryAgain: 'Try again',
  toTitle: 'Back to the front page',
  reading: 'Reading the fight back.',
  saveAccount: 'Your game is saved to your Claude account after every move.',
  saveDevice: 'Your game is saved on this phone after every move.',
  saveNone: 'This browser will not keep your game after you close the page.',
  logByHand: 'Press and hold the text, then choose Select All and Copy.',
  looking: 'Looking for your saved game.',
  lostTitle: 'The run ends here',
  winTitleMate: 'Checkmate',
  winTitleRout: 'A rout',
  drawTitle: 'A draw',
  clearedAgain: 'Walk it again'
});
WP_WORDS.pieceHint = {
  P: 'A pawn steps straight ahead and takes one square diagonally ahead.',
  N: 'A knight jumps in an L: two squares one way, then one to the side.',
  B: 'A bishop slides diagonally, as far as the way is clear.',
  R: 'A rook slides along rows and columns, as far as the way is clear.',
  Q: 'A queen slides straight or diagonally, as far as the way is clear.',
  K: 'A king steps one square any way, but never where an enemy piece could take it.',
  castle: 'This king can step one square, or castle: two squares toward its rook.'
};
Object.assign(WP_WORDS.lesson, {
  noMoment: 'No single move lost this fight. It slipped away a little at a time.',
  soundHard: 'That is about as good as it got here.',
  moveTo: '{piece} to {to}',
  moveTakes: '{piece} takes the {victim} on {to}',
  moveCastle: 'castling'
});
Object.assign(WP_WORDS.lesson.claims, {
  missed_rout: 'Your {piece} could have taken the {victim} on {vsq}. It was their last piece, so that would have won the fight.',
  hung_last: 'Your {piece} went to {to}, where the enemy {attacker} on {asq} could take it.',
  exposed_last: 'After this move the enemy {attacker} on {asq} could take your {victim} on {vsq}.',
  pawn_runs: 'After this move the enemy pawn on {asq} could walk to the last row and become a queen, and nothing could stop it.',
  wins_by_force: 'After this move the enemy had a way to win your {victim} on {vsq}, whatever you answered.',
  missed_win: 'There was a move here that wins their {victim} on {vsq}, whatever they answer.'
});

// Strength you build up, the roads, and losing (round 2).
Object.assign(WP_WORDS.ui, {
  // roads

  // strength
  strengthOf: 'Your {piece}: strength {left} of {max}',
  capturedFirst: 'Captured. It sits out this fight and comes back 1 strength weaker.',
  capturedGone: 'Captured at strength 1. That was its last, so it leaves the run.',
  fairTrade: 'Fair trade. Full value for your {piece}, but it still loses 1 strength.',
  weaker: 'Your {piece} comes back next fight one weaker, at strength {left}.',
  gone: 'Your {piece} was captured at strength 1. It is out of this run.',
  promotedBack: 'Your promoted pawn is a pawn again. The long walk earned it strength {left}.',
  promotedFull: 'Your promoted pawn is a pawn again. It was already at full strength.',

  // after a stop, step 1: one strength
  growTitle: 'First, strengthen a piece',
  growLine: 'Each brass band lets a piece survive one more capture. Tap the piece that gets it.',
  growButton: 'Strengthen it',
  growTo: 'Your {piece} would go to strength {left}.',
  growFull: 'That one is at full strength. Tap another.',
  grew: 'Your {piece} is at strength {left} now.',
  // step 2: one card
  rewardTitle: 'Now pick one',
  rewardPick: 'One of these comes with you for the rest of the run. A new piece starts at strength 1.',
  rewardPickBrass: 'One of these comes with you for the rest of the run. A new piece starts at strength 2.',
  toReward: 'Collect your reward',

  // puzzle stop
  puzzleIntro: 'Three small boards. You play the light pieces. Two tries each, and solving two is a pass.',
  puzzleFailed: '{n} of 3 solved. No reward this time, and one piece loses 1 strength. The run goes on.',
  puzzleCostPick: 'Choose the piece that loses 1 strength. A piece at strength 1 would leave the run.',
  puzzleWeaker: 'Your {piece} is one weaker now, at strength {left}.',
  puzzleGone: 'Your {piece} was at strength 1. It is out of this run.',
  puzzleNoCost: '{n} of 3 solved. No reward this time, but your last piece is spared. The run goes on.',

  // losing

  // one-time sheet for someone who played the earlier version

});

// The map, the dungeon, the world (round 3).
Object.assign(WP_WORDS.ui, {
  // front page and the two ways to start
  firstFight: 'Out to the world',
  startLearner: 'Learner\'s chess set',
  startLearnerLine: 'For learning chess. A king, a rook, two pawns and 3 take backs for the run. The enemies are gentler.',
  startPlayer: 'Player\'s chess set',
  startPlayerLine: 'For people who already play. Only a king and a rook, and the enemies are sharper.',
  startPlayerOpen: 'The player\'s chess set is open: only a king and a rook, against sharper enemies.',
  chooseStart: 'Which chess set?',
  testIntro: 'Five boards, one try each. Solve four and you may start with the player\'s chess set.',
  testPass: '{n} of 5. You already play, so the player\'s chess set is yours: only a king and a rook.',
  testFail: '{n} of 5. That means the learner\'s chess set first. Reach a dungeon and the player\'s opens.',

  // the map
  mapTitle: 'The map',
  mapHint: 'Where next? Tap a place to look first.',
  mapHintFirst: 'Easy paths reach the dungeon. Hard paths arrive with rooks.',
  mapHintKeep: 'Every path ends at the dungeon. Tap it to look in.',
  easyName: 'Easy fight',
  hardName: 'Hard fight',
  puzzleName: 'Puzzle bench',
  dungeonName: 'Dungeon',
  dungeonWaits: '{n} full games in a row, each keeper stronger than the last.',
  walkHere: 'Walk here',
  placeDone: 'You have been here.',
  placeAhead: 'Not yet. Your path has to reach it first.',
  placeShut: 'Your path went another way. Another run, perhaps.',
  placeRow: 'place {i} of {n}',
  placeDungeon: '{name}, game {i}',

  // the keep
  gameStart: 'Start the game',
  dungeonGame: 'Game {i} of {n}',
  gateNext: 'One game won. A piece captured in it comes back weaker, or not at all.',
  drawBoss: 'A dungeon game cannot end in a draw. Set up and play this game again.',
  growCount: 'Strength {i} of {n}',
  puzzlePassed: '{n} of 3 solved. You pass. Two strength and one card are waiting.',

  // the world page
  world: 'The world',
  worldLine: 'Clear an area\'s dungeon and the next area opens.',
  areaN: 'Area {n}',
  areaHere: 'Walk this area',
  areaCleared: 'Cleared',
  areaSketch: 'Sketch',
  areaOpen: 'A new area is open: {name}.',

  // ends
  clearedTitle: 'Dungeon cleared',
  clearedLine: 'Every keeper beaten, by a chess set that walked in as almost nothing. Few runs get this far.',
  best: 'Furthest: {place}',
  lossStop: 'This run ends at {place}.',
  lossBoss: 'You reached the dungeon. That is the whole map walked.',
  lossFirst: 'Runs are meant to end, and each one teaches. The next gets a new map.',

  // one-time sheet for someone who played an earlier version
  rulesChangedTitle: 'Runs now have a map',
  rulesChanged: 'Each run now walks a map. You pick your own way up five rows of fights and puzzle benches to a dungeon, where full games wait. Your unfinished run was closed, so a fresh one is waiting. The player\'s chess set stays open.',

  rulesTitle: 'The rules',
  rules: [
    'You win a fight by checkmate, or by a rout: taking every enemy piece except the king.',
    'You lose a fight if you are checkmated or only your king is left. That ends the run. Timber, Marks and what you bought are kept. Pieces, strength and habits won on the run are not.',
    'A run is one walk up a new map: five rows, one place each, then the dungeon. At each fork you choose: easy fight, hard fight or puzzle bench.',
    'In the Home Fields an easy fight pays 1 strength and a card, a hard fight 1 strength and a strong card, and a puzzle bench 2 strength and a habit or a pawn.',
    'In the Coppice a win pays strength or a card, never both: 1 strength at an easy fight, 2 at a hard fight, at a puzzle bench or between the Sawpit games.',
    'Every piece starts at strength 1, or 2 with the workshop\'s brass, and can grow to 3. A capture costs 1. At strength 1 the piece is gone for the run. Otherwise it sits out the fight and returns weaker.',
    'A fair trade is losing a piece and taking one worth as much or more, just before or after. Sound chess, yet it costs 1 strength.',
    'Every path ends at the dungeon: full games on home squares, each stronger than the last. Between games the Old Barn gives 1 strength and a strong card, and with both rooks in your chess set the queen can be one of them. Win them all and the area is cleared.',
    'An Old Barn win saves the pieces that survived it. Walk on into the Coppice at once, with nothing repaired, or start there later with the saved chess set, as often as you like, on the level it was won on or an easier one. A later win may replace it. Workshop pieces join only in the Home Fields.',
    'Every Coppice path steps sideways: the sides lead to the middle, and the middle leads to a side. One way through always has no hard fight.',
    'Stalemate, the same board three times, or no winner in 50 of your moves (60 in a dungeon) is a draw. No reward, and a dungeon game is played again.',
    'A puzzle bench has three boards and two tries each. Solve two to pass. Fall short and a piece you choose loses 1 strength.',
    'Timber in the Home Fields: 1 for each fight or puzzle bench won, 4 for each dungeon game, 5 more for clearing it. In the Coppice: 2, 7 and 10, and 1 more for a fight won with no piece of yours taken. A sound move in the lesson after a loss pays 1. Timber is yours win or lose, and buys a better start at the workshop.',
    'A Mark is a feat of play, such as a fork or a win with no piece lost. Each is earned once, over any number of runs, and pays 3 to 10 timber.',
    'A habit has 3 uses for the run, and you choose the turn to spend one. Danger tint and Loose piece mark show until you have moved. Take back undoes your last move. The same card again adds 3 more.',
    'Your chess set holds no more than a real one: 8 pawns, 2 knights, 2 bishops, 2 rooks and 1 queen. When you have all of a kind, a stop offers something else. A piece lost for good frees its place.',
    'Worth: pawn 1, knight 3, bishop 3, rook 5, queen 9. A pawn that reaches the far row is a stronger piece for that fight, then a pawn again with 1 more strength.'
  ]
});

// ---- places of area 1, by encounter id. {list} is filled by code: "A knight and two pawns." ----
WP_WORDS.places = {
  // easy fights, rows 1 to 5
  fence: { name: 'The yard fence', line: '{list} Slow and stiff as fence posts. A good first walk.' },
  hens: { name: 'The hen run', line: '{list} They peck forward one step at a time. Take them one by one.' },
  stile: { name: 'The stile', line: '{list} They stand shoulder to shoulder and guard each other.' },
  colt: { name: 'The colt', line: '{list} A knight is the horse. It jumps in an L, so look where it can land.' },
  colt2: { name: 'The paddock', line: '{list} The colt has company now. Do not chase it with one piece.' },
  ferret: { name: 'The long hedge', line: '{list} A bishop slips along diagonals, as far as the gap runs.' },
  pair: { name: 'The crossroads', line: '{list} One jumps and one slides. Look twice before you set a piece down.' },
  orchard: { name: 'The orchard', line: '{list} The bishop looks down the long rows between the trees.' },
  pair2: { name: 'The cider press', line: '{list} A small army that works together. Trade only when it pays.' },
  cart: { name: 'The hay cart', line: '{list} A rook rolls straight along rows and columns. Stay out of its lane.' },
  // hard fights, rows 1 to 5
  colt3: { name: 'The wild colt', line: '{list} Sharper than it looks. It finds any piece that nothing guards.' },
  ram: { name: 'The ram', line: '{list} It charges on the diagonal, and it rarely misses.' },
  yoke: { name: 'The yoke', line: '{list} Bishop and knight pull as one. Keep your pieces guarding each other.' },
  mill: { name: 'The mill', line: '{list} The rook grinds along open lines. Keep your king off them.' },
  twins: { name: 'The twin colts', line: '{list} Two sets of jumps. Count the squares both can reach.' },
  mill2: { name: 'The millpond', line: '{list} A rook for the long lines and a knight for the short hops.' },
  forge: { name: 'The forge', line: '{list} Heavy and well drilled. Bring every piece before you strike.' },
  twins2: { name: 'The threshing floor', line: '{list} Three that leap and slide. Leave nothing unguarded.' },
  gate: { name: 'The barn gate', line: '{list} One of everything. Nearly a keeper\'s army.' },
  ox: { name: 'The ox team', line: '{list} Two rooks side by side. Give them no open row to your king.' },
  // the puzzle bench, any row
  bench: { name: 'The puzzle bench', line: 'No enemy here. Three small boards, each with one best move.' }
};

// ---- areas ----
// dungeon: the keep's name as a title. dungeonAt: the same inside a sentence, for placeDungeon's {name}.
WP_WORDS.areas = {
  1: {
    name: 'The Home Fields',
    line: 'Behind the workshop: hen runs, an orchard, a mill, and the old barn on the hill.',
    intro: 'Your chess set starts small. The wood for the rest is stacked in the old barn, and walnut pieces keep the door.',
    dungeon: 'The Old Barn',
    dungeonAt: 'the Old Barn',
    cleared: 'The barn is yours, and so is the seasoned lime stacked inside. At the back, a small door stands open on the trees.'
  },
  2: {
    name: 'The Coppice',
    line: 'Through the barn\'s back door the lane runs into the trees. Something in there cuts pieces of its own.',
    intro: 'The trees stand close and every path steps sideways. Bishops like it here, and the sawyers have cut a queen.',
    dungeon: 'The Sawpit',
    dungeonAt: 'the Sawpit',
    cleared: 'The saw is still and the green queen has gone to season. Downhill, water is turning a wheel. That way is not cut yet.'
  },
  later: 'Not cut yet. Nobody has come back to say what is there.'
};

// ---- the keepers of area 1. They are walnut pieces, proud and fair. {list} as above. ----
WP_WORDS.foes = {
  keeper1: {
    name: 'Hob Latch',
    title: 'Doorkeeper of the barn',
    before: 'This door opens for a proper game and nothing else. {list} Home squares, same as yours.',
    win: 'Fairly won. I will get the door. The Reeve is next, and the Reeve counts everything.',
    lose: 'No shame in it. The door will be here tomorrow, and so will I.'
  },
  keeper2: {
    name: 'Reeve Coulter',
    title: 'Reeve of the Home Fields',
    before: 'I have counted you, and you come up short. {list} Show me the count is wrong.',
    win: 'Then I miscounted. The back door is yours, and the wood beyond it.',
    lose: 'Close. Closer than the count said. Come back with more of you.'
  }
};

// ---- teaching cards. Same shape as the old WP_WORDS.stops[i].idea. marks kind: danger | target | dot ----
WP_WORDS.ideas = {
  pawn: {
    title: 'How a pawn takes',
    text: 'A pawn steps straight ahead but takes one square diagonally ahead. Keep your rook off the marked squares, where this pawn could take it.',
    fen: '4k3/8/8/3p4/R7/8/8/4K3 w - - 0 1',
    marks: [{ sq: 'c4', kind: 'danger' }, { sq: 'e4', kind: 'danger' }],
    arrows: [['d5', 'd4']]
  },
  mate1: {
    title: 'Checkmate in one',
    text: 'Checkmate is a check the king cannot escape: it cannot step away, nothing can block, nothing can take the checker. Some boards here end that way, and others are about taking a piece safely.',
    fen: '6k1/5ppp/8/8/8/8/8/3R2K1 w - - 0 1',
    marks: [{ sq: 'd8', kind: 'target' }],
    arrows: [['d1', 'd8']]
  },
  fork: {
    title: 'The fork',
    text: 'A knight jumps in an L and can attack two pieces at once, which is called a fork. Before you move, look where their knight could land, and keep your pieces guarding each other.',
    fen: '4k3/8/8/8/3n4/8/8/R3K3 w - - 0 1',
    marks: [{ sq: 'c2', kind: 'danger' }, { sq: 'a1', kind: 'target' }, { sq: 'e1', kind: 'target' }],
    arrows: [['d4', 'c2']]
  },
  ladder: {
    title: 'The ladder',
    text: 'Two rooks mate like a ladder: one shuts a row, the other checks on the next row. With one rook, your king has to do the shutting.',
    fen: '6k1/R7/8/8/8/8/8/1R4K1 w - - 0 1',
    marks: [{ sq: 'f7', kind: 'dot' }, { sq: 'g7', kind: 'dot' }, { sq: 'h7', kind: 'dot' }, { sq: 'b8', kind: 'target' }],
    arrows: [['b1', 'b8']]
  },
  bishop: {
    title: 'One color only',
    text: 'A bishop slides along diagonals, so it never leaves its square color. This one lives on the dark squares. Your rook stands on a light square, where it can never be touched by it.',
    fen: '4k3/8/8/2b5/R7/8/8/4K3 w - - 0 1',
    marks: [{ sq: 'b4', kind: 'danger' }, { sq: 'a3', kind: 'danger' }, { sq: 'd4', kind: 'danger' }, { sq: 'e3', kind: 'danger' }, { sq: 'f2', kind: 'danger' }, { sq: 'g1', kind: 'danger' }, { sq: 'b6', kind: 'danger' }, { sq: 'a7', kind: 'danger' }, { sq: 'd6', kind: 'danger' }, { sq: 'e7', kind: 'danger' }, { sq: 'f8', kind: 'danger' }],
    arrows: []
  },
  rook2: {
    title: 'Their rook sees far',
    text: 'A rook attacks along its whole row and column, as far as the first piece in the way. This one attacks your pawn on d3 from two squares off, but not the squares behind the pawn.',
    fen: '4k3/8/8/3r4/8/3P4/4K3/8 w - - 0 1',
    marks: [{ sq: 'a5', kind: 'danger' }, { sq: 'b5', kind: 'danger' }, { sq: 'c5', kind: 'danger' }, { sq: 'e5', kind: 'danger' }, { sq: 'f5', kind: 'danger' }, { sq: 'g5', kind: 'danger' }, { sq: 'h5', kind: 'danger' }, { sq: 'd6', kind: 'danger' }, { sq: 'd7', kind: 'danger' }, { sq: 'd8', kind: 'danger' }, { sq: 'd4', kind: 'danger' }, { sq: 'd3', kind: 'target' }],
    arrows: [['d5', 'd3']]
  },
  two: {
    title: 'Two at once',
    text: 'A rook can attack two pieces along one row. If neither is guarded, they can only save one. Against a bigger army, look for two loose pieces in a line.',
    fen: '6k1/8/8/b6n/8/8/8/1K2R3 w - - 0 1',
    marks: [{ sq: 'a5', kind: 'target' }, { sq: 'h5', kind: 'target' }],
    arrows: [['e1', 'e5']]
  },
  guard: {
    title: 'Count before you take',
    text: 'Your rook attacks the pawn on d5, but their other pawn guards it. Take, and they take back: a rook lost for a pawn. Before any capture, count who attacks the square and who guards it.',
    fen: '4k3/8/4p3/3p4/8/8/8/3RK3 w - - 0 1',
    marks: [{ sq: 'd5', kind: 'target' }],
    arrows: [['e6', 'd5']]
  },
  trade: {
    title: 'A fair trade',
    text: 'Your knight can take their bishop, and their pawn takes back. Knight and bishop are worth the same, so that is a fair trade. It still costs your knight 1 strength, so trade when it helps you win.',
    fen: '4k3/8/3p4/4b3/8/3N4/8/4K3 w - - 0 1',
    marks: [{ sq: 'e5', kind: 'target' }],
    arrows: [['d3', 'e5'], ['d6', 'e5']]
  },
  army: {
    title: 'Bring everyone',
    text: 'Your rook attacks the pawn on d5, but their knight guards it, so the rook alone wins nothing. Bring your knight to c3. Now two attack what one guards, and the pawn falls.',
    fen: '6k1/6pp/5n2/R2p4/3P4/8/8/1N2K3 w - - 0 1',
    marks: [{ sq: 'd5', kind: 'target' }],
    arrows: [['b1', 'c3'], ['f6', 'd5']]
  },
  kingsafe: {
    title: 'A safe king',
    text: 'Here their rook could check your king on d1. Castle first: the king slides two squares toward a rook, the rook hops over, and both must be unmoved. Behind its pawns, their rook has no check.',
    fen: '3r2k1/8/8/8/8/8/5PPP/4K2R w K - 0 1',
    marks: [{ sq: 'd1', kind: 'danger' }, { sq: 'g1', kind: 'target' }],
    arrows: [['e1', 'g1']]
  }
};

// which card shows at which place. Chosen to fit the enemy's pieces and to differ along any one road.
WP_WORDS.ideaOf = {
  fence: 'pawn', hens: 'pawn', stile: 'guard', colt: 'fork', colt2: 'army', ferret: 'bishop', pair: 'two', orchard: 'trade', pair2: 'guard', cart: 'rook2',
  colt3: 'fork', ram: 'bishop', yoke: 'trade', mill: 'rook2', twins: 'army', mill2: 'kingsafe', forge: 'guard', twins2: 'two', gate: 'trade', ox: 'ladder',
  bench: 'mate1', keeper1: 'army', keeper2: 'kingsafe'
};

// ---- The world comes first, the workshop, the yard and beginner help (round 3, second pass). ----
Object.assign(WP_WORDS.ui, {
  // the world page, the goal, and the way in
  goalTitle: 'What you are here to do',
  goalLines: [
    'Learn chess one skill at a time, and use each skill to battle your way across the world.',
    'A run is a walk through an area: follow its map, win fights, and reach the dungeon.',
    'Lose a fight and you come back here with timber, the wood that buys upgrades. Then go again.'
  ],
  goalShort: 'Learn chess. Use it to battle across the world.',
  begin: 'Begin',
  worldTap: 'Tap a place on the map to look at it.',
  enterYard: 'Go to the yard',
  enterWorkshop: 'Go to the workshop',
  runWaits: 'A run is under way here. Your pieces are waiting.',
  howStart: 'Have you played chess before?',
  timberN: '{n} timber',
  toWorld: 'Back to the world',
  runTimber: '{n} timber came home from this run. Spend it at the workshop.',
  runTimber0: 'No timber came home this time. It is paid from the first place you win.',
  nextGoalNew: 'You know the moves now. Tap The Home Fields to start your first run.',
  marksWon: 'New Mark: {name}. It pays {n} timber.',

  // the workshop
  wsLine: 'The carver\'s bench. Timber buys pieces for good, up to a whole chess set.',
  wsTimber: '{n} timber on the bench',
  wsBuy: 'Buy: {n} timber',
  wsShort: '{n} more timber needed',
  wsProgress: '{i} of {n}',
  wsTaken: 'Comes on every run',
  wsLeft: 'Left at home',
  wsLimit: 'Everything you buy joins every run that starts in the Home Fields. Tap one to leave it at home.',
  wsBought: 'Yours for good: {name}.',
  wsGift: 'The carver kept count. Your earlier runs left {n} timber on the bench.',

  // the practice yard
  yardLine: 'The practice yard. Nothing is lost here. Do a lesson again, or look up a move or a word.',
  yardLessons: 'Do the first lessons',
  yardMoves: 'How the pieces move',
  yardWords: 'Chess words',
  yardBoards: 'Knight and bishop practice',
  yardLessonsLine: 'Ten short boards, from the very first step.',
  yardMovesLine: 'Six small pictures, one for each piece.',
  yardWordsLine: 'Check, fork, fair trade and the rest.',
  yardBoardsLine: 'The knight and the bishop, one board each.',
  meetTitle: { N: 'Meet the knight', B: 'Meet the bishop' },

  // beginner help
  coachOn: 'Beginner help: on',
  coachOff: 'Beginner help: off',
  askLessons: 'Show me the first lessons instead',
  hint: 'Show a hint, always free',
  mapHintNew: 'New here? Start with an easy fight. Tap one to look first.',
  coachGoal: 'Your move. To win, take every piece but their king, or checkmate it. Tap one of your pieces to begin.',
  coachMarks: 'Dots are squares this piece can go to. A red ring is a piece it can take. Tap one.',
  coachThink: 'Before you move, ask one thing: could one of their pieces take mine on that square?',
  coachReach: 'The striped squares are where their {piece} could take a piece of yours. Tread with care.',
  coachThreat: 'Their {attacker} can take your {victim} now. Move it, guard it, or strike first.',
  coachCheckThem: 'Check. You attack their king, and it must answer at once: move, block or take.',

  // the first map sheet, shown once to beginners
  howRunTitle: 'How a run works',
  howRun: [
    'A run is one walk up the map: five places you pick, then the dungeon and two full games.',
    'Strength is how many captures it takes to remove a piece from the run. Winning a stop adds to it.',
    'A card is a new piece or a habit. A habit is a helper with 3 uses, such as taking back a move.',
    'Losing a fight ends the run. Timber and what you bought stay. Pieces won on the run do not, unless an Old Barn win saved them.'
  ]
});

// what a card on the world map says when a place is tapped. shut = why you cannot go there yet
WP_WORDS.spots = {
  workshop: { name: 'The workshop', line: 'The carver\'s bench. Spend timber here on a better start for every run.' },
  yard: { name: 'The practice yard', line: 'Do the first lessons again, see how each piece moves, or look up a chess word.' },
  area2: { shut: 'The way in is through the Old Barn. Clear the Home Fields dungeon first.' },
  later: { shut: 'Not cut yet. Nobody has come back to say what is there.' }
};

// things the workshop sells, for timber alone. Each lasts for every run once bought.
WP_WORDS.items = {
  pawn: { name: 'Pawns', line: 'Each one adds a pawn to every run.' },
  bishop: { name: 'Bishops', line: 'Adds a bishop to every run. It slides along diagonals.' },
  knight: { name: 'Knights', line: 'Adds a knight to every run. It jumps in an L, over anything.' },
  rook: { name: 'A second rook', line: 'Adds a second rook to every run. It slides along rows and columns.' },
  queen: { name: 'The queen', line: 'Adds the queen to every run. It slides straight or diagonally, any distance.' },
  band: { name: 'Brass for every piece', line: 'Every piece joins a run at strength 2, not 1, so one capture does not remove it.' },
  habit: { name: 'Danger tint, every run', line: 'Each run starts with 3 uses. One use shades the squares the enemy attacks until you have moved.' }
};

// Marks: accomplishments. Each is earned once and pays timber.
WP_WORDS.marks = {
  promote: { name: 'The Long Walk', line: 'In a fight you win, walk a pawn to the far row.' },
  whole: { name: 'Not a Splinter', line: 'Win a fight without losing a piece.' },
  castle: { name: 'The Safe Corner', line: 'Castle in a fight you win.' },
  swift: { name: 'Short Work', line: 'Win a fight within 12 of your moves.' },
  plain: { name: 'Plain Play', line: 'Win a fight without spending a use of any habit.' },
  bench: { name: 'The Clean Bench', line: 'Solve all 3 boards at one puzzle bench.' },
  bishop: { name: 'The Long Diagonal', line: 'Win 3 fights in which your bishop took a piece.' },
  fork: { name: 'The Fork', line: 'In fights you win, 3 times: your knight attacks two pieces at once.' },
  trade: { name: 'The Fair Trade', line: 'In fights you win, 5 fair trades: lose a piece, take one worth as much.' },
  mate: { name: 'The Clean Cut', line: 'Win 3 fights by checkmate, not by a rout.' },
  sound: { name: 'Measure Twice', line: '3 times, find a sound move in the lesson after a loss.' },
  hard: { name: 'Against the Grain', line: 'Win 5 hard fights.' },
  keeper: { name: 'The Barn Key', line: 'Win a game in the Old Barn.' },
  clear: { name: 'The Open Barn', line: 'Clear the Old Barn: win both games in it.' }
};

// chess words, in the order a beginner meets them
WP_WORDS.glossary = [
  ['turn', 'You move one piece, then they move one. Each of those is a turn, and nobody may skip one.'],
  ['capture', 'Taking a piece: you land on its square, it leaves the board, and yours stands there.'],
  ['guarded', 'A piece is guarded when a friend could take back whatever takes it.'],
  ['check', 'A king is under attack. It must get safe at once: move away, block, or take the attacker.'],
  ['checkmate', 'Check with no way out. The fight is over, and the side that gave it wins.'],
  ['rout', 'Taking every enemy piece except the king. In Woodpusher that wins the fight too.'],
  ['stalemate', 'The side to move is not in check but has no move it may make. The fight is a draw.'],
  ['fork', 'One piece attacks two at once. Only one of them can move away in a single turn.'],
  ['worth', 'Pawn 1, knight 3, bishop 3, rook 5, queen 9. The king has no number: lose it and you lose.'],
  ['fair trade', 'You lose a piece and take one worth as much or more. It still costs 1 strength.'],
  ['castling', 'One move for two pieces: the king slides two squares toward a rook, which hops over it.'],
  ['promotion', 'A pawn that reaches the far row becomes a stronger piece, most often a queen.'],
  ['strength', 'From 1 to 3. Every capture costs a piece 1, fair trade or not. At 1, it leaves the run.'],
  ['habit', 'A helper with 3 uses for the run, such as a take back. You choose the turn to spend one.'],
  ['timber', 'Wood your runs send home, won or lost. The workshop sells pieces for it.'],
  ['Mark', 'A feat of play, earned once over any number of runs. It pays 3 to 10 timber.']
];

// a practice board the first time this kind of piece turns up, yours or theirs
WP_WORDS.meet = {
  N: {
    fen: '4k3/8/8/3p4/5p2/2N5/8/4K3 w - - 0 1',
    text: 'This is a knight. It jumps in an L: two squares one way, then one to the side. It is the only piece that jumps over others. Take both pawns.',
    done: 'Two jumps, two pawns. Every jump lands a knight on the other square color, and nothing can block it.',
    goal: { type: 'captureAll' } },
  B: {
    fen: '4k3/8/5p2/8/3p4/4B3/8/4K3 w - - 0 1',
    text: 'This is a bishop. It slides diagonally as far as the way is clear, so it never leaves its square color. Take both pawns.',
    done: 'A bishop move. This one lives on the dark squares and can never touch a piece on a light one.',
    goal: { type: 'captureAll' } }
};

// ---- timber you can see, the marks sheet, and the sheet about changed rules (round 4) ----
Object.assign(WP_WORDS.ui, {
  wsNext: '{have} of {max}. Next: {n} timber',
  wsBuyMore: 'Buy another: {n}',
  wsHave: '{have} of {max} yours',
  timberHow: 'How timber is earned',
  timberHowLine: 'Win or lose, the timber is yours. It goes to the bench when the run ends.',
  timberRows: { place: 'Each fight or puzzle bench won', game: 'Each dungeon game won', clear: 'Clearing the dungeon', mark: 'Each new Mark, by how hard it is', sound: 'A sound move in the lesson after a loss' },
  timberFor: { place: 'Fights and benches won: {n}', game: 'Dungeon games won: {n}', clear: 'Dungeon cleared', sound: 'Sound move in the lesson' },
  timberSoFar: '{n} timber earned this run',
  timberRun: '{n} this run',
  markEarned: 'New Mark: {name}, {n} timber',
  rulesTunedTitle: 'The rules were planed down',
  marksTitle: 'Marks',
  marksLine: 'Each Mark is earned once, over as many runs as it takes, and pays timber.',
  marksOpen: 'Marks: {i} of {n}',
  marksDone: 'Earned',
  markPays: '{n} timber',
  markGift: 'The carver went back over your old runs. They had earned some of the new Marks: {n} timber.',
  rulesTuned: 'Every capture now costs a piece 1 strength, even a fair trade. Most places pay 1 strength, and a puzzle bench pays 2. The first dungeon is a little gentler, fights run 50 moves, and every piece you own may come along. At the workshop timber is all you need, and Marks pay you timber instead of locking things.',
  gain: '+{n} timber',
  tallyTitle: 'What this run earned',
  tallyTotal: 'In all',
  tallyMark: 'Mark: {name}'
});

// ==== Round 5: the kinds of stop, how runs work, how squares are named, the helpers, the demo's labels. ====
(function (W) {
  'use strict';
  const U = W.ui;

  // ---- b. the four kinds of stop ----
  W.kinds = {
    easy: {
      gain: '1 strength, then one card: {cards}',
      cost: 'Captured pieces lose 1 strength. A lost fight ends the run.',
      pros: 'The gentlest enemy on its row. A steady way to add a knight, a bishop, a pawn or a habit while your chess set is small.',
      cons: 'It never offers a rook. A small enemy can still capture, and each capture costs that piece 1 strength.'
    },
    hard: {
      gain: '1 strength, then one card: {cards}',
      cost: 'Sharper enemy, more captures. A lost fight ends the run.',
      pros: 'Its cards are the strong pieces, and no other stop before the dungeon offers a rook.',
      cons: 'A bigger, sharper enemy for the same 1 strength. Expect more captures, and a loss ends the run short of the dungeon.'
    },
    puzzle: {
      gain: '2 strength, then one card: {cards}',
      cost: 'Under two solved: no pay, and a piece you pick loses 1 strength.',
      pros: 'No enemy, so nothing is captured and the run cannot end here. It pays 2 strength, the most of any stop.',
      cons: 'The card is only a habit or a pawn. Solve fewer than two boards and there is no pay, and one piece loses 1 strength.'
    },
    dungeon: {
      gain: '1 strength and a strong card between games. Win both to clear it.',
      cost: 'The two biggest armies. Lose either game and the run ends.',
      pros: 'The most timber: 4 for each game won and 5 more for winning both. Between the games, 1 strength and a strong card. Hold both rooks and it can be the queen.',
      cons: 'Two full games against 8 pieces, then 11, besides the king. Lose either and the run ends. A draw is played again.'
    }
  };

  // ---- c. the guide to runs ----
  W.runGuide = {
    title: 'How runs work',
    intro: 'A run is a walk through an area. You pick a path up five rows, one place per row, then play two full games in the dungeon. Every run draws a new map.',
    ends: 'A run ends when you lose a fight, by checkmate or with only your king left. It also ends when you win both dungeon games, unless you walk on from the Old Barn into the Coppice.',
    keep: 'Timber, Marks, everything you bought at the workshop, anything you have opened, and a chess set saved by an Old Barn win.',
    lose: 'The pieces, strength and habits won on that run. The next run in the Home Fields starts from your starting chess set plus what you bought.',
    stopsTitle: 'The four kinds of stop',
    full: 'Your chess set holds no more than a real one: 8 pawns, 2 knights, 2 bishops, 2 rooks and 1 queen. When you have all of a kind, a stop offers something else.',
    advice: 'Build first. Take easy fights and puzzle benches while your chess set is small. Try a hard fight for a rook once your pieces can afford a capture or two.'
  };
  Object.assign(U, {
    runGuideOpen: 'How runs work',
    keepLabel: 'You keep',
    loseLabel: 'You lose',
    gainLabel: 'You gain',
    costLabel: 'It can cost'
  });

  // ---- d. how squares are named ----
  W.squares = {
    title: 'How squares are named',
    open: 'How squares are named',
    line: 'Files, ranks, and names like e4. Five short steps.',
    steps: [
      { text: 'The board has eight columns. In chess a column is called a file. The files are lettered a to h, from your left to your right.',
        light: 'files', find: null },
      { text: 'It has eight rows too. In chess a row is called a rank. The ranks are numbered 1 to 8, starting on your side and counting up.',
        light: 'ranks', find: null },
      { text: 'A square is named by its file letter, then its rank number. Try one. Tap e4: along to file e, then up to rank 4.',
        light: 'none', find: 'e4', done: 'That is e4. Letter first, then number, every time.' },
      { text: 'The lesson after a loss names squares this way, so reading them helps you follow it. Now tap b7.',
        light: 'none', find: 'b7', done: 'That is b7: file b, second from your left, and rank 7, close to their side.' },
      { text: 'One more. Tap g2.',
        light: 'none', find: 'g2', done: 'That is g2. Low numbers are near you, and high numbers are near them.' }
    ],
    wrong: 'That one is {tapped}. You want {want}: find its letter first, then count up to its number.',
    end: 'That is all of it: file letter, then rank number. The rest of the game says column and row, and means the same thing.'
  };
  W.newGlossary = [
    ['file', 'A column of the board. The eight files are lettered a to h, from your left to your right.'],
    ['rank', 'A row of the board. The eight ranks are numbered 1 to 8, counting up from your side.'],
    ['square name', 'File letter, then rank number. e4 is the square on file e and rank 4.']
  ];

  // ---- e. the demo and the one-time notice ----
  Object.assign(U, {
    demoOpen: 'See a chess set grow',
    demoSkip: 'Skip',
    demoNext: 'Next',
    demoAgain: 'Watch again',
    demoDone: 'Done',
    demoOffer: 'Show me',
    newHelpTitle: 'What is new',
    newRules: 'Habits now have 3 uses for a run, and you choose the turn to spend one. Your chess set holds no more pieces than a real one, and any extra you carry now stay for this run.',
    newHelpLine: 'The menu has new help: a short demo, how runs work, and how squares are named. The Tithe Barn is now called the Old Barn.'
  });

  // ---- how the helpers work: on all the time, or used when wanted ----
  W.helpers = {
    title: 'Your helpers',
    line: 'A habit has 3 uses for the run. Tap its button once to see what it does, and again to spend one. The same card again adds 3 more.',
    rows: [
      ['danger', 'Danger tint', '3 uses', 'Shades every square the enemy attacks until you have moved. Bought at the workshop, it gives every run 3 uses.'],
      ['loose', 'Loose piece mark', '3 uses', 'A dot on each piece of yours that nothing guards, until you have moved. If all are guarded, no use is spent.'],
      ['takeback', 'Take back', '3 uses', 'Undoes your last move, in any fight. The Learner\'s chess set starts each run with 3.'],
      ['hint', 'Puzzle hint', 'Always free', 'On puzzle boards only, as often as you like. The button shows while Beginner help is on in the menu.']
    ]
  };
  Object.assign(U, {
    habitNew: '{name}, {n} uses',
    habitMore: '{name}, {n} more uses',
    habitHave: 'You have {n} left.',
    usesLeft: '{name}, uses left: {n}',
    useAgain: 'Tap again',
    useAsk: {
      danger: 'Tap again to shade every square they attack, until you move. Uses left: {n}.',
      loose: 'Tap again to mark each piece that nothing guards, until you move. Uses left: {n}.',
      takeback: 'Tap again to undo your last move. Uses left: {n}.'
    },
    useDone: {
      danger: 'Shaded squares are attacked. They show until you move. Uses left: {n}.',
      loose: 'A dot means nothing guards that piece. It shows until you move. Uses left: {n}.',
      takeback: 'Move taken back. Uses left on this run: {n}.'
    },
    noUse: {
      on: 'It is showing already, until you move. Nothing spent.',
      none: 'None left on this run. The same card at a stop adds 3 more.',
      early: 'No move to undo right now. Nothing spent.',
      nothing: 'All your pieces are guarded just now. Nothing to mark, nothing spent.'
    },
    habitFirst: {
      danger: 'You carry Danger tint, {n} uses for the run. Tap it on the turn you want it.',
      loose: 'You carry Loose piece mark, {n} uses for the run. Tap it on the turn you want it.',
      takeback: 'You carry Take back, {n} uses for the run. Tap it after a move you regret.'
    },
    cardHabit: 'a habit',
    cardMore: 'more strength',
    cardStrength: 'More strength',
    cardStrengthLine: 'You have all of a kind that was due here, so one piece you pick gains 1 more strength.',
    growExtra: 'Strengthen a piece',
    demoN: 'Demo, {i} of {n}',
    demoLeft: 'enemy pieces: {n}',
    demoMine: 'your pieces: {n}',
    squareN: 'Squares, {i} of {n}'
  });
})(globalThis.WP_WORDS);

// ==== Round 6: the Coppice and the Sawpit (area 2). Numbers follow work/CONTRACT.md. ====
(function (W) {
  'use strict';
  const U = W.ui;

  Object.assign(U, {
    // the world map and the saved chess set
    runElsewhere: 'A run is under way in {name}. Your pieces are waiting there.',
    setNone: 'No chess set saved yet. Win the Old Barn, and the pieces that survive can start here.',
    setSaved: 'Saved: {list} Strength {s}, won on {level}.',
    startSaved: 'Start with these',
    startSavedTitle: 'Your saved chess set',
    startSavedLine: 'You start with exactly these pieces. The saved chess set is not used up, whatever happens in there. Pieces bought at the workshop join only in the Home Fields.',
    startSavedGo: 'Into the Coppice',
    // after an Old Barn win
    afterTitle: 'What survived the barn',
    afterFirst: 'These pieces are now your saved chess set. They can start at the Coppice as often as you like, on this level or an easier one.',
    afterChoose: 'One chess set stays saved for the Coppice. It plays on the level it was won on and on easier ones. Tap the one to keep.',
    setToday: 'Today\'s survivors',
    setBefore: 'Saved before',
    setCount: 'Pieces {n}, strength {s}, won on {level}',
    walkOn: 'Walk on into {name}',
    walkOnLine: 'Walking on takes today\'s pieces just as they are. Nothing is repaired at the door.',
    // rewards: one or the other
    eitherTitle: 'Strength or something new',
    eitherLine: 'The Coppice pays one or the other, never both. Tap one to choose it.',
    eitherStrength: '{n} strength',
    eitherStrengthLine: 'You choose where it goes, one piece at a time.',
    mapHintSlant: 'Every path steps sideways here, so look two rows ahead.',
    puzzlePassedEither: '{n} of 3 solved. You pass. Take 2 strength or one card.',
    lossSaved: 'Your saved chess set is still waiting, just as it was.',
    timberAny: 'In any area',
    // one-time sheet for someone who cleared the Old Barn before the Coppice was cut
    newAreaTitle: 'The Coppice is cut',
    newAreaLine: 'The sketch past the Old Barn is a real place now, and it can be walked. Win the barn and walk on, or start there with a saved chess set.',
    newAreaSaved: 'The carver went back over your runs. Your best Old Barn win left a chess set, and it is saved for the Coppice.',
    newAreaNoSet: 'No chess set could be found from your earlier runs. Win the Old Barn once more to bring one.',
    // "How runs work"
    coppiceGuideTitle: 'What changes in the Coppice',
    coppiceGuide: [
      'Win the Old Barn and you may walk on with the pieces, strength and habit uses you have left. Nothing is repaired at the door. Or start there later with your saved chess set, as often as you like.',
      'A win pays strength or a card, never both. An easy fight pays 1 strength. A hard fight or a puzzle bench pays 2.',
      'Every path steps sideways: the sides lead to the middle, and the middle leads to a side. One way through always has no hard fight.',
      'Enemy queens wait at three places on the way, and one more in the Sawpit. Timber runs higher: 2 a place, 7 a Sawpit game, 10 more for clearing it, and 1 more for a fight won with no piece of yours taken.'
    ]
  });
  U.timberFor.care = 'Fights with no piece taken: {n}';
  U.timberRows.care = 'A Coppice fight won with no piece of yours taken';

  // ---- the four kinds of stop, as they are in the Coppice ----
  W.kinds2 = {
    easy: {
      gain: '{n} strength, or one card: {cards}',
      cost: 'Captured pieces lose 1 strength. A lost fight ends the run.',
      pros: 'The gentlest enemy on its row. Enough to top up one piece, or to add a bishop, a pawn or a habit.',
      cons: 'Strength or a card, never both. No knight and no rook here, and each capture still costs that piece 1 strength.'
    },
    hard: {
      gain: '{n} strength, or one card: {cards}',
      cost: 'Sharper enemy, more captures. A lost fight ends the run.',
      pros: 'Twice the strength of an easy fight, or a strong card: a knight, a bishop or a rook.',
      cons: 'A bigger, sharper enemy, sometimes with a queen. Expect captures, and a loss ends the run short of the dungeon.'
    },
    puzzle: {
      gain: '{n} strength, or one card: {cards}',
      cost: 'Under two solved: no pay, and a piece you pick loses 1 strength.',
      pros: 'No enemy, so nothing is captured and the run cannot end here. It pays as much strength as a hard fight.',
      cons: 'The card is only a habit or a pawn. Solve fewer than two boards and there is no pay, and one piece loses 1 strength.'
    },
    dungeon: {
      gain: '2 strength or a strong card between games. Win both to clear it.',
      cost: 'The two biggest armies, one with a queen. Lose either game and the run ends.',
      pros: 'The most timber: 7 for each game won and 10 more for winning both. Between the games, 2 strength or a strong card. Hold both rooks and it can be the queen.',
      cons: 'Two full games on home squares, the second against a queen. Lose either and the run ends. A draw is played again.'
    }
  };

  // ---- places of the Coppice, by encounter id ----
  Object.assign(W.places, {
    // easy fights, rows 1 to 5
    hazel: { name: 'The hazel rows', line: '{list} Two bishops, one for each square color. Between them, no square is out of reach.' },
    ride: { name: 'The long ride', line: '{list} A ride is a straight lane through the trees, and a rook has found it.' },
    bodger: { name: 'The bodger\'s hut', line: '{list} They turn chair legs here, and now and then the tables.' },
    deer: { name: 'The deer path', line: '{list} One of each, in no hurry. They have all day, and so do you.' },
    stray: { name: 'The stray queen', line: '{list} A queen out nearly alone. Guard everything and it has nothing to take.' },
    // hard fights, rows 1 to 5
    hurdle: { name: 'The hurdle maker', line: '{list} Woven tight, like a hurdle. Each piece guards the next.' },
    cord: { name: 'The cordwood', line: '{list} A piece standing between a bishop and your king may not step away. That is a pin.' },
    clamp: { name: 'The charcoal clamp', line: '{list} Rooks behind, bishops through the smoke.' },
    green: { name: 'The green queen', line: '{list} Cut this spring from green wood. A queen goes straight and slantwise both.' },
    rim: { name: 'The pit rim', line: '{list} The edge of the Sawpit. Nearly a sawyer\'s army.' }
  });

  // ---- the sawyers of the Sawpit. Walnut pieces, proud and fair. ----
  Object.assign(W.foes, {
    sawyer1: {
      name: 'Tansy Kerf',
      title: 'Pit sawyer',
      before: 'From down here every line is a slant. {list} Mind what stands behind what.',
      win: 'Clean through. Go up and tell Riving the pit sends you.',
      lose: 'Sawdust in the eye, that is all. Come down again when it clears.'
    },
    sawyer2: {
      name: 'Wat Riving',
      title: 'Top sawyer',
      before: 'We cut a queen. Green yet, but a queen. {list} Let us see whose wood is seasoned.',
      win: 'Seasoned enough. The water path is yours.',
      lose: 'Green wood moves as it dries. So will you. Come back and show me.'
    }
  });

  // ---- three new teaching cards. Positions checked with python-chess. ----
  Object.assign(W.ideas, {
    pin: {
      title: 'The pin',
      text: 'A pin: their bishop looks through your knight at your king, so the knight may not move at all. Step the king to f1 and the knight is free again. Pin their pieces the same way.',
      fen: '4k3/8/8/8/1b6/2N5/8/4K3 w - - 0 1',
      marks: [{ sq: 'c3', kind: 'target' }, { sq: 'f1', kind: 'dot' }],
      arrows: [['b4', 'e1'], ['e1', 'f1']]
    },
    skewer: {
      title: 'The skewer',
      text: 'A skewer is a pin turned round. Bishop to c3 checks their king, and their rook stands behind it on the same line. The king must step off, and your bishop takes the rook.',
      fen: '7r/8/8/4k3/8/8/8/1K2B3 w - - 0 1',
      marks: [{ sq: 'e5', kind: 'target' }, { sq: 'h8', kind: 'target' }],
      arrows: [['e1', 'c3'], ['c3', 'h8']]
    },
    queen: {
      title: 'The queen sees far',
      text: 'A queen moves like a rook and a bishop in one. This one attacks your rook on a slant and your knight along the row, and nothing guards them. Rook to h2 steps clear and guards the knight.',
      fen: '4k3/8/8/3q3N/8/8/R7/2K5 w - - 0 1',
      marks: [{ sq: 'a2', kind: 'target' }, { sq: 'h5', kind: 'target' }, { sq: 'h2', kind: 'dot' }],
      arrows: [['d5', 'a2'], ['d5', 'h5'], ['a2', 'h2']]
    }
  });
  // a card shows once, the first time its idea comes up
  Object.assign(W.ideaOf, {
    hazel: 'bishop', ride: 'rook2', bodger: 'trade', deer: 'army', stray: 'queen',
    hurdle: 'guard', cord: 'pin', clamp: 'skewer', green: 'queen', rim: 'fork',
    sawyer1: 'pin', sawyer2: 'queen'
  });

  // ---- Marks, the workshop, chess words ----
  Object.assign(W.marks, {
    pin: { name: 'The Pin', line: 'In fights you win, 3 times: take a piece that is pinned to its king.' },
    queen: { name: 'Queen Down', line: 'Take a queen in a fight you win.' },
    pit: { name: 'The Saw Handle', line: 'Win a game in the Sawpit.' },
    through: { name: 'The Through Road', line: 'Clear the Old Barn and the Sawpit in one run.' }
  });
  W.items.brass2 = { name: 'Brass for the back row', line: 'Every piece you start with, except the pawns, is at strength 3. It takes three captures to remove one.' };
  W.newGlossary.push(
    ['pin', 'A piece on a line between an enemy bishop, rook or queen and its own king. It may not step off that line.'],
    ['skewer', 'A pin turned round: the bigger piece stands in front. When it steps away, the one behind is taken.']
  );
})(globalThis.WP_WORDS);

// ---- Round 7: five levels in every area, and a medal for each one beaten. ----
WP_WORDS.levels = {
  1: { name: 'Very easy', medal: 'Acorn', line: 'Opponents miss a lot. For a rating near 500.' },
  2: { name: 'Easy', medal: 'Copper Penny', line: 'They take what you leave loose. For 600 to 900.' },
  3: { name: 'Medium', medal: 'Brass Shield', line: 'They see forks and loose pieces. For 1,000 to 1,200.' },
  4: { name: 'Hard', medal: 'Silver Star', line: 'They plan ahead and seldom slip. For 1,300 to 1,700.' },
  5: { name: 'Very hard', medal: 'Gold Crown', line: 'They give nothing away. For 1,800 to 2,000.' },
};
Object.assign(WP_WORDS.ui, {
  chooseLevel: 'Choose a level',
  levelLine: 'Your pieces and timber are the same on every level. Only the opponents change.',
  levelLocked: 'Beat {place} on {level} to open this.',
  levelLockedSet: 'Win {barn} on {own} and bring that chess set.',
  levelLockedBoth: 'Beat {place} on {level}, and bring a chess set won on {own}.',
  levelLineSet: 'This chess set was won on {level}, so it plays on {level} and on easier levels.',
  levelLineLow: 'This chess set was won on {level}, so it plays only there. Win the Old Barn on a harder level to go higher.',
  levelStart: 'Start here',
  medalWon: '{place} is yours on {level}. You have won the {medal}!',
  medalAgain: 'Won again on {level}. The medal was already yours.',
  levelOpened: '{level} is now open for {area}.',
  medalsHave: '{n} of 5 medals',
  newLevelsTitle: 'Five levels now',
  newLevelsLine: 'What you have played so far was Medium, and an area you already won has its Medium medal.',
  levelGuide: 'Every area has five levels, and three are open from the start. Beat an area on Medium to open Hard there, and on Hard to open Very hard there. Each level you beat gives a medal for that area. A saved chess set plays on the level it was won on and on easier ones.',
  easierHint: 'There is an easier level if you would like one. Plenty of good players start there.',
  medalsLabel: 'Medals',
  levelIn: '{name}, {level}',
  medalGot: '{medal}, won',
});
