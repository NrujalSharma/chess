import { useGameStore } from '../store/useGameStore'
import { Undo2, RotateCcw, MonitorPlay, FlipVertical } from 'lucide-react'

interface GameControlsProps {
  onFlip: () => void
}

export function GameControls({ onFlip }: GameControlsProps) {
  const { undo, reset, moveHistory, isGameOver } = useGameStore()

  return (
    <div className="flex items-center gap-3 bg-slate-800 p-3 rounded-lg shadow-lg">
      <button 
        onClick={undo} 
        disabled={moveHistory.length === 0}
        className="p-2 rounded-md hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-slate-200 transition-colors"
        title="Undo Move"
      >
        <Undo2 size={20} />
      </button>

      <button 
        onClick={reset} 
        className="p-2 rounded-md hover:bg-slate-700 text-slate-200 transition-colors"
        title="Reset Game"
      >
        <RotateCcw size={20} />
      </button>

      <button 
        onClick={onFlip} 
        className="p-2 rounded-md hover:bg-slate-700 text-slate-200 transition-colors"
        title="Flip Board"
      >
        <FlipVertical size={20} />
      </button>

      {/* Placeholder for engine toggle or analysis mode */}
      <button 
        className="p-2 rounded-md hover:bg-slate-700 text-slate-200 transition-colors opacity-50 cursor-not-allowed"
        title="Engine Analysis (coming soon)"
      >
        <MonitorPlay size={20} />
      </button>

      {isGameOver && (
        <span className="ml-4 font-bold text-accent">Game Over</span>
      )}
    </div>
  )
}
