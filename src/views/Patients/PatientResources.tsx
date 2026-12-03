"use client"

import { useState } from "react"
import { BookOpen, Clock, Star } from "lucide-react"

type CategoryId = "all" | "games" | "videos" | "stories" | "music"

const CATEGORIES: { id: CategoryId; name: string; emoji: string }[] = [
  { id: "all",     name: "Todos",     emoji: "📚" },
  { id: "games",   name: "Juegos",    emoji: "🎮" },
  { id: "videos",  name: "Videos",    emoji: "🎥" },
  { id: "stories", name: "Historias", emoji: "📖" },
  { id: "music",   name: "Música",    emoji: "🎵" },
]

const DIFFICULTY_MAP: Record<string, { bg: string; text: string; border: string }> = {
  "Fácil": { bg: "bg-green-50", text: "text-green-800", border: "border-green-200" },
  "Media": { bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200" },
  "Difícil":{ bg: "bg-red-50",  text: "text-red-800",   border: "border-red-200"   },
}

const CARD_COLORS: Record<string, string> = {
  games:   "bg-green-100",
  videos:  "bg-purple-100",
  stories: "bg-orange-100",
  music:   "bg-pink-100",
}

export default function PatientResources() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("all")

  const resources = [
    { id: "1", title: "Aprende las Emociones",   description: "Juego interactivo para identificar emociones básicas", category: "games",   emoji: "😊", type: "Juego",   duration: "15 min", difficulty: "Fácil", popular: true  },
    { id: "2", title: "Video: ¿Cómo me siento?", description: "Video educativo sobre reconocimiento de emociones",    category: "videos",  emoji: "🎥", type: "Video",   duration: "8 min",  difficulty: "Fácil", popular: true  },
    { id: "3", title: "La Historia de Lucas",     description: "Historia social sobre hacer amigos",                   category: "stories", emoji: "📖", type: "Historia",duration: "10 min", difficulty: "Media", popular: false },
    { id: "4", title: "Canciones de Rutinas",     description: "Música para aprender rutinas diarias",                category: "music",   emoji: "🎵", type: "Música",  duration: "20 min", difficulty: "Fácil", popular: true  },
    { id: "5", title: "Puzzle de Colores",        description: "Juego de asociación de colores y formas",             category: "games",   emoji: "🧩", type: "Juego",   duration: "12 min", difficulty: "Media", popular: false },
    { id: "6", title: "Video: Esperar mi Turno",  description: "Aprende la importancia de esperar turnos",            category: "videos",  emoji: "⏰", type: "Video",   duration: "6 min",  difficulty: "Fácil", popular: false },
  ]

  const filtered = selectedCategory === "all" ? resources : resources.filter((r) => r.category === selectedCategory)
  const popular  = resources.filter((r) => r.popular)

  return (
    <div className="min-h-screen bg-[#F0F4FF]">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
          <BookOpen size={16} className="text-white" />
        </div>
        <div>
          <p className="text-white font-medium text-sm leading-none">Mis recursos</p>
          <p className="text-white/50 text-xs mt-0.5">Materiales educativos y divertidos para ti</p>
        </div>
      </div>

      <div className="px-8 py-7 max-w-6xl mx-auto space-y-5">

        {/* ── Categorías ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  selectedCategory === cat.id
                    ? "bg-[#0B3D91] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <span>{cat.emoji}</span> {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* ── Más populares ── */}
        {selectedCategory === "all" && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Star size={15} className="text-amber-500" />
              <h2 className="text-sm font-semibold text-gray-800">Más populares</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {popular.map((r) => {
                const diff = DIFFICULTY_MAP[r.difficulty] ?? DIFFICULTY_MAP["Media"]
                const cardBg = CARD_COLORS[r.category] ?? "bg-gray-100"
                return (
                  <div key={r.id} className="bg-white border border-amber-200 rounded-2xl overflow-hidden">
                    <div className={`${cardBg} h-24 flex items-center justify-center text-5xl`}>{r.emoji}</div>
                    <div className="p-4">
                      <h3 className="text-sm font-semibold text-gray-800 mb-1">{r.title}</h3>
                      <p className="text-xs text-gray-500 mb-3 leading-relaxed">{r.description}</p>
                      <div className="flex items-center gap-2 mb-3">
                        <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${diff.bg} ${diff.text} ${diff.border}`}>{r.difficulty}</span>
                        <span className="text-[11px] text-gray-400 flex items-center gap-1"><Clock size={10} /> {r.duration}</span>
                      </div>
                      <button className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold rounded-xl transition-colors">¡Abrir!</button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* ── Todos los recursos ── */}
        <div>
          <h2 className="text-sm font-semibold text-gray-800 mb-3">
            {selectedCategory === "all"
              ? "Todos los recursos"
              : CATEGORIES.find((c) => c.id === selectedCategory)?.name}
          </h2>

          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((r) => {
                const diff   = DIFFICULTY_MAP[r.difficulty] ?? DIFFICULTY_MAP["Media"]
                const cardBg = CARD_COLORS[r.category] ?? "bg-gray-100"
                return (
                  <div key={r.id} className="bg-white border border-gray-100 rounded-2xl overflow-hidden hover:border-gray-200 transition-colors">
                    <div className={`${cardBg} h-24 flex items-center justify-center text-5xl relative`}>
                      {r.emoji}
                      {r.popular && <span className="absolute top-2 right-2 text-lg">⭐</span>}
                    </div>
                    <div className="p-4">
                      <h3 className="text-sm font-semibold text-gray-800 mb-1">{r.title}</h3>
                      <p className="text-xs text-gray-500 mb-3 leading-relaxed">{r.description}</p>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-[11px] px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded-full font-medium">{r.type}</span>
                        <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${diff.bg} ${diff.text} ${diff.border}`}>{r.difficulty}</span>
                        <span className="text-[11px] text-gray-400 flex items-center gap-1 ml-auto"><Clock size={10} /> {r.duration}</span>
                      </div>
                      <button className="w-full py-2.5 bg-[#0B3D91] hover:bg-[#0a3480] text-white text-sm font-semibold rounded-xl transition-colors">¡Explorar!</button>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="bg-white border border-gray-100 rounded-2xl py-16 flex flex-col items-center text-center">
              <div className="text-5xl mb-3">📚</div>
              <p className="text-sm font-medium text-gray-500">No hay recursos en esta categoría</p>
              <p className="text-xs text-gray-400 mt-1">Prueba seleccionando otra categoría.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
