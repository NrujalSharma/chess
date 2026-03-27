import { useDrop } from 'react-dnd'
import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import React from 'react'

interface SquareProps {
  squareId: string
  isDark: boolean
  isSelected: boolean
  isLegalMove: boolean
  isLastMove: boolean
  children?: ReactNode
  onDropPiece: (fromSquare: string, toSquare: string) => void
  onClickSquare: (square: string) => void
}

export function Square({
  squareId,
  isDark,
  isSelected,
  isLegalMove,
  isLastMove,
  children,
  onDropPiece,
  onClickSquare
}: SquareProps) {
  const [{ isOver, canDrop }, dropRef] = useDrop(() => ({
    accept: 'piece',
    drop: (item: { id: string; square: string }) => {
      onDropPiece(item.square, squareId)
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
      canDrop: !!monitor.canDrop(),
    }),
  }), [squareId, onDropPiece])

  const bgClass = isDark ? "bg-[var(--board-dark)] text-[#f0d9b5]" : "bg-[var(--board-light)] text-[#b58863]"
  const highlightClass = isSelected ? "bg-[#fff576]/60" : isLastMove ? "bg-[#fff576]/40" : ""

  return (
    <div
      ref={dropRef as unknown as React.Ref<HTMLDivElement>}
      onMouseDown={() => onClickSquare(squareId)}
      className={clsx(
        "relative w-full h-full flex items-center justify-center transition-colors",
        bgClass,
        highlightClass
      )}
    >
      {isLegalMove && !children && (
        <div className="absolute w-[30%] h-[30%] rounded-full bg-black/20" />
      )}
      {isLegalMove && children && (
        <div className="absolute w-full h-full border-[6px] border-black/20 rounded-full" />
      )}
      
      {/* Coordinates (optional: can add only on edges) */}
      <div className="absolute z-10 w-full h-full p-1 opacity-90 pointer-events-none">
        {squareId.endsWith('8') && squareId.startsWith('a') && (
          <span className="absolute top-1 left-1 text-xs font-semibold">{8}</span>
        )}
      </div>

      <div className="relative z-20 w-full h-full">
        {children}
      </div>

      {isOver && canDrop && (
        <div className="absolute inset-0 border-4 border-white/50 z-30" />
      )}
    </div>
  )
}
