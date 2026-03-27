import { useDrag } from 'react-dnd'
import { PIECE_MAP } from '../../lib/pieces'
import { clsx } from 'clsx'

interface PieceProps {
  id: string // e.g. 'b_p'
  square: string // e.g. 'e5'
}

export function Piece({ id, square }: PieceProps) {
  const [{ isDragging }, dragRef] = useDrag(() => ({
    type: 'piece',
    item: { id, square },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }), [id, square])

  return (
    <div
      ref={dragRef as unknown as React.Ref<HTMLDivElement>}
      className={clsx(
        "w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing",
        isDragging ? "opacity-30" : "opacity-100"
      )}
    >
      <img
        src={PIECE_MAP[id]}
        alt={id}
        draggable={false}
        className="w-[90%] h-[90%] select-none drop-shadow-md transition-transform hover:scale-105"
      />
    </div>
  )
}
