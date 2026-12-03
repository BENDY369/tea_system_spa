"use client"

import { useEffect, useRef, useState } from "react"
import { GameShell, Feedback } from "./GameShell"
import { shuffle, speak, toScore, type GameProps } from "./gameTypes"

export interface QuizItem {
  /** Lo que se ve (emoji, pictograma, texto corto) */
  visual: string
  /** Pregunta / instrucción (también se lee en voz alta) */
  prompt: string
  /** Texto opcional de apoyo (p. ej. una historia social) */
  story?: string
  options: string[]
  answer: string
}

interface QuizConfig {
  title: string
  subtitle: string
  emoji: string
  items: QuizItem[]
  rounds?: number
}

/** Juego de opción múltiple reutilizable con el mismo flujo que el resto de juegos */
export const QuizGame = ({ title, subtitle, emoji, items, rounds = 6, onFinish, onExit }: QuizConfig & GameProps) => {
  const [list] = useState(() => shuffle(items).slice(0, rounds).map((i) => ({ ...i, options: shuffle(i.options) })))
  const [index, setIndex] = useState(0)
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null)
  const [failed, setFailed] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [locked, setLocked] = useState(false)
  const timer = useRef<number | null>(null)
  const item = list[index]

  useEffect(() => {
    if (item) speak(item.story ? `${item.story} ${item.prompt}` : item.prompt)
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [item])

  const pick = (opt: string) => {
    if (locked || !item) return
    if (opt !== item.answer) {
      setFeedback("wrong")
      setFailed(true)
      timer.current = window.setTimeout(() => setFeedback(null), 900)
      return
    }
    setLocked(true)
    setFeedback("correct")
    const nextCorrect = failed ? correct : correct + 1
    setCorrect(nextCorrect)
    timer.current = window.setTimeout(() => {
      setFeedback(null)
      setLocked(false)
      setFailed(false)
      if (index + 1 >= list.length) onFinish({ score: toScore(nextCorrect, list.length), correct: nextCorrect, total: list.length })
      else setIndex((i) => i + 1)
    }, 1000)
  }

  if (!item) return null

  return (
    <GameShell title={title} subtitle={subtitle} emoji={emoji} round={index + 1} totalRounds={list.length} onExit={onExit}>
      <div className="text-center space-y-4">
        <div className="text-7xl">{item.visual}</div>
        {item.story && <p className="text-sm text-gray-600 bg-[#F0F4FF] rounded-xl p-3">{item.story}</p>}
        <p className="text-sm font-semibold text-gray-800">{item.prompt}</p>
        <div className="grid grid-cols-2 gap-3">
          {item.options.map((o) => (
            <button
              key={o}
              onClick={() => pick(o)}
              className="py-3 px-2 rounded-2xl border-2 border-gray-100 bg-white text-sm font-semibold text-gray-700 hover:border-[#0B3D91] hover:bg-[#F0F4FF] transition-colors"
            >
              {o}
            </button>
          ))}
        </div>
        <Feedback state={feedback} />
      </div>
    </GameShell>
  )
}
