"use client"

import type { ReactNode } from "react"
import { X, Star, RotateCcw, ArrowRight, FileDown } from "lucide-react"
import type { GameResult } from "./gameTypes"

interface ShellProps {
  title: string
  subtitle: string
  emoji: string
  round: number
  totalRounds: number
  onExit: () => void
  children: ReactNode
}

/** Marco común de todos los juegos: cabecera, progreso y contenido */
export const GameShell = ({
  title,
  subtitle,
  emoji,
  round,
  totalRounds,
  onExit,
  children,
}: ShellProps) => {
  const pct = Math.min(100, Math.round((round / totalRounds) * 100))

  return (
    <div className="flex flex-col max-h-[90vh]">
      {/* Cabecera */}
      <div className="bg-[#0B3D91] px-6 py-4 flex items-center gap-3 rounded-t-3xl">
        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-xl">
          {emoji}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm leading-none truncate">{title}</p>
          <p className="text-white/50 text-xs mt-1 truncate">{subtitle}</p>
        </div>
        <button
          onClick={onExit}
          aria-label="Salir de la actividad"
          className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {/* Progreso */}
      <div className="px-6 pt-4">
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-gray-400">
            Ronda {Math.min(round, totalRounds)} de {totalRounds}
          </span>
          <span className="font-semibold text-[#0B3D91]">{pct}%</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#1D9E75] rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Contenido del juego */}
      <div className="px-6 py-6 overflow-y-auto">{children}</div>
    </div>
  )
}

/** Mensaje de acierto / error, grande y con colores suaves */
export const Feedback = ({ state }: { state: "correct" | "wrong" | null }) => {
  if (!state) return <div className="h-12" />
  const ok = state === "correct"
  return (
    <div
      role="status"
      className={`h-12 flex items-center justify-center gap-2 rounded-xl text-sm font-semibold border ${
        ok
          ? "bg-green-50 text-green-700 border-green-200"
          : "bg-amber-50 text-amber-700 border-amber-200"
      }`}
    >
      <span className="text-lg">{ok ? "🎉" : "🤔"}</span>
      {ok ? "¡Muy bien!" : "Casi. Intenta otra vez"}
    </div>
  )
}

interface ResultProps {
  result: GameResult
  points: number
  onRetry: () => void
  onClose: () => void
  /** Si se pasa, muestra el botón para descargar el reporte en PDF */
  onDownload?: () => void
}

/** Pantalla final con puntuación y estrellas */
export const GameResults = ({ result, points, onRetry, onClose, onDownload }: ResultProps) => {
  const stars = result.score >= 90 ? 3 : result.score >= 60 ? 2 : 1
  const earned = Math.round((points * result.score) / 100)

  return (
    <div className="px-8 py-10 text-center">
      <div className="text-6xl mb-3">{result.score >= 60 ? "🏆" : "💪"}</div>
      <h3 className="text-lg font-bold text-gray-800">
        {result.score >= 90
          ? "¡Excelente trabajo!"
          : result.score >= 60
          ? "¡Buen trabajo!"
          : "¡Sigue practicando!"}
      </h3>
      <p className="text-sm text-gray-500 mt-1">
        {result.detail ?? `Acertaste ${result.correct} de ${result.total} a la primera`}
      </p>

      <div className="flex justify-center gap-1.5 my-5">
        {[1, 2, 3].map((n) => (
          <Star
            key={n}
            size={32}
            className={n <= stars ? "text-amber-400 fill-amber-400" : "text-gray-200 fill-gray-200"}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-[#F0F4FF] border border-blue-100 rounded-2xl p-4">
          <p className="text-2xl font-bold text-[#0B3D91]">{result.score}%</p>
          <p className="text-xs text-gray-500 mt-0.5">Puntuación</p>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
          <p className="text-2xl font-bold text-amber-600">+{earned}</p>
          <p className="text-xs text-gray-500 mt-0.5">Puntos ganados</p>
        </div>
      </div>

      {onDownload && (
        <button
          onClick={onDownload}
          className="w-full mb-3 py-3 rounded-xl text-sm font-semibold bg-[#F0F4FF] text-[#0B3D91] border border-blue-100 hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
        >
          <FileDown size={16} /> Descargar reporte PDF
        </button>
      )}

      <div className="flex gap-3">
        <button
          onClick={onRetry}
          className="flex-1 py-3 rounded-xl text-sm font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
        >
          <RotateCcw size={15} /> Repetir
        </button>
        <button
          onClick={onClose}
          className="flex-1 py-3 rounded-xl text-sm font-semibold bg-[#1D9E75] text-white hover:bg-[#187d5e] transition-colors flex items-center justify-center gap-2"
        >
          Guardar <ArrowRight size={15} />
        </button>
      </div>
    </div>
  )
}
