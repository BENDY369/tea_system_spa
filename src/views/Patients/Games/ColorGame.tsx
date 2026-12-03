"use client"

import { useEffect, useRef, useState } from "react"
import { Volume2 } from "lucide-react"
import { GameShell, Feedback } from "./GameShell"
import { shuffle, speak, toScore, type GameProps } from "./gameTypes"

const TOTAL_ROUNDS = 6

const COLORS = [
  { id: "rojo", name: "ROJO", hex: "#E63946" },
  { id: "azul", name: "AZUL", hex: "#2563EB" },
  { id: "amarillo", name: "AMARILLO", hex: "#F4C430" },
  { id: "verde", name: "VERDE", hex: "#1D9E75" },
  { id: "naranja", name: "NARANJA", hex: "#F97316" },
  { id: "morado", name: "MORADO", hex: "#8B5CF6" },
]

type ShapeKind = "circle" | "square" | "star" | "heart"

const Shape = ({ kind, color }: { kind: ShapeKind; color: string }) => {
  const common = { fill: color }
  return (
    <svg viewBox="0 0 100 100" className="w-20 h-20 sm:w-24 sm:h-24" aria-hidden="true">
      {kind === "circle" && <circle cx="50" cy="50" r="42" {...common} />}
      {kind === "square" && <rect x="10" y="10" width="80" height="80" rx="12" {...common} />}
      {kind === "star" && (
        <polygon
          points="50,6 62,38 96,38 68,58 79,92 50,71 21,92 32,58 4,38 38,38"
          {...common}
        />
      )}
      {kind === "heart" && (
        <path
          d="M50 88 L14 52 A21 21 0 0 1 50 26 A21 21 0 0 1 86 52 Z"
          {...common}
        />
      )}
    </svg>
  )
}

interface Round {
  target: (typeof COLORS)[number]
  options: { color: (typeof COLORS)[number]; shape: ShapeKind }[]
}

const buildRounds = (): Round[] => {
  const shapes: ShapeKind[] = ["circle", "square", "star", "heart"]
  return shuffle(COLORS)
    .slice(0, TOTAL_ROUNDS)
    .map((target) => {
      const distractors = shuffle(COLORS.filter((c) => c.id !== target.id)).slice(0, 3)
      const chosenShapes = shuffle(shapes)
      return {
        target,
        options: shuffle([target, ...distractors]).map((color, i) => ({
          color,
          shape: chosenShapes[i % chosenShapes.length],
        })),
      }
    })
}

export default function ColorGame({ onFinish, onExit }: GameProps) {
  const [rounds] = useState<Round[]>(() => buildRounds())
  const [index, setIndex] = useState(0)
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null)
  const [failedThisRound, setFailedThisRound] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [locked, setLocked] = useState(false)
  const timer = useRef<number | null>(null)

  const round = rounds[index]

  useEffect(() => {
    if (round) speak(`Toca el objeto de color ${round.target.name}`)
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [index, round])

  const handlePick = (colorId: string) => {
    if (locked || !round) return

    if (colorId !== round.target.id) {
      setFeedback("wrong")
      setFailedThisRound(true)
      timer.current = window.setTimeout(() => setFeedback(null), 900)
      return
    }

    setLocked(true)
    setFeedback("correct")
    const nextCorrect = failedThisRound ? correct : correct + 1
    setCorrect(nextCorrect)

    timer.current = window.setTimeout(() => {
      setFeedback(null)
      setLocked(false)
      setFailedThisRound(false)
      if (index + 1 >= rounds.length) {
        onFinish({
          score: toScore(nextCorrect, rounds.length),
          correct: nextCorrect,
          total: rounds.length,
        })
      } else {
        setIndex((i) => i + 1)
      }
    }, 1000)
  }

  if (!round) return null

  return (
    <GameShell
      title="Identifica el color"
      subtitle="Área visual · Selecciona el objeto del color indicado"
      emoji="🎨"
      round={index + 1}
      totalRounds={rounds.length}
      onExit={onExit}
    >
      <div className="text-center mb-5">
        <p className="text-sm text-gray-500 mb-1">Toca el objeto de color</p>
        <div className="flex items-center justify-center gap-3">
          <span
            className="text-3xl font-extrabold tracking-wide"
            style={{ color: round.target.hex }}
          >
            {round.target.name}
          </span>
          <button
            onClick={() => speak(`Toca el objeto de color ${round.target.name}`)}
            aria-label="Escuchar la instrucción"
            className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors"
          >
            <Volume2 size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        {round.options.map((opt) => (
          <button
            key={opt.color.id}
            onClick={() => handlePick(opt.color.id)}
            disabled={locked}
            aria-label={`Objeto de color ${opt.color.name.toLowerCase()}`}
            className="bg-white border-2 border-gray-100 rounded-2xl py-5 flex items-center justify-center hover:border-[#0B3D91] hover:scale-[1.03] active:scale-95 transition-all disabled:opacity-60 disabled:hover:scale-100"
          >
            <Shape kind={opt.shape} color={opt.color.hex} />
          </button>
        ))}
      </div>

      <Feedback state={feedback} />
    </GameShell>
  )
}
