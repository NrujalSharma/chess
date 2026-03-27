import { useEffect, useRef } from 'react'
import { useGameStore } from '../store/useGameStore'

export function MoveHistory() {
  const { moveHistory } = useGameStore()
  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [moveHistory])

  // Group moves into pairs (Turn Number: White Move, Black Move)
  const rows = []
  for (let i = 0; i < moveHistory.length; i += 2) {
    rows.push({
      turn: Math.floor(i / 2) + 1,
      white: moveHistory[i].san,
      black: moveHistory[i + 1]?.san || ''
    })
  }

  return (
    <div className="w-full h-full max-h-[400px] flex flex-col bg-slate-800 rounded-lg shadow-lg overflow-hidden border border-slate-700">
      <div className="bg-slate-900 py-2 px-4 font-semibold text-slate-200 border-b border-slate-700">
        Move List
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-2 scroll-smooth">
        {rows.length === 0 ? (
          <div className="text-slate-500 text-center italic mt-4 text-sm">No moves yet</div>
        ) : (
          <table className="w-full text-sm text-left text-slate-300">
            <tbody>
              {rows.map((row) => (
                <tr key={row.turn} className="even:bg-slate-800/50 hover:bg-slate-700 transition-colors">
                  <td className="py-2 px-3 text-slate-500 w-12">{row.turn}.</td>
                  <td className="py-2 px-3 font-mono font-medium">{row.white}</td>
                  <td className="py-2 px-3 font-mono font-medium">{row.black}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
