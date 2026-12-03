"use client"

import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, Clock, CalendarDays } from "lucide-react"
import type { TreatmentScheduleItem } from "../../store/slices/personalizedTreatmentSlice"
import { addWeeksToDate, parseLocalDate, JS_DAY_TO_WEEKDAY } from "../Doctors/PersonalizedTreatment/scheduleGenerator"

interface TreatmentCalendarProps {
  schedule: TreatmentScheduleItem[]
  startDate: string
  durationWeeks: number
}

const MONTH_NAMES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
]
const WEEKDAY_HEADERS = ["L", "M", "X", "J", "V", "S", "D"]

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

export default function TreatmentCalendar({ schedule, startDate, durationWeeks }: TreatmentCalendarProps) {
  const start = useMemo(() => (startDate ? parseLocalDate(startDate) : new Date()), [startDate])
  const end = useMemo(
    () => (startDate && durationWeeks ? parseLocalDate(addWeeksToDate(startDate, durationWeeks)) : start),
    [startDate, durationWeeks, start],
  )

  const today = new Date()
  const initialMonth = today >= start && today <= end ? today : start

  const [viewMonth, setViewMonth] = useState(new Date(initialMonth.getFullYear(), initialMonth.getMonth(), 1))
  const [selectedDate, setSelectedDate] = useState<Date>(
    today >= start && today <= end ? today : start,
  )

  // Actividades que caen en una fecha concreta: el día de la semana de la
  // fecha coincide con alguna del cronograma y la fecha está dentro del
  // rango de duración del tratamiento.
  const getActivitiesFor = (date: Date): TreatmentScheduleItem[] => {
    if (date < stripTime(start) || date > stripTime(end)) return []
    const weekday = JS_DAY_TO_WEEKDAY[date.getDay()]
    return schedule
      .filter((item) => item.day === weekday)
      .sort((a, b) => a.time.localeCompare(b.time))
  }

  const year = viewMonth.getFullYear()
  const month = viewMonth.getMonth()
  const firstOfMonth = new Date(year, month, 1)
  const leadingBlanks = (firstOfMonth.getDay() + 6) % 7 // semana empieza en lunes
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells: (Date | null)[] = [
    ...Array(leadingBlanks).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ]

  const changeMonth = (delta: number) => setViewMonth(new Date(year, month + delta, 1))

  const selectedActivities = getActivitiesFor(selectedDate)

  return (
    <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <CalendarDays size={13} className="text-[#0B3D91]" />
        <p className="text-xs font-semibold text-gray-700">Calendario del tratamiento</p>
      </div>

      <div className="bg-white border border-gray-100 rounded-lg p-3">
        {/* Cabecera mes */}
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Mes anterior"
          >
            <ChevronLeft size={14} />
          </button>
          <p className="text-xs font-semibold text-gray-800">
            {MONTH_NAMES[month]} {year}
          </p>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Mes siguiente"
          >
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Días de la semana */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {WEEKDAY_HEADERS.map((d) => (
            <div key={d} className="text-center text-[10px] font-medium text-gray-400 py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Celdas del mes */}
        <div className="grid grid-cols-7 gap-1">
          {cells.map((date, i) => {
            if (!date) return <div key={`blank-${i}`} />

            const activities = getActivitiesFor(date)
            const hasSession = activities.length > 0
            const isSelected = sameDay(date, selectedDate)
            const isToday = sameDay(date, today)
            const inRange = date >= stripTime(start) && date <= stripTime(end)

            return (
              <button
                key={date.toISOString()}
                type="button"
                onClick={() => setSelectedDate(date)}
                disabled={!inRange && !hasSession}
                className={`relative aspect-square rounded-lg text-[11px] flex flex-col items-center justify-center transition-colors
                  ${isSelected ? "bg-[#0B3D91] text-white font-semibold" : hasSession ? "bg-blue-50 text-[#0B3D91] font-medium hover:bg-blue-100" : "text-gray-500 hover:bg-gray-50"}
                  ${!inRange && !hasSession ? "text-gray-300" : ""}
                  ${isToday && !isSelected ? "ring-1 ring-[#0B3D91]" : ""}
                `}
              >
                {date.getDate()}
                {hasSession && !isSelected && (
                  <span className="absolute bottom-1 w-1 h-1 rounded-full bg-[#0B3D91]" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Actividades del día seleccionado */}
      <div className="mt-3">
        <p className="text-[11px] font-medium text-gray-500 mb-2">
          {selectedDate.toLocaleDateString("es-BO", { weekday: "long", day: "numeric", month: "long" })}
        </p>
        {selectedActivities.length > 0 ? (
          <div className="space-y-1.5">
            {selectedActivities.map((item) => (
              <div key={item.id} className="flex items-center gap-2.5 bg-white border border-gray-100 rounded-lg p-2.5">
                <span className="text-[11px] font-semibold text-[#0B3D91] bg-blue-50 rounded-md px-2 py-1 flex items-center gap-1 flex-shrink-0">
                  <Clock size={10} /> {item.time}
                </span>
                <p className="text-xs text-gray-700 flex-1 min-w-0">{item.activity}</p>
                <span className="text-[11px] text-gray-400 flex-shrink-0">{item.durationMinutes} min</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-400 bg-white border border-dashed border-gray-200 rounded-lg p-3 text-center">
            Sin actividades programadas este día.
          </p>
        )}
      </div>
    </div>
  )
}

function stripTime(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}
