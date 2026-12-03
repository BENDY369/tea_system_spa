"use client"

import { useEffect, useRef, useState, type ComponentType } from "react"
import { GameResults } from "./GameShell"
import type { GameResult } from "./gameTypes"
import ColorGame from "./ColorGame"
import SoundGame from "./SoundGame"
import ShapeGame from "./ShapeGame"
import SizeGame from "./SizeGame"
import PatternGame from "./PatternGame"
import RhythmGame from "./RhythmGame"
import FindObjectGame from "./FindObjectGame"
import SortGame from "./SortGame"
import MemoryGame from "./MemoryGame"
import { EmotionGame, SensoryGame, VisualCommGame, SocialStoryGame } from "./QuizGames"
import TurnGame from "./TurnGame"
import AttentionGame from "./AttentionGame"

export type GameKey = "color" | "sound" | "shape" | "size" | "pattern" | "rhythm" | "find" | "sort" | "memory" | "emotions" | "turns" | "sensory" | "visualcomm" | "stories" | "attention"

const GAMES: Record<GameKey, ComponentType<{ onFinish: (r: GameResult) => void; onExit: () => void }>> = {
  color: ColorGame,
  sound: SoundGame,
  shape: ShapeGame,
  size: SizeGame,
  pattern: PatternGame,
  rhythm: RhythmGame,
  find: FindObjectGame,
  sort: SortGame,
  memory: MemoryGame,
  emotions: EmotionGame,
  turns: TurnGame,
  sensory: SensoryGame,
  visualcomm: VisualCommGame,
  stories: SocialStoryGame,
  attention: AttentionGame,
}

interface Props {
  gameKey: GameKey
  points: number
  onClose: () => void
  /** Se llama al guardar el resultado de la actividad */
  onComplete: (result: GameResult) => void
  /** Se llama al pulsar «Descargar reporte» en la pantalla de resultados */
  onDownloadReport?: (result: GameResult) => void
}

export const ActivityPlayer = ({ gameKey, points, onClose, onComplete, onDownloadReport }: Props) => {
  const [result, setResult] = useState<GameResult | null>(null)
  const [runId, setRunId] = useState(0)
  const Game = GAMES[gameKey]
  const startedAt = useRef(Date.now())

  // Reinicia el cronómetro en cada intento
  useEffect(() => {
    startedAt.current = Date.now()
  }, [runId])

  const handleFinish = (r: GameResult) =>
    setResult({ ...r, durationSec: Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)) })

  // Cerrar con la tecla Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {result ? (
          <GameResults
            result={result}
            points={points}
            onRetry={() => {
              setResult(null)
              setRunId((n) => n + 1)
            }}
            onClose={() => onComplete(result)}
            onDownload={onDownloadReport ? () => onDownloadReport(result) : undefined}
          />
        ) : (
          <Game key={runId} onFinish={handleFinish} onExit={onClose} />
        )}
      </div>
    </div>
  )
}
