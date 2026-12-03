"use client"

import { useEffect, useRef, useState } from "react"
import { Volume2 } from "lucide-react"
import { GameShell, Feedback } from "./GameShell"
import { shuffle, speak, toScore, type GameProps } from "./gameTypes"

const TOTAL_ROUNDS = 5

/** La dificultad sube: más distractores en cada ronda */
const GRID_SIZES = [6, 9, 12, 12, 16]

const ITEMS = [
  { emoji: "🍎", label: "la manzana" },
  { emoji: "🐶", label: "el perro" },
  { emoji: "🚗", label: "el auto" },
  { emoji: "🌻", label: "la flor" },
  { emoji: "🐟", label: "el pez" },
  { emoji: "🎈", label: "el globo" },
  { emoji: "🧦", label: "el calcetín" },
  { emoji: "🍌", label: "el plátano" },
  { emoji: "🐢", label: "la tortuga" },
  { emoji: "☂️", label: "el paraguas" },
  { emoji: "🔑", label: "la llave" },
  { emoji: "🧸", label: "el osito" },
]

interface Cell {
  key: number
  item: (typeof ITEMS)[number]
  isTarget: boolean
}

interface Round {
  target: (typeof ITEMS)[number]
  cells: Cell[]
}

const buildRounds = (): Round[] =>
  shuffle(ITEMS)
    .slice(0, TOTAL_ROUNDS)
    .map((target, i) => {
      const size = GRID_SIZES[i]
      const pool = ITEMS.filter((it) => it.emoji !== target.emoji)
      const fillers = Array.from(
        { length: size - 1 },
        (_, n) => pool[(n + i) % pool.length]
      )
      const cells = shuffle([
        { item: target, isTarget: true },
        ...fillers.map((item) => ({ item, isTarget: false })),
      ]).map((c, key) => ({ ...c, key }))
      return { target, cells }
    })

export default function FindObjectGame({ onFinish, onExit }: GameProps) {
  const [rounds] = useState<Round[]>(() => buildRounds())
  const [index, setIndex] = useState(0)
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null)
  const [failedThisRound, setFailedThisRound] = useState(false)
  const [wrongCell, setWrongCell] = useState<number | null>(null)
  const [correct, setCorrect] = useState(0)
  const [locked, setLocked] = useState(false)
  const timer = useRef<number | null>(null)

  const round = rounds[index]
  const instruction = round ? `Encuentra ${round.target.label}` : ""

  useEffect(() => {
    if (round) speak(instruction)
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index])

  const handlePick = (cell: Cell) => {
    if (locked || !round) return

    if (!cell.isTarget) {
      setFeedback("wrong")
      setWrongCell(cell.key)
      setFailedThisRound(true)
      timer.current = window.setTimeout(() => {
        setFeedback(null)
        setWrongCell(null)
      }, 900)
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
      title="Busca el objeto"
      subtitle="Área visual y atención · Encuentra el objeto indicado"
      emoji="🔍"
      round={index + 1}
      totalRounds={rounds.length}
      onExit={onExit}
    >
      <div className="text-center mb-5">
        <p className="text-sm text-gray-500 mb-2">Encuentra {round.target.label}</p>
        <div className="flex items-center justify-center gap-3">
          <div className="w-16 h-16 rounded-2xl bg-[#F0F4FF] border-2 border-blue-100 flex items-center justify-center text-4xl">
            {round.target.emoji}
          </div>
          <button
            onClick={() => speak(instruction)}
            aria-label="Escuchar la instrucción"
            className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors"
          >
            <Volume2 size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 mb-4">
        {round.cells.map((cell) => (
          <button
            key={cell.key}
            onClick={() => handlePick(cell)}
            disabled={locked}
            aria-label={cell.item.label}
            className={`aspect-square rounded-2xl border-2 flex items-center justify-center text-3xl sm:text-4xl transition-all disabled:opacity-60 ${
              wrongCell === cell.key
                ? "bg-amber-50 border-amber-300"
                : "bg-white border-gray-100 hover:border-[#0B3D91] hover:scale-105 active:scale-95"
            }`}
          >
            {cell.item.emoji}
          </button>
        ))}
      </div>

      <Feedback state={feedback} />
    </GameShell>
  )
}
