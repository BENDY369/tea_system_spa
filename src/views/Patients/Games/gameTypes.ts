export interface GameResult {
  /** Porcentaje de aciertos 0-100 */
  score: number
  /** Rondas acertadas a la primera */
  correct: number
  /** Total de rondas */
  total: number
  /** Texto alternativo para la pantalla de resultados */
  detail?: string
  /** Duración de la sesión en segundos (la completa ActivityPlayer) */
  durationSec?: number
}

export interface GameProps {
  onFinish: (result: GameResult) => void
  onExit: () => void
}

/** Convierte aciertos en porcentaje redondeado */
export const toScore = (correct: number, total: number) =>
  total === 0 ? 0 : Math.round((correct / total) * 100)

/** Baraja un arreglo sin mutar el original */
export const shuffle = <T,>(arr: T[]): T[] => {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** Lee un texto en voz alta (refuerzo auditivo opcional) */
export const speak = (text: string) => {
  try {
    if (typeof window === "undefined" || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = "es-ES"
    u.rate = 0.9
    window.speechSynthesis.speak(u)
  } catch {
    /* el navegador no soporta síntesis de voz */
  }
}
