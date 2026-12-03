"use client"

import type { SupportLevel } from "../../../store/slices/personalizedTreatmentSlice"

interface LevelOption {
  label: string
  description: string
}

interface LevelSelectorProps {
  levels: Record<SupportLevel, LevelOption>
  value: SupportLevel
  onChange: (level: SupportLevel) => void
}

export const LevelSelector = ({ levels, value, onChange }: LevelSelectorProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
      {([1, 2, 3] as SupportLevel[]).map((level) => {
        const opt = levels[level]
        const active = value === level
        return (
          <button
            key={level}
            type="button"
            onClick={() => onChange(level)}
            className={`text-left p-3 rounded-lg border transition-colors ${
              active
                ? "border-[#0B3D91] bg-blue-50 ring-2 ring-blue-100"
                : "border-gray-200 bg-white hover:border-gray-300"
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 ${
                  active ? "border-[#0B3D91] bg-[#0B3D91]" : "border-gray-300"
                }`}
              >
                {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
              </span>
              <p className={`text-xs font-semibold ${active ? "text-[#0B3D91]" : "text-gray-700"}`}>{opt.label}</p>
            </div>
            <p className="text-[11px] text-gray-500 leading-snug">{opt.description}</p>
          </button>
        )
      })}
    </div>
  )
}
