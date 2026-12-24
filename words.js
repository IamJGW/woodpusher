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
    enPassantYou: 'En passant: their pawn ran two squares past yours, and yours took it in passing.',
    enPassantEnemy: 'En passant: your pawn ran two squares past theirs, and theirs took it in passing.',
    promotedYou: 'Promotion: a pawn that reaches the far row becomes a stronger piece.',
    promotedEnemy: 'Their pawn reached the last row and was promoted to a stronger piece.',
    takeBack: 'Take back',
    takeBackUsed: 'Move taken back. That was your one for this fight.',
    takeBackNone: 'No take back left in this fight.',
    dangerTint: 'Danger tint',
    dangerTintLine: 'Shaded squares are attacked by the enemy.',
    looseMark: 'Loose piece mark',
    looseMarkLine: 'A dot marks each piece of yours that nothing guards.',
    takeBackLine: 'Undo one move per fight.',
    addPiece: { P: 'Add a pawn', N: 'Add a knight', B: 'Add a bishop', R: 'Add a rook' },
    addPieceLine: {
      P: 'Steps one square ahead, or two from its home row. Takes one square diagonally ahead.',
      N: 'Jumps in an L: two squares one way, then one to the side. Only it can leap over pieces.',
      B: 'Slides diagonally as far as the way is clear. It never leaves its square color.',
      R: 'Slides straight along rows and columns as far as the way is clear.'
    },
    winMate: 'Checkmate. Their king is attacked with no way out, and the fight is yours.',
    winRout: 'A rout. Only their king is left standing, and that wins the fight.',
    drawStalemate: 'Stalemate: the side to move is not in check but has no legal move. A draw.',
    drawRepetition: 'The same position has come up three times. That makes it a draw.',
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
    { id: 'slide',
      fen: '6k1/8/8/8/8/8/8/R5K1 w - - 0 1',
      text: 'This is your rook. It slides in a straight line, as far as you like. Tap it, then tap a6.',
      done: 'That is a rook move. Up, down or sideways, never diagonally.',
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
      done: 'A rout. Mate the king or strip it bare, either wins. Next comes a real fight, where they move too.',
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
    danger: { name: 'Danger tint', line: 'Shades every square the enemy attacks, so you can see where not to land.' },
    loose: { name: 'Loose piece mark', line: 'Puts a dot on each piece of yours that nothing guards.' },
    takeback: { name: 'Take back', line: 'Once per fight, undo your last move.' }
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
  prologueN: 'First cuts, {i} of {n}',
  prologueAgain: 'Do the first cuts again',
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
  K: 'A king steps one square any way, but never onto an attacked square.',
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
  capturedFirst: 'Captured. It loses 1 strength, unless your next move takes a piece worth as much.',
  capturedGone: 'Captured at strength 1. Take a piece worth as much next move, or it is gone.',
  fairTrade: 'Fair trade. You got full value for your {piece}, so it keeps its strength.',
  keptWhole: 'You gave mate right after losing your {piece}, so it keeps its strength.',
  weaker: 'Your {piece} comes back next fight one weaker, at strength {left}.',
  gone: 'Your {piece} was captured at strength 1. It is out of this run.',
  promotedBack: 'Your promoted pawn is a pawn again. The long walk earned it strength {left}.',
  promotedFull: 'Your promoted pawn is a pawn again. It was already at full strength.',

  // after a stop, step 1: one strength
  growTitle: 'First, strengthen a piece',
  growLine: 'Each strength is one capture a piece can survive. Tap the piece that gets a brass band.',
  growButton: 'Strengthen it',
  growTo: 'Your {piece} would go to strength {left}.',
  growFull: 'That one is at full strength. Tap another.',
  grew: 'Your {piece} is at strength {left} now.',
  // step 2: one card
  rewardTitle: 'Now pick one',
  rewardPick: 'One of these comes with you for the rest of the run. A new piece starts at strength 1.',
  toReward: 'Collect your reward',

  // puzzle stop
  puzzleIntro: 'Three small boards, two tries each. Every board has one best move. Solve two to pass.',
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
  firstFight: 'Out to the map',
  startLearner: 'Learner\'s set',
  startLearnerLine: 'For learning chess. A king, a rook, two pawns and one take back per fight. The enemies are gentler.',
  startPlayer: 'Player\'s set',
  startPlayerLine: 'For people who already play. Only a king and a rook, and the enemies are sharper.',
  startPlayerOpen: 'The player\'s set is open: only a king and a rook, against sharper enemies.',
  chooseStart: 'Which set?',
  testIntro: 'Five boards, one try each. Solve four and you may start with the player\'s set.',
  testPass: '{n} of 5. You already play, so the player\'s set is yours: only a king and a rook.',
  testFail: '{n} of 5. That means the learner\'s set first. Reach a dungeon and the player\'s set opens.',

  // the map
  mapTitle: 'The map',
  mapHint: 'Where next? Tap a place to look first.',
  mapHintFirst: 'Easy paths reach the dungeon. Hard paths win it.',
  mapHintKeep: 'Every path ends at the dungeon. Tap it to look in.',
  easyName: 'Easy fight',
  hardName: 'Hard fight',
  puzzleName: 'Puzzle bench',
  dungeonName: 'Dungeon',
  payEasy: 'Pays 1 strength and a card: {minor}, pawn or habit.',
  payHard: 'Pays 2 strength and a strong card: knight, bishop or rook.',
  payPuzzle: 'Pays 2 strength and a habit or pawn. Fall short: a piece loses 1.',
  payDungeon: 'Pays 2 strength and a strong card between games. Win both: a new area.',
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
  drawBoss: 'A keeper does not let a draw pass. Set up and play this game again.',
  growCount: 'Strength {i} of {n}',
  puzzlePassed: '{n} of 3 solved. You pass. Two strength and one card are waiting.',

  // the world page
  world: 'The world',
  worldLine: 'Clear an area\'s dungeon and the next area opens.',
  areaN: 'Area {n}',
  areaHere: 'Walk this area',
  areaCleared: 'Cleared',
  areaSketch: 'Sketch',
  areaOpen: 'A new area is open on the world page: {name}.',

  // ends
  clearedTitle: 'Dungeon cleared',
  clearedLine: 'Every keeper beaten, by a set that walked in as almost nothing. Few runs get this far.',
  best: 'Furthest: {place}',
  lossStop: 'This run ends at {place}.',
  lossBoss: 'You reached the dungeon. That is the whole map walked.',
  lossFirst: 'Runs are meant to end. The next one gets a new map.',

  // one-time sheet for someone who played an earlier version
  rulesChangedTitle: 'Runs now have a map',
  rulesChanged: 'Each run now walks a map. You pick your own way up five rows of fights and puzzle benches to a dungeon, where full games wait. Your unfinished run was closed, so a fresh one is waiting. The player\'s set stays open.',

  rulesTitle: 'The rules',
  rules: [
    'You win a fight by checkmate, or by a rout: taking every enemy piece except the king.',
    'You lose a fight if you are checkmated or only your king is left. That ends the run, and runs are meant to end. The next run draws a new map.',
    'A run walks up the map, one place per row, five rows. Where the path forks you choose: an easy fight, a hard fight or a puzzle bench.',
    'An easy fight pays 1 strength and a card. A hard fight pays 2 strength and a strong card. A puzzle bench pays 2 strength and a habit or a pawn.',
    'Every piece starts at strength 1 and can grow to 3. A capture costs 1. At strength 1 the piece is gone for the run. Otherwise it sits out the fight and returns weaker.',
    'A fair trade costs nothing: take a piece worth as much or more on your move just before or after, or give mate within three moves.',
    'Every path ends at the dungeon: full games on home squares, each stronger than the last. Between games you get 2 strength and a strong card. Win them all and the next area opens.',
    'Stalemate, the same position three times, or running out of moves is a draw. You walk on with no reward, but a dungeon game is played again.',
    'A puzzle bench has three boards and two tries each. Solve two to pass. Fall short and a piece you choose loses 1 strength.',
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
  pair2: { name: 'The cider press', line: '{list} A small army that works together. Trade when the trade is fair.' },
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
    line: 'Behind the workshop: hen runs, an orchard, a mill, and the tithe barn on the hill.',
    intro: 'Four pieces are not a set. The wood for the rest is stacked in the tithe barn, and the walnut set keeps the door.',
    dungeon: 'The Tithe Barn',
    dungeonAt: 'the Tithe Barn',
    cleared: 'The barn is yours, and so is the seasoned lime stacked inside. At the back, a small door opens on the trees.'
  },
  2: {
    name: 'The Coppice',
    line: 'Past the barn the lane runs into the trees. Something in there carves pieces of its own.',
    intro: 'The trees stand close and the paths run slantwise. Bishops like it here.',
    dungeon: 'The Sawpit',
    dungeonAt: 'the Sawpit',
    cleared: 'The saw is still and the pit is quiet. Downhill, you can hear water turning a wheel.',
    soon: 'Only sketched so far. The carver is still cutting it, so it cannot be walked yet.'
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
    text: 'Your knight can take their bishop, and their pawn takes back. Knight and bishop are worth the same, so that is a fair trade: your knight leaves the fight but keeps its strength.',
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
