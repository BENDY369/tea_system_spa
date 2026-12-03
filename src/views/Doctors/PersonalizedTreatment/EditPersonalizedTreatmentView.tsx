"use client"

import type React from "react"
import { useState } from "react"
import { useDispatch } from "react-redux"
import { toast } from "react-toastify"
import {
  updatePersonalizedTreatment,
  type PersonalizedTreatment,
  type SupportLevel,
  type TreatmentScheduleItem,
} from "../../../store/slices/personalizedTreatmentSlice"
import {
  SOCIAL_COMMUNICATION_LEVELS,
  RESTRICTED_BEHAVIORS_LEVELS,
  SENSORY_PROFILE_OPTIONS,
  SESSION_FREQUENCY_OPTIONS,
} from "./diagnosisConstants"
import { LevelSelector } from "./LevelSelector"
import { ScheduleEditor } from "./ScheduleEditor"
import { generateSuggestedSchedule, estimateDurationWeeks } from "./scheduleGenerator"
import { X, Stethoscope, Plus, Trash2, ChevronRight, ChevronLeft, Check } from "lucide-react"

interface EditPersonalizedTreatmentViewProps {
  treatment: PersonalizedTreatment
  onClose: () => void
}

const INPUT_CLS = "w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300 bg-white"

export const EditPersonalizedTreatmentView = ({ treatment, onClose }: EditPersonalizedTreatmentViewProps) => {
  const dispatch = useDispatch()

  const [step, setStep] = useState<1 | 2 | 3>(1)

  // ── Paso 1: Diagnóstico ──
  const [socialCommunicationLevel, setSocialCommunicationLevel] = useState<SupportLevel>(treatment.diagnosis.socialCommunicationLevel)
  const [restrictedBehaviorsLevel, setRestrictedBehaviorsLevel] = useState<SupportLevel>(treatment.diagnosis.restrictedBehaviorsLevel)
  const [sensoryProfile, setSensoryProfile] = useState<string[]>(treatment.diagnosis.sensoryProfile)
  const [diagnosisDate, setDiagnosisDate] = useState(treatment.diagnosis.diagnosisDate)
  const [diagnosingProfessional, setDiagnosingProfessional] = useState(treatment.diagnosis.diagnosingProfessional)
  const [observations, setObservations] = useState(treatment.diagnosis.observations)

  // ── Paso 2: Plan de tratamiento ──
  const [title, setTitle] = useState(treatment.title)
  const [description, setDescription] = useState(treatment.description)
  const [goals, setGoals] = useState<string[]>(treatment.goals.length ? treatment.goals : [""])
  const [strategies, setStrategies] = useState<string[]>(treatment.strategies.length ? treatment.strategies : [""])
  const [sessionFrequency, setSessionFrequency] = useState(treatment.sessionFrequency)
  const [startDate, setStartDate] = useState(treatment.startDate)
  const [status, setStatus] = useState<PersonalizedTreatment["status"]>(treatment.status)

  // ── Paso 3: Cronograma ──
  const [schedule, setSchedule] = useState<TreatmentScheduleItem[]>(
    treatment.schedule?.length ? treatment.schedule : []
  )
  const [durationWeeks, setDurationWeeks] = useState(treatment.durationWeeks ?? estimateDurationWeeks(treatment.goals))

  const toggleSensory = (item: string) =>
    setSensoryProfile((prev) => (prev.includes(item) ? prev.filter((s) => s !== item) : [...prev, item]))

  const addGoal    = () => setGoals((prev) => [...prev, ""])
  const removeGoal = (i: number) => setGoals((prev) => prev.filter((_, j) => j !== i))
  const updateGoal = (i: number, val: string) => setGoals((prev) => prev.map((g, j) => (j === i ? val : g)))

  const addStrategy    = () => setStrategies((prev) => [...prev, ""])
  const removeStrategy = (i: number) => setStrategies((prev) => prev.filter((_, j) => j !== i))
  const updateStrategy = (i: number, val: string) => setStrategies((prev) => prev.map((s, j) => (j === i ? val : s)))

  // ── Cronograma (paso 3) ──
  const addScheduleItem = () =>
    setSchedule((prev) => [
      ...prev,
      { id: `sch-${Date.now()}-${prev.length}`, day: "Lunes", time: "16:00", activity: "", durationMinutes: 45 },
    ])
  const removeScheduleItem = (id: string) => setSchedule((prev) => prev.filter((item) => item.id !== id))
  const updateScheduleItem = (id: string, changes: Partial<TreatmentScheduleItem>) =>
    setSchedule((prev) => prev.map((item) => (item.id === id ? { ...item, ...changes } : item)))
  const regenerateSchedule = () => setSchedule(generateSuggestedSchedule(sessionFrequency, strategies, goals))

  const handleNext = () => {
    if (!diagnosingProfessional.trim()) {
      toast.error("Indica el profesional que realiza el diagnóstico")
      return
    }
    setStep(2)
  }

  const handleNextToSchedule = () => {
    if (!title.trim()) {
      toast.error("El título del tratamiento es obligatorio")
      return
    }
    // Si el tratamiento aún no tenía cronograma (planes creados antes de esta
    // función), se genera uno sugerido al llegar a este paso.
    if (schedule.length === 0) {
      setSchedule(generateSuggestedSchedule(sessionFrequency, strategies, goals))
    }
    setStep(3)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const validSchedule = schedule.filter((item) => item.activity.trim() !== "")
    if (validSchedule.length === 0) {
      toast.error("Agrega al menos una actividad al cronograma")
      return
    }

    const updated: PersonalizedTreatment = {
      ...treatment,
      diagnosis: {
        socialCommunicationLevel,
        restrictedBehaviorsLevel,
        sensoryProfile,
        diagnosisDate,
        diagnosingProfessional,
        observations,
      },
      title,
      description,
      goals: goals.filter((g) => g.trim() !== ""),
      strategies: strategies.filter((s) => s.trim() !== ""),
      sessionFrequency,
      startDate,
      schedule: validSchedule,
      durationWeeks,
      status,
      updatedAt: new Date().toISOString(),
    }

    dispatch(updatePersonalizedTreatment(updated))
    toast.success("Tratamiento personalizado actualizado")
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <Stethoscope size={15} className="text-[#0B3D91]" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Editar tratamiento · {treatment.patientName}</h2>
              <p className="text-xs text-gray-400">
                Paso {step} de 3 · {step === 1 ? "Diagnóstico TEA" : step === 2 ? "Plan de tratamiento" : "Cronograma"}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Progreso de pasos */}
        <div className="flex items-center gap-2 px-6 pt-4">
          <div className={`flex-1 h-1.5 rounded-full ${step >= 1 ? "bg-[#0B3D91]" : "bg-gray-100"}`} />
          <div className={`flex-1 h-1.5 rounded-full ${step >= 2 ? "bg-[#0B3D91]" : "bg-gray-100"}`} />
          <div className={`flex-1 h-1.5 rounded-full ${step >= 3 ? "bg-[#0B3D91]" : "bg-gray-100"}`} />
        </div>

        {/* ── Paso 1: Diagnóstico ── */}
        {step === 1 && (
          <div className="px-6 py-5 space-y-5">
            <div className="bg-gray-50 border border-gray-100 rounded-lg p-3 text-xs text-gray-600">
              Paciente: <span className="font-medium text-gray-800">{treatment.patientName}</span> ({treatment.patientAge} años) — el paciente no se puede cambiar al editar.
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">
                Nivel de apoyo · Comunicación social <span className="text-red-400">*</span>
              </label>
              <LevelSelector levels={SOCIAL_COMMUNICATION_LEVELS} value={socialCommunicationLevel} onChange={setSocialCommunicationLevel} />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">
                Nivel de apoyo · Conductas restringidas / repetitivas <span className="text-red-400">*</span>
              </label>
              <LevelSelector levels={RESTRICTED_BEHAVIORS_LEVELS} value={restrictedBehaviorsLevel} onChange={setRestrictedBehaviorsLevel} />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">Perfil sensorial</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SENSORY_PROFILE_OPTIONS.map((item) => (
                  <label key={item} className="flex items-center gap-2 text-xs text-gray-600 p-2 border border-gray-100 rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={sensoryProfile.includes(item)}
                      onChange={() => toggleSensory(item)}
                      className="accent-[#0B3D91]"
                    />
                    {item}
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Fecha de diagnóstico</label>
                <input type="date" value={diagnosisDate} onChange={(e) => setDiagnosisDate(e.target.value)} className={INPUT_CLS} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Profesional que diagnostica <span className="text-red-400">*</span></label>
                <input type="text" value={diagnosingProfessional} onChange={(e) => setDiagnosingProfessional(e.target.value)} placeholder="Nombre del profesional" className={INPUT_CLS} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Observaciones clínicas</label>
              <textarea value={observations} onChange={(e) => setObservations(e.target.value)} rows={3} placeholder="Observaciones relevantes del diagnóstico..." className={`${INPUT_CLS} resize-none`} />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
              <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
                Cancelar
              </button>
              <button type="button" onClick={handleNext} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#0a3480] rounded-lg transition-colors">
                Continuar <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* ── Paso 2: Plan de tratamiento ── */}
        {step === 2 && (
          <div className="px-6 py-5 space-y-5">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Título del tratamiento <span className="text-red-400">*</span></label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT_CLS} required />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Descripción</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className={`${INPUT_CLS} resize-none`} />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">Objetivos terapéuticos</label>
              <div className="space-y-2">
                {goals.map((g, i) => (
                  <div key={i} className="flex gap-2">
                    <input type="text" value={g} onChange={(e) => updateGoal(i, e.target.value)} placeholder={`Objetivo ${i + 1}`} className={`${INPUT_CLS} flex-1`} />
                    {goals.length > 1 && (
                      <button type="button" onClick={() => removeGoal(i)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" onClick={addGoal} className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#0B3D91] hover:underline">
                <Plus size={12} /> Agregar objetivo
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">Estrategias de intervención</label>
              <div className="space-y-2">
                {strategies.map((s, i) => (
                  <div key={i} className="flex gap-2">
                    <input type="text" value={s} onChange={(e) => updateStrategy(i, e.target.value)} placeholder={`Estrategia ${i + 1}`} className={`${INPUT_CLS} flex-1`} />
                    {strategies.length > 1 && (
                      <button type="button" onClick={() => removeStrategy(i)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" onClick={addStrategy} className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#0B3D91] hover:underline">
                <Plus size={12} /> Agregar estrategia
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Frecuencia de sesiones</label>
                <select value={sessionFrequency} onChange={(e) => setSessionFrequency(e.target.value)} className={INPUT_CLS}>
                  {SESSION_FREQUENCY_OPTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Fecha de inicio</label>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={INPUT_CLS} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Estado</label>
                <select value={status} onChange={(e) => setStatus(e.target.value as PersonalizedTreatment["status"])} className={INPUT_CLS}>
                  <option value="active">Activo</option>
                  <option value="paused">Pausado</option>
                  <option value="completed">Completado</option>
                </select>
              </div>
            </div>

            <div className="flex justify-between gap-3 pt-3 border-t border-gray-100">
              <button type="button" onClick={() => setStep(1)} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
                <ChevronLeft size={14} /> Atrás
              </button>
              <button type="button" onClick={handleNextToSchedule} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#0a3480] rounded-lg transition-colors">
                Continuar <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* ── Paso 3: Cronograma ── */}
        {step === 3 && (
          <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
            <ScheduleEditor
              schedule={schedule}
              durationWeeks={durationWeeks}
              onAddItem={addScheduleItem}
              onRemoveItem={removeScheduleItem}
              onUpdateItem={updateScheduleItem}
              onRegenerate={regenerateSchedule}
              onDurationWeeksChange={setDurationWeeks}
            />

            <div className="flex justify-between gap-3 pt-3 border-t border-gray-100">
              <button type="button" onClick={() => setStep(2)} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
                <ChevronLeft size={14} /> Atrás
              </button>
              <button type="submit" className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#0a3480] rounded-lg transition-colors">
                <Check size={14} /> Guardar cambios
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
