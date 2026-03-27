import { create } from 'zustand'
import { Chess, Move } from 'chess.js'

export type TimeControl = 'bullet' | 'blitz' | 'rapid' | 'classical' | 'unlimited'

interface GameState {
  // Chess logic
  game: Chess
  fen: string
  pgn: string
  turn: 'w' | 'b'
  isGameOver: boolean
  isDraw: boolean
  isCheckmate: boolean
  moveHistory: Move[]
  
  // Settings
  difficulty: number // 1-20
  timeControl: TimeControl
  whiteTimeMs: number
  blackTimeMs: number
  hasStarted: boolean
  
  // Engine
  evaluation: number | null // in centipawns or mate score
  isEngineThinking: boolean
}

interface GameActions {
  // Moves
  makeMove: (move: string | { from: string; to: string; promotion?: string }) => boolean
  undo: () => void
  reset: () => void
  
  // Settings
  setDifficulty: (level: number) => void
  setTimeControl: (control: TimeControl, timeMs: number) => void
  
  // Clocks
  decrementTime: (color: 'w' | 'b', deltaMs: number) => void
  
  // Engine
  setEvaluation: (evalScore: number | null) => void
  setIsEngineThinking: (thinking: boolean) => void
  
  // Loading from history
  loadPgn: (pgn: string) => void
}

const initialGame = new Chess()

const getInitialTime = (control: TimeControl) => {
  switch (control) {
    case 'bullet': return 1 * 60 * 1000
    case 'blitz': return 3 * 60 * 1000
    case 'rapid': return 10 * 60 * 1000
    case 'classical': return 30 * 60 * 1000
    default: return 10 * 60 * 1000 // fallback
  }
}

export const useGameStore = create<GameState & GameActions>((set, get) => ({
  game: initialGame,
  fen: initialGame.fen(),
  pgn: initialGame.pgn(),
  turn: 'w',
  isGameOver: false,
  isDraw: false,
  isCheckmate: false,
  moveHistory: [],
  
  difficulty: 5,
  timeControl: 'blitz',
  whiteTimeMs: getInitialTime('blitz'),
  blackTimeMs: getInitialTime('blitz'),
  hasStarted: false,
  
  evaluation: null,
  isEngineThinking: false,

  makeMove: (move) => {
    const { game } = get()
    try {
      // make move creates a new internal state in chess.js
      const result = game.move(move)
      if (result) {
        set({
          fen: game.fen(),
          pgn: game.pgn(),
          turn: game.turn(),
          isGameOver: game.isGameOver(),
          isDraw: game.isDraw(),
          isCheckmate: game.isCheckmate(),
          moveHistory: game.history({ verbose: true }),
          hasStarted: true
        })
        return true
      }
    } catch (e) {
      return false
    }
    return false
  },

  undo: () => {
    const { game } = get()
    game.undo()
    set({
      fen: game.fen(),
      pgn: game.pgn(),
      turn: game.turn(),
      isGameOver: game.isGameOver(),
      isDraw: game.isDraw(),
      isCheckmate: game.isCheckmate(),
      moveHistory: game.history({ verbose: true }),
    })
  },

  reset: () => {
    const newGame = new Chess()
    const tc = get().timeControl
    set({
      game: newGame,
      fen: newGame.fen(),
      pgn: newGame.pgn(),
      turn: 'w',
      isGameOver: false,
      isDraw: false,
      isCheckmate: false,
      moveHistory: [],
      hasStarted: false,
      whiteTimeMs: getInitialTime(tc),
      blackTimeMs: getInitialTime(tc),
      evaluation: 0
    })
  },

  setDifficulty: (level) => set({ difficulty: level }),
  
  setTimeControl: (control, _timeMs) => {
    // We can use the passed timeMs, or our defaults. To be safe, let's use the preset map
    // but allow overriding if needed. We'll simplify and just use defaults for now.
    const startingTime = getInitialTime(control)
    set({
      timeControl: control,
      whiteTimeMs: startingTime,
      blackTimeMs: startingTime,
      hasStarted: false
    })
  },

  decrementTime: (color, deltaMs) => {
    if (get().timeControl === 'unlimited') return
    set((state) => {
      if (color === 'w') {
        const newTime = Math.max(0, state.whiteTimeMs - deltaMs)
        return { whiteTimeMs: newTime, isGameOver: newTime === 0 ? true : state.isGameOver }
      } else {
        const newTime = Math.max(0, state.blackTimeMs - deltaMs)
        return { blackTimeMs: newTime, isGameOver: newTime === 0 ? true : state.isGameOver }
      }
    })
  },

  setEvaluation: (evalScore) => set({ evaluation: evalScore }),
  setIsEngineThinking: (thinking) => set({ isEngineThinking: thinking }),
  
  loadPgn: (pgn) => {
    const newGame = new Chess()
    try {
      newGame.loadPgn(pgn)
      set({
        game: newGame,
        fen: newGame.fen(),
        pgn: newGame.pgn(),
        turn: newGame.turn(),
        isGameOver: newGame.isGameOver(),
        isDraw: newGame.isDraw(),
        isCheckmate: newGame.isCheckmate(),
        moveHistory: newGame.history({ verbose: true }),
      })
    } catch(e) {
      console.error("Failed to load PGN", e)
    }
  }
}))
