"use client"

import type { TreatmentScheduleItem, WeekDay } from "../../../store/slices/personalizedTreatmentSlice"
import { WEEK_DAYS } from "./scheduleGenerator"
import { Plus, Trash2, RefreshCw, CalendarClock, Clock3 } from "lucide-react"

interface ScheduleEditorProps {
  schedule: TreatmentScheduleItem[]
  durationWeeks: number
  onAddItem: () => void
  onRemoveItem: (id: string) => void
  onUpdateItem: (id: string, changes: Partial<TreatmentScheduleItem>) => void
  onRegenerate: () => void
  onDurationWeeksChange: (weeks: number) => void
}

const SELECT_CLS = "px-2 py-1.5 text-xs border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 bg-white"
const INPUT_CLS_SM = "px-2 py-1.5 text-xs border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 bg-white"

export const ScheduleEditor = ({
  schedule,
  durationWeeks,
  onAddItem,
  onRemoveItem,
  onUpdateItem,
  onRegenerate,
  onDurationWeeksChange,
}: ScheduleEditorProps) => {
  return (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-800 flex items-start gap-2">
        <CalendarClock size={14} className="flex-shrink-0 mt-0.5" />
        <span>
          Este cronograma se generó automáticamente según la frecuencia de sesiones y las estrategias definidas.
          Ajusta día, hora y duración de cada actividad; el paciente verá exactamente este horario en su vista de tratamiento.
        </span>
      </div>

      <div className="flex items-center justify-between">
        <label className="block text-xs font-medium text-gray-600">Actividades programadas</label>
        <button
          type="button"
          onClick={onRegenerate}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0B3D91] hover:underline"
        >
          <RefreshCw size={12} /> Regenerar sugerencia
        </button>
      </div>

      <div className="space-y-2">
        {schedule.length === 0 && (
          <p className="text-xs text-gray-400 border border-dashed border-gray-200 rounded-lg p-4 text-center">
            Aún no hay actividades en el cronograma. Agrega al menos una.
          </p>
        )}

        {schedule.map((item) => (
          <div key={item.id} className="border border-gray-100 rounded-lg p-3 space-y-2 bg-white">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <label className="block text-[10px] text-gray-400 mb-1">Día</label>
                <select
                  value={item.day}
                  onChange={(e) => onUpdateItem(item.id, { day: e.target.value as WeekDay })}
                  className={`${SELECT_CLS} w-full`}
                >
                  {WEEK_DAYS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-gray-400 mb-1">Hora</label>
                <input
                  type="time"
                  value={item.time}
                  onChange={(e) => onUpdateItem(item.id, { time: e.target.value })}
                  className={`${INPUT_CLS_SM} w-full`}
                />
              </div>
              <div>
                <label className="block text-[10px] text-gray-400 mb-1">Duración (min)</label>
                <input
                  type="number"
                  min={5}
                  step={5}
                  value={item.durationMinutes}
                  onChange={(e) => onUpdateItem(item.id, { durationMinutes: Number(e.target.value) || 0 })}
                  className={`${INPUT_CLS_SM} w-full`}
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.id)}
                  className="w-full inline-flex items-center justify-center gap-1 p-1.5 text-xs text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={13} /> Quitar
                </button>
              </div>
            </div>
            <div>
              <label className="block text-[10px] text-gray-400 mb-1">Actividad a cumplir</label>
              <input
                type="text"
                value={item.activity}
                onChange={(e) => onUpdateItem(item.id, { activity: e.target.value })}
                placeholder="Ej: Ejercicios de comunicación funcional"
                className={`${INPUT_CLS_SM} w-full`}
              />
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onAddItem}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0B3D91] hover:underline"
      >
        <Plus size={12} /> Agregar actividad al cronograma
      </button>

      <div className="pt-2 border-t border-gray-100">
        <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1.5">
          <Clock3 size={13} className="text-gray-400" /> Duración total del tratamiento (semanas)
        </label>
        <input
          type="number"
          min={1}
          max={104}
          value={durationWeeks}
          onChange={(e) => onDurationWeeksChange(Number(e.target.value) || 1)}
          className={`${INPUT_CLS_SM} w-32`}
        />
        <p className="text-[11px] text-gray-400 mt-1">
          El paciente verá esta duración y la fecha estimada de finalización en su cronograma.
        </p>
      </div>
    </div>
  )
}
