"use client"

import { QuizGame, type QuizItem } from "./QuizGame"
import type { GameProps } from "./gameTypes"

const EMOTIONS: QuizItem[] = [
  { visual: "😊", prompt: "¿Cómo se siente?", options: ["Feliz", "Triste", "Enojado", "Asustado"], answer: "Feliz" },
  { visual: "😢", prompt: "¿Cómo se siente?", options: ["Feliz", "Triste", "Sorprendido", "Enojado"], answer: "Triste" },
  { visual: "😠", prompt: "¿Cómo se siente?", options: ["Enojado", "Feliz", "Cansado", "Triste"], answer: "Enojado" },
  { visual: "😨", prompt: "¿Cómo se siente?", options: ["Asustado", "Feliz", "Enojado", "Cansado"], answer: "Asustado" },
  { visual: "😮", prompt: "¿Cómo se siente?", options: ["Sorprendido", "Triste", "Enojado", "Feliz"], answer: "Sorprendido" },
  { visual: "😴", prompt: "¿Cómo se siente?", options: ["Cansado", "Asustado", "Enojado", "Sorprendido"], answer: "Cansado" },
  { visual: "🎂", prompt: "Es tu cumpleaños y te dan un pastel. ¿Cómo te sientes?", options: ["Feliz", "Triste", "Enojado", "Asustado"], answer: "Feliz" },
  { visual: "🧸", prompt: "Se te rompió tu juguete favorito. ¿Cómo te sientes?", options: ["Triste", "Feliz", "Sorprendido", "Cansado"], answer: "Triste" },
]

const SENSORY: QuizItem[] = [
  { visual: "🧊", prompt: "¿Qué sentirías al tocarlo?", options: ["Frío", "Caliente", "Peludo", "Pegajoso"], answer: "Frío" },
  { visual: "☕", prompt: "¿Qué sentirías al tocarlo?", options: ["Caliente", "Frío", "Suave", "Áspero"], answer: "Caliente" },
  { visual: "🧶", prompt: "¿Qué sentirías al tocarlo?", options: ["Suave", "Duro", "Áspero", "Mojado"], answer: "Suave" },
  { visual: "🌵", prompt: "¿Qué sentirías al tocarlo?", options: ["Punzante", "Suave", "Mojado", "Caliente"], answer: "Punzante" },
  { visual: "🪨", prompt: "¿Qué sentirías al tocarlo?", options: ["Duro", "Suave", "Mojado", "Esponjoso"], answer: "Duro" },
  { visual: "🍯", prompt: "¿Qué sentirías al tocarlo?", options: ["Pegajoso", "Seco", "Frío", "Punzante"], answer: "Pegajoso" },
  { visual: "🔔", prompt: "¿Qué sentido usas para percibirlo? (suena fuerte)", options: ["Oído", "Gusto", "Olfato", "Tacto"], answer: "Oído" },
  { visual: "🌹", prompt: "¿Qué sentido usas para percibir su aroma?", options: ["Olfato", "Vista", "Oído", "Gusto"], answer: "Olfato" },
]

const PICTOGRAMS: QuizItem[] = [
  { visual: "💧🥤", prompt: "¿Qué quiere decir este pictograma?", options: ["Tengo sed", "Tengo sueño", "Quiero jugar", "Necesito ayuda"], answer: "Tengo sed" },
  { visual: "🍎😋", prompt: "¿Qué quiere decir este pictograma?", options: ["Tengo hambre", "Estoy triste", "Quiero salir", "Tengo frío"], answer: "Tengo hambre" },
  { visual: "🚽", prompt: "¿Qué quiere decir este pictograma?", options: ["Quiero ir al baño", "Quiero comer", "Quiero dormir", "Quiero jugar"], answer: "Quiero ir al baño" },
  { visual: "🛏️😴", prompt: "¿Qué quiere decir este pictograma?", options: ["Tengo sueño", "Tengo hambre", "Quiero jugar", "Estoy feliz"], answer: "Tengo sueño" },
  { visual: "🙋‍♂️🆘", prompt: "¿Qué quiere decir este pictograma?", options: ["Necesito ayuda", "Quiero jugar", "Tengo sed", "Estoy cansado"], answer: "Necesito ayuda" },
  { visual: "⚽🧸", prompt: "¿Qué quiere decir este pictograma?", options: ["Quiero jugar", "Quiero comer", "Necesito ayuda", "Quiero ir al baño"], answer: "Quiero jugar" },
  { visual: "🧥🥶", prompt: "¿Qué quiere decir este pictograma?", options: ["Tengo frío", "Tengo calor", "Tengo hambre", "Tengo sueño"], answer: "Tengo frío" },
  { visual: "🏠👋", prompt: "¿Qué quiere decir este pictograma?", options: ["Quiero ir a casa", "Quiero jugar", "Tengo sed", "Estoy feliz"], answer: "Quiero ir a casa" },
]

const STORIES: QuizItem[] = [
  { visual: "🙋", story: "En clase, la maestra está hablando. Tengo una duda.", prompt: "¿Qué hago?", options: ["Levanto la mano", "Grito", "Me salgo del salón", "Me tapo los oídos"], answer: "Levanto la mano" },
  { visual: "🧒🧒", story: "Un compañero quiere jugar con mi juguete.", prompt: "¿Qué puedo hacer?", options: ["Compartirlo por turnos", "Quitárselo", "Esconderlo y llorar", "Ignorarlo"], answer: "Compartirlo por turnos" },
  { visual: "🍽️", story: "Es hora de comer con mi familia.", prompt: "¿Qué hago primero?", options: ["Lavarme las manos", "Correr por la casa", "Dormir", "Ver la tele"], answer: "Lavarme las manos" },
  { visual: "🚦", story: "Voy a cruzar la calle con un adulto. El semáforo está en rojo.", prompt: "¿Qué hago?", options: ["Esperar en la acera", "Cruzar corriendo", "Soltar la mano", "Jugar en la calle"], answer: "Esperar en la acera" },
  { visual: "🤝", story: "Llega un niño nuevo a mi clase y está solo.", prompt: "¿Qué puedo hacer?", options: ["Saludarlo e invitarlo a jugar", "No mirarlo", "Burlarme", "Esconderme"], answer: "Saludarlo e invitarlo a jugar" },
  { visual: "🔊", story: "Hay mucho ruido en la fiesta y me incomoda.", prompt: "¿Qué puedo hacer?", options: ["Pedir un descanso en un lugar tranquilo", "Gritar más fuerte", "Pegarle a alguien", "Romper algo"], answer: "Pedir un descanso en un lugar tranquilo" },
]

export const EmotionGame = (p: GameProps) => (
  <QuizGame {...p} title="Reconocimiento de emociones" subtitle="Habilidades sociales · Identifica cómo se siente" emoji="😊" items={EMOTIONS} />
)
export const SensoryGame = (p: GameProps) => (
  <QuizGame {...p} title="Integración sensorial" subtitle="Procesamiento sensorial · Texturas y sentidos" emoji="🎯" items={SENSORY} />
)
export const VisualCommGame = (p: GameProps) => (
  <QuizGame {...p} title="Comunicación visual" subtitle="Comunicación · Entiende los pictogramas" emoji="📱" items={PICTOGRAMS} />
)
export const SocialStoryGame = (p: GameProps) => (
  <QuizGame {...p} title="Historias sociales" subtitle="Habilidades sociales · ¿Qué haces en cada situación?" emoji="📖" items={STORIES} />
)
