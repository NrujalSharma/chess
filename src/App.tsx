import { useState, useEffect } from 'react'
import { ChessBoard } from './components/ChessBoard'
import { EvalBar } from './components/EvalBar'
import { GameControls } from './components/GameControls'
import { MoveHistory } from './components/MoveHistory'
import { EngineController } from './components/EngineController'
import { HistoryView } from './components/HistoryView'
import { useGameStore } from './store/useGameStore'
import { saveGame } from './lib/db'
import { Settings, History as HistoryIcon, Play } from 'lucide-react'

function App() {
  const [flipBoard, setFlipBoard] = useState(false)
  const [view, setView] = useState<'play' | 'history'>('play')
  const { isGameOver, isCheckmate, isDraw, turn, pgn, fen, difficulty, timeControl, reset } = useGameStore()
  const [saved, setSaved] = useState(false)

  // Save game when finished
  useEffect(() => {
    if (isGameOver && !saved && pgn.trim() !== '') {
      let result = '*'
      if (isCheckmate) {
        result = turn === 'w' ? '0-1' : '1-0'
      } else if (isDraw) {
        result = '1/2-1/2'
      }
      
      saveGame({
        pgn,
        fen,
        result,
        difficulty,
        timeControl
      }).catch(console.error)
      setSaved(true)
    }
  }, [isGameOver, saved, isCheckmate, isDraw, turn, pgn, fen, difficulty, timeControl])

  // Reset save state when new game starts
  useEffect(() => {
    if (!isGameOver) {
      setSaved(false)
    }
  }, [isGameOver])

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans flex flex-col pt-8 items-center gap-8 pb-12">
      {view === 'play' && <EngineController engineColor="b" />}
      
      {/* Header */}
      <header className="w-full max-w-5xl px-4 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-accent to-blue-400">
            Grandmaster Offline
          </h1>
          <p className="text-slate-400 text-sm mt-1">100% Local AI Chess Engine</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => {
              if (view === 'history') {
                reset(); // Reset from replay to play
              }
              setView(view === 'play' ? 'history' : 'play')
            }}
            className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 transition-colors shadow-sm flex items-center justify-center text-slate-300"
            title={view === 'play' ? "View History" : "Play Game"}
          >
            {view === 'play' ? <HistoryIcon size={20} /> : <Play size={20} />}
          </button>
          <button className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 transition-colors shadow-sm text-slate-300">
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-5xl px-4 flex flex-col gap-8 items-start justify-center">
        {view === 'play' ? (
          <div className="w-full flex flex-col lg:flex-row gap-8 justify-center">
            {/* Left Side: EvalBar + Board */}
            <div className="flex flex-row items-stretch gap-4 shadow-2xl rounded-sm p-4 bg-slate-800/80 border border-slate-700 backdrop-blur-md">
              <EvalBar flip={flipBoard} />
              <div className="flex flex-col gap-4 relative">
                 <ChessBoard flip={flipBoard} />
                 
                 {/* Game Over Overlay */}
                 {isGameOver && (
                   <div className="absolute inset-0 z-50 bg-black/60 flex flex-col items-center justify-center rounded-sm backdrop-blur-sm">
                     <h2 className="text-4xl font-bold text-white mb-2 drop-shadow-md">
                       {isCheckmate ? `Checkmate! ${turn === 'w' ? 'Black' : 'White'} Wins` : isDraw ? "Draw!" : "Game Over"}
                     </h2>
                     <p className="text-slate-300 mb-4 text-sm mt-2 font-medium">Game saved to device history</p>
                     <button onClick={reset} className="mt-2 px-6 py-2 bg-accent hover:bg-purple-500 rounded-md font-bold text-white shadow-lg transition-colors">
                       Play Again
                     </button>
                   </div>
                 )}
              </div>
            </div>

            {/* Right Side: Controls & Info */}
            <div className="w-full lg:max-w-sm flex flex-col gap-6">
              <GameControls onFlip={() => setFlipBoard(!flipBoard)} />
              <MoveHistory />
              
              {/* Difficulty Info Card */}
              <div className="bg-slate-800 p-4 rounded-lg shadow-lg border border-slate-700">
                 <h3 className="font-semibold text-accent mb-2">Engine Settings</h3>
                 <ul className="text-sm text-slate-400 space-y-2 mb-4">
                   <li className="flex justify-between"><span>Status:</span> <span className="text-emerald-400 font-mono">Offline Ready</span></li>
                   <li className="flex justify-between"><span>Skill Level:</span> <span>{difficulty} (1-20)</span></li>
                 </ul>
                 <p className="text-xs text-slate-500 leading-relaxed">
                   Stockfish WASM runs fully offline in your browser. Moves are analyzed directly on your device without hitting any server.
                 </p>
              </div>
            </div>
          </div>
        ) : (
          <HistoryView onClose={() => setView('play')} />
        )}
      </main>
    </div>
  )
}

export default App
