"use client"

import { useEffect, useRef, useState } from "react"
import { Volume2 } from "lucide-react"
import { GameShell, Feedback } from "./GameShell"
import { shuffle, speak, toScore, type GameProps } from "./gameTypes"

const TOTAL_ROUNDS = 6

const OBJECTS = [
  { emoji: "🐘", label: "elefante" },
  { emoji: "🍎", label: "manzana" },
  { emoji: "⭐", label: "estrella" },
  { emoji: "🚗", label: "auto" },
  { emoji: "🐶", label: "perro" },
  { emoji: "🌳", label: "árbol" },
  { emoji: "🏀", label: "pelota" },
  { emoji: "🦋", label: "mariposa" },
]

type SizeTarget = "grande" | "pequeño"

interface Round {
  target: SizeTarget
  object: (typeof OBJECTS)[number]
  /** Escalas de cada opción; la ganadora es la mayor o la menor */
  options: { id: number; scale: number }[]
  answerId: number
}

const buildRounds = (): Round[] =>
  shuffle(OBJECTS)
    .slice(0, TOTAL_ROUNDS)
    .map((object, i) => {
      const target: SizeTarget = i % 2 === 0 ? "grande" : "pequeño"
      // Tres tamaños bien diferenciados para que el contraste sea claro
      const scales = shuffle([0.45, 0.75, 1.15]).map((scale, id) => ({ id, scale }))
      const winner =
        target === "grande"
          ? scales.reduce((a, b) => (b.scale > a.scale ? b : a))
          : scales.reduce((a, b) => (b.scale < a.scale ? b : a))
      return { target, object, options: scales, answerId: winner.id }
    })

export default function SizeGame({ onFinish, onExit }: GameProps) {
  const [rounds] = useState<Round[]>(() => buildRounds())
  const [index, setIndex] = useState(0)
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null)
  const [failedThisRound, setFailedThisRound] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [locked, setLocked] = useState(false)
  const timer = useRef<number | null>(null)

  const round = rounds[index]

  const instruction = round
    ? `Toca ${round.target === "grande" ? "el" : "el"} ${round.object.label} más ${round.target}`
    : ""

  useEffect(() => {
    if (round) speak(instruction)
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index])

  const handlePick = (id: number) => {
    if (locked || !round) return

    if (id !== round.answerId) {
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

  const isBig = round.target === "grande"

  return (
    <GameShell
      title="Grande o pequeño"
      subtitle="Área visual y cognitiva · Selecciona objetos según su tamaño"
      emoji="📏"
      round={index + 1}
      totalRounds={rounds.length}
      onExit={onExit}
    >
      <div className="text-center mb-6">
        <p className="text-sm text-gray-500 mb-1">Toca el {round.object.label} más</p>
        <div className="flex items-center justify-center gap-3">
          <span
            className={`text-3xl font-extrabold tracking-wide ${
              isBig ? "text-[#0B3D91]" : "text-[#1D9E75]"
            }`}
          >
            {round.target.toUpperCase()}
          </span>
          <button
            onClick={() => speak(instruction)}
            aria-label="Escuchar la instrucción"
            className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors"
          >
            <Volume2 size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        {round.options.map((opt) => (
          <button
            key={opt.id}
            onClick={() => handlePick(opt.id)}
            disabled={locked}
            aria-label={`${round.object.label} tamaño ${Math.round(opt.scale * 100)}`}
            className="bg-white border-2 border-gray-100 rounded-2xl h-32 flex items-center justify-center hover:border-[#0B3D91] active:scale-95 transition-all disabled:opacity-60"
          >
            <span
              className="leading-none select-none"
              style={{ fontSize: `${opt.scale * 4}rem` }}
            >
              {round.object.emoji}
            </span>
          </button>
        ))}
      </div>

      <Feedback state={feedback} />
    </GameShell>
  )
}
