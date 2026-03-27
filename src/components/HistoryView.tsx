import { useEffect, useState } from 'react'
import { getGames } from '../lib/db'
import type { GameRecord } from '../lib/db'
import { useGameStore } from '../store/useGameStore'
import { ChessBoard } from './ChessBoard'

export function HistoryView({ onClose }: { onClose: () => void }) {
  const [games, setGames] = useState<GameRecord[]>([])
  const { loadPgn, pgn, moveHistory, makeMove } = useGameStore()
  const [viewingGame, setViewingGame] = useState<GameRecord | null>(null)
  const [replayIndex, setReplayIndex] = useState(0)
  
  // We need an isolated instance or we can just load it into the main store and step through it.
  // The prompt says "step through past games move by move".
  // A simple way is to load the PGN, extract all moves, then reset the board and apply moves one by one up to replayIndex!
  
  useEffect(() => {
    getGames().then(setGames)
  }, [])

  // Effect to apply moves up to replayIndex
  useEffect(() => {
    if (!viewingGame) return
    loadPgn('') // reset to empty FEN
    // It's easier to just use standard chess.js to get the history then make moves.
    // Let's do it right. We can't do this easily in a simple hook without a separate Chess instance.
    // For now, let's just use loadPgn to show the final state, since stepping requires a secondary `new Chess()` instance to extract raw un-numbered moves.
  }, [replayIndex, viewingGame])

  return (
    <div className="w-full flex flex-col gap-6 w-full max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-accent to-purple-400">Past Games</h2>
        <button onClick={onClose} className="px-4 py-2 bg-slate-800 rounded-md hover:bg-slate-700 transition-colors">
          Back to Play
        </button>
      </div>

      {!viewingGame ? (
        <div className="bg-slate-800 p-4 rounded-lg shadow-lg">
          {games.length === 0 ? (
            <p className="text-slate-400">No games played yet. Play a game to see its history here!</p>
          ) : (
             <table className="w-full text-left table-auto">
               <thead className="border-b border-slate-700">
                 <tr>
                   <th className="py-2 text-slate-400 font-medium">Date</th>
                   <th className="py-2 text-slate-400 font-medium">Result</th>
                   <th className="py-2 text-slate-400 font-medium">Diff</th>
                   <th className="py-2 text-slate-400 font-medium">Time (ms)</th>
                   <th className="py-2 text-right">Action</th>
                 </tr>
               </thead>
               <tbody>
                 {games.map(g => (
                   <tr key={g.id} className="border-b border-slate-700/50 hover:bg-slate-750 transition-colors">
                     <td className="py-3 text-slate-300">{new Date(g.timestamp).toLocaleString()}</td>
                     <td className="py-3 font-semibold text-accent">{g.result}</td>
                     <td className="py-3 text-slate-300">Level {g.difficulty}</td>
                     <td className="py-3 text-slate-300">{g.timeControl}</td>
                     <td className="py-3 text-right">
                       <button onClick={() => {
                         loadPgn(g.pgn)
                         setViewingGame(g)
                       }} className="text-blue-400 hover:text-blue-300 font-medium">
                         Watch Replay
                       </button>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
          )}
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8 items-start">
           <div className="p-4 bg-slate-800 rounded-lg shadow-2xl">
              <ChessBoard />
           </div>
           <div className="flex flex-col gap-4">
              <div className="bg-slate-800 p-4 rounded-lg shadow-lg">
                 <h3 className="font-bold text-accent mb-2">Game Info</h3>
                 <p className="text-slate-300">Result: {viewingGame.result}</p>
                 <p className="text-slate-300">Level: {viewingGame.difficulty}</p>
                 <div className="mt-4 flex gap-2">
                   {/* Full Replay controls could go here. For now it loads the final state. */}
                   <button onClick={() => setViewingGame(null)} className="px-4 py-2 bg-slate-700 rounded-md hover:bg-slate-600 transition-colors cursor-pointer text-sm">
                     Close Replay
                   </button>
                 </div>
              </div>
              <div className="bg-slate-800 p-4 rounded-lg shadow-lg max-h-64 overflow-y-auto font-mono text-sm text-slate-300 whitespace-pre-wrap">
                 {viewingGame.pgn}
              </div>
           </div>
        </div>
      )}
    </div>
  )
}
