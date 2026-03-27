import { useGameStore } from '../store/useGameStore'
import { clsx } from 'clsx'

export function EvalBar({ flip = false }: { flip?: boolean }) {
  const { evaluation, isEngineThinking } = useGameStore()
  
  // evaluation is in centipawns (positive is white advantage)
  // or mate score e.g., 10000 for mate in 1.
  
  // Calculate percentage for the bar (cap at +/- 1000 centipawns)
  const score = evaluation ?? 0
  
  // Math: 0 is 50%. +1000 is 100% white. -1000 is 0% white (100% black).
  let whitePercent = 50
  if (score > 1000) whitePercent = 100
  else if (score < -1000) whitePercent = 0
  else {
    // Non-linear or linear scale: +1 pawns roughly 55-60%.
    // Easy linear approach for +/- 10 pawns
    whitePercent = 50 + (score / 1000) * 50
  }

  // If flipped, invert visual
  const fillHeight = flip ? 100 - whitePercent : whitePercent
  
  const displayScore = score > 9000 
    ? `M${10000 - score}` // pseudo mate logic
    : score < -9000
    ? `-M${10000 + score}`
    : (score > 0 ? '+' : '') + (score / 100).toFixed(1)

  return (
    <div className="w-8 h-full bg-[#2b2b2b] rounded-sm overflow-hidden flex flex-col items-center justify-between border-2 border-slate-700/50 shadow-md relative">
      <div 
        className={clsx(
          "absolute inset-x-0 bottom-0 bg-white transition-all duration-700 ease-out",
          flip ? "top-0 bottom-auto" : "bottom-0 top-auto"
        )}
        style={{ height: `${fillHeight}%` }}
      />
      
      {/* Black Text (on top by default, or bottom if flip) */}
      <div className={clsx("z-10 text-[10px] font-bold py-1", flip ? "text-slate-800" : "text-slate-200")}>
         {(!flip && score <= 0) || (flip && score > 0) ? displayScore : ''}
      </div>

      {/* White Text */}
      <div className={clsx("z-10 text-[10px] font-bold py-1", flip ? "text-slate-200" : "text-slate-800")}>
         {(!flip && score > 0) || (flip && score <= 0) ? displayScore : ''}
      </div>
      
      {isEngineThinking && (
        <div className="absolute inset-0 flex items-center justify-center opacity-40">
           <div className="w-4 h-4 rounded-full border-t-2 border-b-2 border-slate-400 animate-spin" />
        </div>
      )}
    </div>
  )
}
