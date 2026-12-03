"use client"

import { useEffect, useRef, useState } from "react"
import { GameShell } from "./GameShell"
import { speak, toScore, type GameProps } from "./gameTypes"

const FRUITS = ["🍎", "🍌", "🍇", "🍓", "🍊", "🍉"]
const ROUNDS = 6

/** El niño juega por turnos con «Luna»: debe esperar cuando no es su turno */
export default function TurnGame({ onFinish, onExit }: GameProps) {
  const [round, setRound] = useState(0)
  const [phase, setPhase] = useState<"partner" | "you">("partner")
  const [placed, setPlaced] = useState<string[]>([])
  const [waited, setWaited] = useState(true) // ¿esperó sin tocar en esta ronda?
  const [good, setGood] = useState(0)
  const [msg, setMsg] = useState("Turno de Luna… espera 🤫")
  const timer = useRef<number | null>(null)

  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current) }, [])

  // Turno de Luna: coloca una fruta tras unos segundos
  useEffect(() => {
    if (phase !== "partner") return
    setMsg("Turno de Luna… espera 🤫")
    speak("Es el turno de Luna. Espera")
    timer.current = window.setTimeout(() => {
      setPlaced((p) => [...p, FRUITS[round % FRUITS.length]])
      setPhase("you")
      setMsg("¡Es tu turno! Toca la fruta 👇")
      speak("Es tu turno")
    }, 2200)
    return () => { if (timer.current) window.clearTimeout(timer.current) }
  }, [phase, round])

  const tapBasket = () => {
    if (phase === "partner") {
      setWaited(false)
      setMsg("¡Todavía no! Espera tu turno 🙂")
      return
    }
    const nextGood = waited ? good + 1 : good
    setGood(nextGood)
    setPlaced((p) => [...p, FRUITS[(round + 3) % FRUITS.length]])
    if (round + 1 >= ROUNDS) {
      onFinish({
        score: toScore(nextGood, ROUNDS),
        correct: nextGood,
        total: ROUNDS,
        detail: `Esperaste tu turno ${nextGood} de ${ROUNDS} veces`,
      })
      return
    }
    setRound((r) => r + 1)
    setWaited(true)
    setPhase("partner")
  }

  return (
    <GameShell title="Juego de turnos" subtitle="Comunicación · Espera y juega por turnos" emoji="🎮" round={round + 1} totalRounds={ROUNDS} onExit={onExit}>
      <div className="text-center space-y-4">
        <div className={`rounded-2xl py-3 text-sm font-semibold border ${phase === "you" ? "bg-green-50 text-green-700 border-green-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
          {phase === "you" ? "🧒 Tú" : "🐰 Luna"} — {msg}
        </div>
        <div className="min-h-[72px] flex flex-wrap justify-center gap-1 text-3xl bg-[#F0F4FF] rounded-2xl p-3">
          {placed.length === 0 ? <span className="text-xs text-gray-400">La cesta está vacía</span> : placed.map((f, i) => <span key={i}>{f}</span>)}
        </div>
        <button
          onClick={tapBasket}
          className={`w-full py-4 rounded-2xl text-lg font-bold transition-colors ${phase === "you" ? "bg-[#1D9E75] text-white hover:bg-[#187d5e]" : "bg-gray-100 text-gray-400"}`}
        >
          🧺 {phase === "you" ? "Poner mi fruta" : "Esperando…"}
        </button>
      </div>
    </GameShell>
  )
}
