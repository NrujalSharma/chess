import { useState, useMemo } from 'react'
import { Piece } from './Piece'
import { Square } from './Square'
import { useGameStore } from '../../store/useGameStore'
import { Move } from 'chess.js'
import type { Square as ChessSquare } from 'chess.js'

export function ChessBoard({ flip = false }: { flip?: boolean }) {
  const { game, fen, makeMove, moveHistory } = useGameStore()
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null)
  
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1']
  
  const displayFiles = flip ? [...files].reverse() : files
  const displayRanks = flip ? [...ranks].reverse() : ranks

  const legalMoves = useMemo<Move[]>(() => {
    if (!selectedSquare) return []
    try {
      return game.moves({ square: selectedSquare as ChessSquare, verbose: true }) as Move[]
    } catch {
      return []
    }
  }, [selectedSquare, fen, game])

  const validTargets = legalMoves.map(m => m.to)
  const lastMove = moveHistory.length > 0 ? moveHistory[moveHistory.length - 1] : null

  const handleMove = (from: string, to: string) => {
    const fromPiece = game.get(from as ChessSquare)
    let promotion: string | undefined
    if (fromPiece?.type === 'p' && (to[1] === '8' || to[1] === '1')) {
      promotion = 'q'
    }
    const success = makeMove({ from, to, promotion })
    if (success) {
      setSelectedSquare(null)
    }
  }

  const handleSquareClick = (square: string) => {
    const piece = game.get(square as ChessSquare)
    if (selectedSquare === square) {
      setSelectedSquare(null)
      return
    }

    if (selectedSquare && validTargets.includes(square)) {
      handleMove(selectedSquare, square)
      return
    }

    if (piece) {
      setSelectedSquare(square)
    } else {
      setSelectedSquare(null)
    }
  }

  return (
    <div className="w-full max-w-[600px] aspect-square select-none shadow-2xl rounded-sm overflow-hidden border-2 border-slate-700/50">
      <div className="w-full h-full grid grid-cols-8 grid-rows-8">
        {displayRanks.map((r, rankIndex) => 
          displayFiles.map((f, fileIndex) => {
            const squareId = `${f}${r}`
            const piece = game.get(squareId as ChessSquare)
            const isDark = (rankIndex + fileIndex) % 2 === 1
            const isSelected = selectedSquare === squareId
            const isLegalMove = validTargets.includes(squareId)
            const isLastMove = lastMove?.from === squareId || lastMove?.to === squareId

            return (
              <Square
                key={squareId}
                squareId={squareId}
                isDark={isDark}
                isSelected={isSelected}
                isLegalMove={isLegalMove}
                isLastMove={isLastMove}
                onDropPiece={handleMove}
                onClickSquare={handleSquareClick}
              >
                {piece ? (
                  <Piece 
                    id={`${piece.color}_${piece.type}`} 
                    square={squareId} 
                  />
                ) : null}
              </Square>
            )
          })
        )}
      </div>
    </div>
  )
}
