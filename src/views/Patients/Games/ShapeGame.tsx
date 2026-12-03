"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { CheckCircle2 } from "lucide-react"
import { GameShell, Feedback } from "./GameShell"
import { shuffle, toScore, type GameProps } from "./gameTypes"

type ShapeId = "circulo" | "cuadrado" | "triangulo" | "estrella" | "corazon"

const SHAPES: { id: ShapeId; label: string; color: string; path: ReactNode }[] = [
  { id: "circulo", label: "Círculo", color: "#2563EB", path: <circle cx="50" cy="50" r="42" /> },
  {
    id: "cuadrado",
    label: "Cuadrado",
    color: "#1D9E75",
    path: <rect x="10" y="10" width="80" height="80" rx="10" />,
  },
  { id: "triangulo", label: "Triángulo", color: "#F97316", path: <polygon points="50,8 92,88 8,88" /> },
  {
    id: "estrella",
    label: "Estrella",
    color: "#F4C430",
    path: <polygon points="50,6 62,38 96,38 68,58 79,92 50,71 21,92 32,58 4,38 38,38" />,
  },
  {
    id: "corazon",
    label: "Corazón",
    color: "#E63946",
    path: <path d="M50 88 L14 52 A21 21 0 0 1 50 26 A21 21 0 0 1 86 52 Z" />,
  },
]

const ShapeSvg = ({
  id,
  mode,
  size = "w-14 h-14",
}: {
  id: ShapeId
  mode: "filled" | "outline"
  size?: string
}) => {
  const shape = SHAPES.find((s) => s.id === id)!
  return (
    <svg viewBox="0 0 100 100" className={size} aria-hidden="true">
      <g
        fill={mode === "filled" ? shape.color : "none"}
        stroke={mode === "outline" ? "#94A3B8" : "none"}
        strokeWidth={mode === "outline" ? 5 : 0}
        strokeDasharray={mode === "outline" ? "8 6" : undefined}
        strokeLinejoin="round"
      >
        {shape.path}
      </g>
    </svg>
  )
}

export default function ShapeGame({ onFinish, onExit }: GameProps) {
  const [slots] = useState(() => shuffle(SHAPES.map((s) => s.id)))
  const [pieces] = useState(() => shuffle(SHAPES.map((s) => s.id)))
  const [placed, setPlaced] = useState<ShapeId[]>([])
  const [selected, setSelected] = useState<ShapeId | null>(null)
  const [dragging, setDragging] = useState<ShapeId | null>(null)
  const [hoverSlot, setHoverSlot] = useState<ShapeId | null>(null)
  const [errors, setErrors] = useState<Set<ShapeId>>(new Set())
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null)
  const timer = useRef<number | null>(null)
  const finished = useRef(false)

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    []
  )

  const flash = (state: "correct" | "wrong") => {
    setFeedback(state)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setFeedback(null), 900)
  }

  const attemptDrop = (slotId: ShapeId, pieceId: ShapeId | null) => {
    if (!pieceId || placed.includes(slotId)) return
    setSelected(null)
    setDragging(null)
    setHoverSlot(null)

    if (pieceId !== slotId) {
      setErrors((prev) => new Set(prev).add(pieceId))
      flash("wrong")
      return
    }

    const next = [...placed, slotId]
    setPlaced(next)
    flash("correct")

    if (next.length === SHAPES.length && !finished.current) {
      finished.current = true
      const correct = SHAPES.length - errors.size
      timer.current = window.setTimeout(() => {
        onFinish({
          score: toScore(Math.max(0, correct), SHAPES.length),
          correct: Math.max(0, correct),
          total: SHAPES.length,
        })
      }, 1100)
    }
  }

  return (
    <GameShell
      title="Une las formas"
      subtitle="Área visual y motora · Arrastra cada figura a su lugar"
      emoji="🧩"
      round={placed.length}
      totalRounds={SHAPES.length}
      onExit={onExit}
    >
      <p className="text-center text-sm text-gray-500 mb-5">
        Arrastra cada figura hacia su silueta. También puedes tocar la figura y luego su lugar.
      </p>

      {/* Siluetas destino */}
      <div className="grid grid-cols-5 gap-2 sm:gap-3 mb-6">
        {slots.map((slotId) => {
          const done = placed.includes(slotId)
          const isHover = hoverSlot === slotId
          return (
            <div
              key={slotId}
              onDragOver={(e) => {
                e.preventDefault()
                setHoverSlot(slotId)
              }}
              onDragLeave={() => setHoverSlot((s) => (s === slotId ? null : s))}
              onDrop={(e) => {
                e.preventDefault()
                attemptDrop(slotId, dragging)
              }}
              onClick={() => attemptDrop(slotId, selected)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && attemptDrop(slotId, selected)}
              aria-label={`Lugar para ${SHAPES.find((s) => s.id === slotId)!.label}`}
              className={`aspect-square rounded-2xl border-2 flex items-center justify-center transition-all ${
                done
                  ? "bg-green-50 border-green-300"
                  : isHover
                  ? "bg-blue-50 border-[#0B3D91] scale-105"
                  : "bg-gray-50 border-dashed border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="relative">
                <ShapeSvg id={slotId} mode={done ? "filled" : "outline"} size="w-12 h-12 sm:w-14 sm:h-14" />
                {done && (
                  <CheckCircle2
                    size={16}
                    className="absolute -top-1 -right-1 text-green-600 bg-white rounded-full"
                  />
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Piezas arrastrables */}
      <div className="bg-[#F0F4FF] border border-blue-100 rounded-2xl p-4 mb-4 min-h-[110px]">
        <p className="text-xs text-gray-400 mb-3 text-center">Tus figuras</p>
        <div className="flex flex-wrap justify-center gap-3">
          {pieces.filter((p) => !placed.includes(p)).length === 0 ? (
            <p className="text-sm font-semibold text-green-700 py-3">¡Colocaste todas las figuras! 🎉</p>
          ) : (
            pieces
              .filter((p) => !placed.includes(p))
              .map((pieceId) => (
                <button
                  key={pieceId}
                  draggable
                  onDragStart={() => setDragging(pieceId)}
                  onDragEnd={() => {
                    setDragging(null)
                    setHoverSlot(null)
                  }}
                  onClick={() => setSelected((s) => (s === pieceId ? null : pieceId))}
                  aria-label={SHAPES.find((s) => s.id === pieceId)!.label}
                  className={`w-[70px] h-[70px] rounded-2xl bg-white border-2 flex items-center justify-center cursor-grab active:cursor-grabbing transition-all ${
                    selected === pieceId
                      ? "border-[#0B3D91] scale-110 shadow-md"
                      : "border-gray-100 hover:border-gray-300 hover:scale-105"
                  }`}
                >
                  <ShapeSvg id={pieceId} mode="filled" size="w-11 h-11" />
                </button>
              ))
          )}
        </div>
      </div>

      <Feedback state={feedback} />
    </GameShell>
  )
}
