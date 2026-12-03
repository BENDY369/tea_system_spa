"use client"

import { useEffect, useRef, useState } from "react"
import { Volume2 } from "lucide-react"
import { GameShell, Feedback } from "./GameShell"
import { shuffle, toScore, type GameProps } from "./gameTypes"
import { useSoundBank, type SoundId } from "./useSoundBank"

const TOTAL_ROUNDS = 5

const SOUNDS: { id: SoundId; label: string; emoji: string }[] = [
  { id: "campana", label: "Campana", emoji: "🔔" },
  { id: "tambor", label: "Tambor", emoji: "🥁" },
  { id: "piano", label: "Piano", emoji: "🎹" },
  { id: "lluvia", label: "Lluvia", emoji: "🌧️" },
  { id: "sirena", label: "Sirena", emoji: "🚨" },
  { id: "pajaro", label: "Pájaro", emoji: "🐦" },
]

interface Round {
  target: (typeof SOUNDS)[number]
  options: (typeof SOUNDS)[number][]
}

const buildRounds = (): Round[] =>
  shuffle(SOUNDS)
    .slice(0, TOTAL_ROUNDS)
    .map((target) => {
      const distractors = shuffle(SOUNDS.filter((s) => s.id !== target.id)).slice(0, 2)
      return { target, options: shuffle([target, ...distractors]) }
    })

export default function SoundGame({ onFinish, onExit }: GameProps) {
  const { play } = useSoundBank()
  const [rounds] = useState<Round[]>(() => buildRounds())
  const [index, setIndex] = useState(0)
  const [started, setStarted] = useState(false)
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null)
  const [failedThisRound, setFailedThisRound] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [locked, setLocked] = useState(false)
  const timer = useRef<number | null>(null)

  const round = rounds[index]

  // El primer sonido solo puede reproducirse tras una interacción del usuario
  useEffect(() => {
    if (!started || !round) return
    const id = window.setTimeout(() => play(round.target.id), 350)
    return () => window.clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, started])

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    []
  )

  const handlePick = (id: SoundId) => {
    if (locked || !round) return

    if (id !== round.target.id) {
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
      title="¿Qué sonido es?"
      subtitle="Área auditiva · Escucha y selecciona la imagen correcta"
      emoji="🔊"
      round={index + 1}
      totalRounds={rounds.length}
      onExit={onExit}
    >
      {!started ? (
        <div className="text-center py-6">
          <div className="text-6xl mb-4">🎧</div>
          <p className="text-sm font-semibold text-gray-700">Ponte los audífonos o sube el volumen</p>
          <p className="text-xs text-gray-400 mt-1 mb-6">
            Escucharás un sonido y deberás tocar la imagen que le corresponde.
          </p>
          <button
            onClick={() => setStarted(true)}
            className="px-8 py-3 rounded-xl bg-[#1D9E75] text-white text-sm font-semibold hover:bg-[#187d5e] transition-colors"
          >
            ¡Empezar!
          </button>
        </div>
      ) : (
        <>
          <div className="text-center mb-6">
            <button
              onClick={() => play(round.target.id)}
              aria-label="Volver a escuchar el sonido"
              className="w-24 h-24 rounded-full bg-[#0B3D91] text-white flex items-center justify-center mx-auto hover:bg-[#0a3480] active:scale-95 transition-all shadow-lg shadow-blue-900/20"
            >
              <Volume2 size={40} />
            </button>
            <p className="text-xs text-gray-400 mt-3">Toca para escuchar de nuevo</p>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-4">
            {round.options.map((opt) => (
              <button
                key={opt.id}
                onClick={() => handlePick(opt.id)}
                disabled={locked}
                className="bg-white border-2 border-gray-100 rounded-2xl py-5 px-2 flex flex-col items-center gap-2 hover:border-[#0B3D91] hover:scale-[1.03] active:scale-95 transition-all disabled:opacity-60 disabled:hover:scale-100"
              >
                <span className="text-4xl sm:text-5xl">{opt.emoji}</span>
                <span className="text-xs font-medium text-gray-600">{opt.label}</span>
              </button>
            ))}
          </div>

          <Feedback state={feedback} />
        </>
      )}
    </GameShell>
  )
}
