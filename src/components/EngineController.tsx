import { useEffect, useRef } from 'react'
import { useGameStore } from '../store/useGameStore'
import { StockfishEngine } from '../lib/engine'

export function EngineController({ engineColor = 'b' }: { engineColor?: 'w' | 'b' }) {
  const { fen, turn, isGameOver, makeMove, setEvaluation, setIsEngineThinking, difficulty } = useGameStore()
  const engineRef = useRef<StockfishEngine | null>(null)

  useEffect(() => {
    engineRef.current = new StockfishEngine()
    engineRef.current.onEvalChange = setEvaluation
    engineRef.current.onBestMove = (move) => {
      const from = move.slice(0, 2)
      const to = move.slice(2, 4)
      const promotion = move.length > 4 ? move[4] : undefined
      setIsEngineThinking(false)
      makeMove({ from, to, promotion })
    }

    return () => {
      engineRef.current?.quit()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (isGameOver) {
       engineRef.current?.stop()
       return
    }

    if (turn === engineColor) {
      setIsEngineThinking(true)
      engineRef.current?.findBestMove(fen, turn, difficulty)
    } else {
      engineRef.current?.evaluatePosition(fen, turn, 12)
    }
  }, [fen, turn, isGameOver, difficulty, engineColor])

  return null
}
