"use client"

import { useEffect, useRef, useState } from "react"
import { GameShell, Feedback } from "./GameShell"
import { shuffle, type GameProps } from "./gameTypes"

const PAIRS = 6
const MIN_ATTEMPTS = PAIRS

const FACES = ["🐶", "🐱", "🦊", "🐼", "🦁", "🐸", "🐵", "🐧", "🐢", "🦋"]

interface Card {
  key: number
  face: string
}

const buildDeck = (): Card[] => {
  const chosen = shuffle(FACES).slice(0, PAIRS)
  return shuffle([...chosen, ...chosen]).map((face, key) => ({ face, key }))
}

export default function MemoryGame({ onFinish, onExit }: GameProps) {
  const [deck] = useState<Card[]>(() => buildDeck())
  const [flipped, setFlipped] = useState<number[]>([])
  const [matched, setMatched] = useState<string[]>([])
  const [attempts, setAttempts] = useState(0)
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null)
  const [locked, setLocked] = useState(false)
  const timer = useRef<number | null>(null)
  const finished = useRef(false)

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    []
  )

  const handleFlip = (card: Card) => {
    if (locked || flipped.includes(card.key) || matched.includes(card.face)) return

    const next = [...flipped, card.key]
    setFlipped(next)
    if (next.length < 2) return

    setLocked(true)
    const nextAttempts = attempts + 1
    setAttempts(nextAttempts)

    const [a, b] = next.map((k) => deck.find((c) => c.key === k)!)

    if (a.face === b.face) {
      const nextMatched = [...matched, a.face]
      setFeedback("correct")
      timer.current = window.setTimeout(() => {
        setMatched(nextMatched)
        setFlipped([])
        setFeedback(null)
        setLocked(false)

        if (nextMatched.length === PAIRS && !finished.current) {
          finished.current = true
          // Puntuación: cuanto más cerca del mínimo de intentos, mejor
          const score = Math.max(20, Math.round((MIN_ATTEMPTS / nextAttempts) * 100))
          onFinish({
            score,
            correct: PAIRS,
            total: nextAttempts,
            detail: `Encontraste ${PAIRS} pares en ${nextAttempts} intentos`,
          })
        }
      }, 700)
    } else {
      setFeedback("wrong")
      timer.current = window.setTimeout(() => {
        setFlipped([])
        setFeedback(null)
        setLocked(false)
      }, 1000)
    }
  }

  return (
    <GameShell
      title="Memoria visual"
      subtitle="Área visual y atención · Encuentra los pares de imágenes"
      emoji="🃏"
      round={matched.length}
      totalRounds={PAIRS}
      onExit={onExit}
    >
      <div className="flex items-center justify-center gap-6 mb-5 text-center">
        <div>
          <p className="text-lg font-bold text-[#1D9E75] leading-none">
            {matched.length}/{PAIRS}
          </p>
          <p className="text-xs text-gray-400 mt-1">Pares</p>
        </div>
        <div>
          <p className="text-lg font-bold text-[#0B3D91] leading-none">{attempts}</p>
          <p className="text-xs text-gray-400 mt-1">Intentos</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2.5 mb-4">
        {deck.map((card) => {
          const isMatched = matched.includes(card.face)
          const isOpen = isMatched || flipped.includes(card.key)
          return (
            <button
              key={card.key}
              onClick={() => handleFlip(card)}
              disabled={locked || isOpen}
              aria-label={isOpen ? `Carta ${card.face}` : "Carta tapada"}
              className={`aspect-square rounded-2xl border-2 flex items-center justify-center text-3xl sm:text-4xl transition-all duration-200 ${
                isMatched
                  ? "bg-green-50 border-green-300"
                  : isOpen
                  ? "bg-white border-[#0B3D91] scale-105"
                  : "bg-[#0B3D91] border-[#0B3D91] hover:bg-[#0a3480] hover:scale-105 active:scale-95"
              }`}
            >
              {isOpen ? card.face : <span className="text-2xl text-white/70">?</span>}
            </button>
          )
        })}
      </div>

      <Feedback state={feedback} />
    </GameShell>
  )
}
