"use client"

import { useState } from "react"
import { GameShell, Feedback } from "./GameShell"
import { shuffle, toScore, type GameProps } from "./gameTypes"

const SETS: [string, string][] = [["🐶", "🐱"], ["⭐", "🌙"], ["🚗", "🚌"], ["🍎", "🍐"], ["🔵", "🟢"], ["🌸", "🌼"]]
const ROUNDS = SETS.length
const CELLS = 12

interface Round { target: string; cells: string[] }

const build = (): Round[] =>
  shuffle(SETS).map(([a, b]) => {
    const [target, other] = Math.random() < 0.5 ? [a, b] : [b, a]
    const n = 3 + Math.floor(Math.random() * 3) // 3 a 5 objetivos
    return { target, cells: shuffle([...Array(n).fill(target), ...Array(CELLS - n).fill(other)]) }
  })

/** Atención sostenida: toca TODOS los objetos iguales al modelo */
export default function AttentionGame({ onFinish, onExit }: GameProps) {
  const [rounds] = useState(build)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null)
  const [failed, setFailed] = useState(false)
  const [correct, setCorrect] = useState(0)
  const round = rounds[index]
  const targets = round.cells.map((c, i) => (c === round.target ? i : -1)).filter((i) => i >= 0)

  const toggle = (i: number) => {
    if (feedback === "correct") return
    if (round.cells[i] !== round.target) {
      setFailed(true)
      setFeedback("wrong")
      setTimeout(() => setFeedback(null), 800)
      return
    }
    const next = new Set(selected).add(i)
    setSelected(next)
    if (next.size < targets.length) return
    setFeedback("correct")
    const nextCorrect = failed ? correct : correct + 1
    setCorrect(nextCorrect)
    setTimeout(() => {
      if (index + 1 >= ROUNDS) return onFinish({ score: toScore(nextCorrect, ROUNDS), correct: nextCorrect, total: ROUNDS })
      setIndex((n) => n + 1)
      setSelected(new Set())
      setFailed(false)
      setFeedback(null)
    }, 900)
  }

  return (
    <GameShell title="Ejercicios de atención" subtitle="Autonomía personal · Encuentra todos los iguales" emoji="🎯" round={index + 1} totalRounds={ROUNDS} onExit={onExit}>
      <div className="text-center space-y-4">
        <p className="text-sm font-semibold text-gray-800">
          Toca todos los <span className="text-3xl align-middle">{round.target}</span> ({selected.size}/{targets.length})
        </p>
        <div className="grid grid-cols-4 gap-2">
          {round.cells.map((c, i) => (
            <button
              key={i}
              onClick={() => toggle(i)}
              className={`aspect-square rounded-2xl text-4xl border-2 transition-colors ${selected.has(i) ? "bg-green-50 border-green-400" : "bg-white border-gray-100 hover:border-[#0B3D91]"}`}
            >
              {c}
            </button>
          ))}
        </div>
        <Feedback state={feedback} />
      </div>
    </GameShell>
  )
}
