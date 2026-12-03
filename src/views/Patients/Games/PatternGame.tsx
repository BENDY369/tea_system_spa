"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Play } from "lucide-react"
import { GameShell, Feedback } from "./GameShell"
import { toScore, type GameProps } from "./gameTypes"
import { useSoundBank } from "./useSoundBank"

/** Longitud de la secuencia en cada ronda */
const ROUND_LENGTHS = [2, 3, 3, 4, 5]

const PADS = [
  { id: 0, base: "bg-[#2563EB]", lit: "bg-blue-300", label: "azul" },
  { id: 1, base: "bg-[#1D9E75]", lit: "bg-green-300", label: "verde" },
  { id: 2, base: "bg-[#F4C430]", lit: "bg-yellow-200", label: "amarillo" },
  { id: 3, base: "bg-[#E63946]", lit: "bg-red-300", label: "rojo" },
]

type Phase = "idle" | "showing" | "input"

const randomSequence = (length: number) =>
  Array.from({ length }, () => Math.floor(Math.random() * PADS.length))

export default function PatternGame({ onFinish, onExit }: GameProps) {
  const { playPad } = useSoundBank()
  const [round, setRound] = useState(0)
  const [sequence, setSequence] = useState<number[]>(() => randomSequence(ROUND_LENGTHS[0]))
  const [step, setStep] = useState(0)
  const [active, setActive] = useState<number | null>(null)
  const [phase, setPhase] = useState<Phase>("idle")
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null)
  const [failedThisRound, setFailedThisRound] = useState(false)
  const [correct, setCorrect] = useState(0)
  const timers = useRef<number[]>([])

  const clearTimers = () => {
    timers.current.forEach(window.clearTimeout)
    timers.current = []
  }
  useEffect(() => clearTimers, [])

  /** Muestra la secuencia encendiendo los botones uno a uno */
  const showSequence = useCallback(
    (seq: number[]) => {
      clearTimers()
      setPhase("showing")
      setStep(0)
      seq.forEach((pad, i) => {
        timers.current.push(
          window.setTimeout(() => {
            setActive(pad)
            playPad(pad)
          }, 600 + i * 800)
        )
        timers.current.push(window.setTimeout(() => setActive(null), 600 + i * 800 + 450))
      })
      timers.current.push(
        window.setTimeout(() => setPhase("input"), 600 + seq.length * 800)
      )
    },
    [playPad]
  )

  const nextRound = (nextIndex: number, nextCorrect: number) => {
    if (nextIndex >= ROUND_LENGTHS.length) {
      onFinish({
        score: toScore(nextCorrect, ROUND_LENGTHS.length),
        correct: nextCorrect,
        total: ROUND_LENGTHS.length,
      })
      return
    }
    const seq = randomSequence(ROUND_LENGTHS[nextIndex])
    setRound(nextIndex)
    setSequence(seq)
    setFailedThisRound(false)
    showSequence(seq)
  }

  const handlePress = (padId: number) => {
    if (phase !== "input") return
    setActive(padId)
    playPad(padId)
    timers.current.push(window.setTimeout(() => setActive(null), 250))

    if (padId !== sequence[step]) {
      // Error: se repite la misma secuencia desde el principio
      setFeedback("wrong")
      setFailedThisRound(true)
      setPhase("showing")
      timers.current.push(
        window.setTimeout(() => {
          setFeedback(null)
          showSequence(sequence)
        }, 1200)
      )
      return
    }

    const nextStep = step + 1
    setStep(nextStep)

    if (nextStep === sequence.length) {
      setPhase("showing")
      setFeedback("correct")
      const nextCorrect = failedThisRound ? correct : correct + 1
      setCorrect(nextCorrect)
      timers.current.push(
        window.setTimeout(() => {
          setFeedback(null)
          nextRound(round + 1, nextCorrect)
        }, 1300)
      )
    }
  }

  return (
    <GameShell
      title="Sigue el patrón"
      subtitle="Área visual y coordinación · Toca los botones en el mismo orden"
      emoji="🔴"
      round={round + 1}
      totalRounds={ROUND_LENGTHS.length}
      onExit={onExit}
    >
      {phase === "idle" ? (
        <div className="text-center py-6">
          <div className="text-6xl mb-4">👀</div>
          <p className="text-sm font-semibold text-gray-700">Mira con atención</p>
          <p className="text-xs text-gray-400 mt-1 mb-6">
            Los botones se van a encender en un orden. Después tócalos tú en el mismo orden.
          </p>
          <button
            onClick={() => showSequence(sequence)}
            className="px-8 py-3 rounded-xl bg-[#1D9E75] text-white text-sm font-semibold hover:bg-[#187d5e] transition-colors"
          >
            ¡Empezar!
          </button>
        </div>
      ) : (
        <>
          <div className="text-center mb-5">
            <p className="text-sm font-semibold text-gray-700">
              {phase === "showing" ? "Observa la secuencia…" : "¡Ahora repítela tú!"}
            </p>
            <div className="flex justify-center gap-1.5 mt-3">
              {sequence.map((_, i) => (
                <span
                  key={i}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    phase === "input" && i < step ? "bg-[#1D9E75]" : "bg-gray-200"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto mb-5">
            {PADS.map((pad) => (
              <button
                key={pad.id}
                onClick={() => handlePress(pad.id)}
                disabled={phase !== "input"}
                aria-label={`Botón ${pad.label}`}
                className={`aspect-square rounded-3xl transition-all duration-150 border-4 border-white shadow-sm ${
                  active === pad.id ? `${pad.lit} scale-105 shadow-lg` : pad.base
                } ${phase === "input" ? "hover:brightness-110 active:scale-95" : "opacity-80"}`}
              />
            ))}
          </div>

          {phase === "input" && (
            <button
              onClick={() => showSequence(sequence)}
              className="mx-auto mb-4 flex items-center gap-2 text-xs text-gray-500 hover:text-[#0B3D91] transition-colors"
            >
              <Play size={13} /> Ver la secuencia otra vez
            </button>
          )}

          <Feedback state={feedback} />
        </>
      )}
    </GameShell>
  )
}
