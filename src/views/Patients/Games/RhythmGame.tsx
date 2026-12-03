"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Play, Eye, EyeOff } from "lucide-react"
import { GameShell, Feedback } from "./GameShell"
import { toScore, type GameProps } from "./gameTypes"
import { useSoundBank } from "./useSoundBank"

/** Longitud de la secuencia en cada ronda */
const ROUND_LENGTHS = [2, 3, 3, 4]

const PADS = [
  { id: 0, emoji: "🥁", label: "grave", color: "bg-[#0B3D91]" },
  { id: 1, emoji: "🪘", label: "medio", color: "bg-[#1D9E75]" },
  { id: 2, emoji: "🔔", label: "agudo", color: "bg-[#F97316]" },
  { id: 3, emoji: "🎵", label: "muy agudo", color: "bg-[#8B5CF6]" },
]

type Phase = "idle" | "playing" | "input"

const randomSequence = (length: number) =>
  Array.from({ length }, () => Math.floor(Math.random() * PADS.length))

export default function RhythmGame({ onFinish, onExit }: GameProps) {
  const { playPad } = useSoundBank()
  const [round, setRound] = useState(0)
  const [sequence, setSequence] = useState<number[]>(() => randomSequence(ROUND_LENGTHS[0]))
  const [step, setStep] = useState(0)
  const [active, setActive] = useState<number | null>(null)
  const [phase, setPhase] = useState<Phase>("idle")
  const [showHint, setShowHint] = useState(false)
  const [beat, setBeat] = useState(-1)
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null)
  const [failedThisRound, setFailedThisRound] = useState(false)
  const [correct, setCorrect] = useState(0)
  const timers = useRef<number[]>([])

  const clearTimers = () => {
    timers.current.forEach(window.clearTimeout)
    timers.current = []
  }
  useEffect(() => clearTimers, [])

  /** Reproduce la secuencia. Sin ayuda visual solo se escucha el ritmo. */
  const playSequence = useCallback(
    (seq: number[], hint: boolean) => {
      clearTimers()
      setPhase("playing")
      setStep(0)
      seq.forEach((pad, i) => {
        timers.current.push(
          window.setTimeout(() => {
            playPad(pad)
            setBeat(i)
            if (hint) setActive(pad)
          }, 600 + i * 750)
        )
        timers.current.push(
          window.setTimeout(() => {
            if (hint) setActive(null)
          }, 600 + i * 750 + 400)
        )
      })
      timers.current.push(
        window.setTimeout(() => {
          setBeat(-1)
          setPhase("input")
        }, 600 + seq.length * 750)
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
    playSequence(seq, showHint)
  }

  const handlePress = (padId: number) => {
    if (phase !== "input") return
    setActive(padId)
    playPad(padId)
    timers.current.push(window.setTimeout(() => setActive(null), 250))

    if (padId !== sequence[step]) {
      setFeedback("wrong")
      setFailedThisRound(true)
      setPhase("playing")
      timers.current.push(
        window.setTimeout(() => {
          setFeedback(null)
          playSequence(sequence, showHint)
        }, 1200)
      )
      return
    }

    const nextStep = step + 1
    setStep(nextStep)

    if (nextStep === sequence.length) {
      setPhase("playing")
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
      title="Repite el ritmo"
      subtitle="Área auditiva y motora · Pulsa los botones en el mismo orden"
      emoji="🥁"
      round={round + 1}
      totalRounds={ROUND_LENGTHS.length}
      onExit={onExit}
    >
      {phase === "idle" ? (
        <div className="text-center py-6">
          <div className="text-6xl mb-4">🎧</div>
          <p className="text-sm font-semibold text-gray-700">Escucha con atención</p>
          <p className="text-xs text-gray-400 mt-1 mb-6">
            Sonará una secuencia de tambores. Después pulsa los botones en el mismo orden.
          </p>
          <button
            onClick={() => playSequence(sequence, showHint)}
            className="px-8 py-3 rounded-xl bg-[#1D9E75] text-white text-sm font-semibold hover:bg-[#187d5e] transition-colors"
          >
            ¡Empezar!
          </button>
          <button
            onClick={() => setShowHint((v) => !v)}
            className="mx-auto mt-5 flex items-center gap-2 text-xs text-gray-500 hover:text-[#0B3D91] transition-colors"
          >
            {showHint ? <Eye size={13} /> : <EyeOff size={13} />}
            Ayuda visual: {showHint ? "activada" : "desactivada"}
          </button>
        </div>
      ) : (
        <>
          <div className="text-center mb-5">
            <p className="text-sm font-semibold text-gray-700">
              {phase === "playing" ? "Escuchando el ritmo…" : "¡Ahora repítelo tú!"}
            </p>
            {/* Pulso: marca cuántos golpes van sonando o cuántos llevas */}
            <div className="flex justify-center gap-1.5 mt-3">
              {sequence.map((_, i) => {
                const on = phase === "playing" ? i <= beat : i < step
                return (
                  <span
                    key={i}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                      phase === "playing" && i === beat
                        ? "bg-[#0B3D91] scale-150"
                        : on
                        ? "bg-[#1D9E75]"
                        : "bg-gray-200"
                    }`}
                  />
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2.5 mb-5">
            {PADS.map((pad) => (
              <button
                key={pad.id}
                onClick={() => handlePress(pad.id)}
                disabled={phase !== "input"}
                aria-label={`Tambor ${pad.label}`}
                className={`aspect-square rounded-2xl flex items-center justify-center text-3xl text-white transition-all duration-150 border-4 border-white shadow-sm ${pad.color} ${
                  active === pad.id ? "scale-110 brightness-125 shadow-lg" : ""
                } ${phase === "input" ? "hover:brightness-110 active:scale-95" : "opacity-85"}`}
              >
                {pad.emoji}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-center gap-5 mb-4">
            <button
              onClick={() => playSequence(sequence, showHint)}
              disabled={phase === "playing"}
              className="flex items-center gap-2 text-xs text-gray-500 hover:text-[#0B3D91] transition-colors disabled:opacity-40"
            >
              <Play size={13} /> Escuchar otra vez
            </button>
            <button
              onClick={() => setShowHint((v) => !v)}
              className="flex items-center gap-2 text-xs text-gray-500 hover:text-[#0B3D91] transition-colors"
            >
              {showHint ? <Eye size={13} /> : <EyeOff size={13} />}
              Ayuda visual
            </button>
          </div>

          <Feedback state={feedback} />
        </>
      )}
    </GameShell>
  )
}
