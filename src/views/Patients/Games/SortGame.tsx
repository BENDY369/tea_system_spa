"use client"

import { useEffect, useRef, useState } from "react"
import { GameShell, Feedback } from "./GameShell"
import { shuffle, toScore, type GameProps } from "./gameTypes"

type CategoryId = "animales" | "frutas" | "vehiculos"

const CATEGORIES: { id: CategoryId; label: string; emoji: string; ring: string; soft: string }[] = [
  { id: "animales", label: "Animales", emoji: "🐾", ring: "border-[#1D9E75]", soft: "bg-green-50" },
  { id: "frutas", label: "Frutas", emoji: "🍽️", ring: "border-[#F97316]", soft: "bg-orange-50" },
  { id: "vehiculos", label: "Vehículos", emoji: "🛣️", ring: "border-[#0B3D91]", soft: "bg-blue-50" },
]

const ALL_ITEMS: { emoji: string; label: string; category: CategoryId }[] = [
  { emoji: "🐶", label: "perro", category: "animales" },
  { emoji: "🐱", label: "gato", category: "animales" },
  { emoji: "🐘", label: "elefante", category: "animales" },
  { emoji: "🐟", label: "pez", category: "animales" },
  { emoji: "🍎", label: "manzana", category: "frutas" },
  { emoji: "🍌", label: "plátano", category: "frutas" },
  { emoji: "🍇", label: "uvas", category: "frutas" },
  { emoji: "🍓", label: "fresa", category: "frutas" },
  { emoji: "🚗", label: "auto", category: "vehiculos" },
  { emoji: "🚌", label: "autobús", category: "vehiculos" },
  { emoji: "✈️", label: "avión", category: "vehiculos" },
  { emoji: "🚲", label: "bicicleta", category: "vehiculos" },
]

/** Dos objetos de cada categoría: seis piezas por partida */
const buildItems = () =>
  shuffle(
    CATEGORIES.flatMap((cat) =>
      shuffle(ALL_ITEMS.filter((it) => it.category === cat.id)).slice(0, 2)
    )
  )

export default function SortGame({ onFinish, onExit }: GameProps) {
  const [items] = useState(() => buildItems())
  const [placed, setPlaced] = useState<Record<string, CategoryId>>({})
  const [selected, setSelected] = useState<string | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const [hover, setHover] = useState<CategoryId | null>(null)
  const [errors, setErrors] = useState<Set<string>>(new Set())
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null)
  const timer = useRef<number | null>(null)
  const finished = useRef(false)

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    []
  )

  const flash = (state: "correct" | "wrong") => {
    setFeedback(state)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setFeedback(null), 900)
  }

  const attemptDrop = (categoryId: CategoryId, emoji: string | null) => {
    if (!emoji) return
    const item = items.find((it) => it.emoji === emoji)
    if (!item || placed[emoji]) return

    setSelected(null)
    setDragging(null)
    setHover(null)

    if (item.category !== categoryId) {
      setErrors((prev) => new Set(prev).add(emoji))
      flash("wrong")
      return
    }

    const next = { ...placed, [emoji]: categoryId }
    setPlaced(next)
    flash("correct")

    if (Object.keys(next).length === items.length && !finished.current) {
      finished.current = true
      const ok = items.length - errors.size
      timer.current = window.setTimeout(() => {
        onFinish({
          score: toScore(Math.max(0, ok), items.length),
          correct: Math.max(0, ok),
          total: items.length,
        })
      }, 1100)
    }
  }

  const remaining = items.filter((it) => !placed[it.emoji])

  return (
    <GameShell
      title="Clasifica objetos"
      subtitle="Área visual y motora · Arrastra cada objeto a su grupo"
      emoji="🗂️"
      round={Object.keys(placed).length}
      totalRounds={items.length}
      onExit={onExit}
    >
      <p className="text-center text-sm text-gray-500 mb-5">
        Lleva cada objeto a su grupo. También puedes tocar el objeto y luego el grupo.
      </p>

      {/* Piezas por clasificar */}
      <div className="bg-[#F0F4FF] border border-blue-100 rounded-2xl p-4 mb-5 min-h-[104px]">
        <p className="text-xs text-gray-400 mb-3 text-center">Objetos</p>
        <div className="flex flex-wrap justify-center gap-3">
          {remaining.length === 0 ? (
            <p className="text-sm font-semibold text-green-700 py-2">
              ¡Clasificaste todos los objetos! 🎉
            </p>
          ) : (
            remaining.map((item) => (
              <button
                key={item.emoji}
                draggable
                onDragStart={() => setDragging(item.emoji)}
                onDragEnd={() => {
                  setDragging(null)
                  setHover(null)
                }}
                onClick={() => setSelected((s) => (s === item.emoji ? null : item.emoji))}
                aria-label={item.label}
                className={`w-[66px] h-[66px] rounded-2xl bg-white border-2 flex items-center justify-center text-3xl cursor-grab active:cursor-grabbing transition-all ${
                  selected === item.emoji
                    ? "border-[#0B3D91] scale-110 shadow-md"
                    : "border-gray-100 hover:border-gray-300 hover:scale-105"
                }`}
              >
                {item.emoji}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Cajas de categorías */}
      <div className="grid grid-cols-3 gap-2.5 mb-4">
        {CATEGORIES.map((cat) => {
          const inside = items.filter((it) => placed[it.emoji] === cat.id)
          const isHover = hover === cat.id
          return (
            <div
              key={cat.id}
              onDragOver={(e) => {
                e.preventDefault()
                setHover(cat.id)
              }}
              onDragLeave={() => setHover((h) => (h === cat.id ? null : h))}
              onDrop={(e) => {
                e.preventDefault()
                attemptDrop(cat.id, dragging)
              }}
              onClick={() => attemptDrop(cat.id, selected)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && attemptDrop(cat.id, selected)}
              aria-label={`Grupo ${cat.label}`}
              className={`rounded-2xl border-2 p-3 min-h-[124px] transition-all ${
                isHover ? `${cat.soft} ${cat.ring} scale-105` : `bg-gray-50 border-dashed border-gray-200`
              }`}
            >
              <div className="text-center mb-2">
                <div className="text-2xl leading-none">{cat.emoji}</div>
                <p className="text-[11px] font-semibold text-gray-600 mt-1">{cat.label}</p>
              </div>
              <div className="flex flex-wrap justify-center gap-1">
                {inside.map((it) => (
                  <span key={it.emoji} className="text-2xl">
                    {it.emoji}
                  </span>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <Feedback state={feedback} />
    </GameShell>
  )
}
