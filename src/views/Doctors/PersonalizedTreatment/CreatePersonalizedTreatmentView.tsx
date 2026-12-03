"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { toast } from "react-toastify"
import type { RootState } from "../../../store/store"
import { setPatients } from "../../../store/slices/patientSlice"
import { initialPatientsData } from "../../../utils/data/other"
import {
  addPersonalizedTreatment,
  type PersonalizedTreatment,
  type SupportLevel,
  type TreatmentScheduleItem,
} from "../../../store/slices/personalizedTreatmentSlice"
import { useAuth } from "../../../context/AuthContext"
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
import { todayLocal } from "../../../utils/dates"

interface CreatePersonalizedTreatmentViewProps {
  onClose: () => void
}

const INPUT_CLS = "w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300 bg-white"

export const CreatePersonalizedTreatmentView = ({ onClose }: CreatePersonalizedTreatmentViewProps) => {
  const dispatch = useDispatch()
  const { user } = useAuth()
  const { patients } = useSelector((state: RootState) => state.patients)

  const [step, setStep] = useState<1 | 2 | 3>(1)

  // ── Paso 1: Diagnóstico ──
  const [patientId, setPatientId] = useState("")
  const [socialCommunicationLevel, setSocialCommunicationLevel] = useState<SupportLevel>(1)
  const [restrictedBehaviorsLevel, setRestrictedBehaviorsLevel] = useState<SupportLevel>(1)
  const [sensoryProfile, setSensoryProfile] = useState<string[]>([])
  const [diagnosisDate, setDiagnosisDate] = useState(todayLocal())
  const [diagnosingProfessional, setDiagnosingProfessional] = useState(user?.name && user.name !== "string" ? user.name : "")
  const [observations, setObservations] = useState("")

  // ── Paso 2: Plan de tratamiento ──
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [goals, setGoals] = useState<string[]>([""])
  const [strategies, setStrategies] = useState<string[]>([""])
  const [sessionFrequency, setSessionFrequency] = useState(SESSION_FREQUENCY_OPTIONS[0])
  const [startDate, setStartDate] = useState(todayLocal())

  // ── Paso 3: Cronograma ──
  const [schedule, setSchedule] = useState<TreatmentScheduleItem[]>([])
  const [durationWeeks, setDurationWeeks] = useState(8)
  const [scheduleTouched, setScheduleTouched] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem("patients")
    if (saved) {
      dispatch(setPatients(JSON.parse(saved)))
    } else {
      dispatch(setPatients(initialPatientsData))
      localStorage.setItem("patients", JSON.stringify(initialPatientsData))
    }
  }, [dispatch])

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
  const regenerateSchedule = () => {
    setSchedule(generateSuggestedSchedule(sessionFrequency, strategies, goals))
    setScheduleTouched(true)
  }

  const selectedPatient = patients.find((p) => p.id === patientId)

  const handleNext = () => {
    if (!patientId) {
      toast.error("Selecciona un paciente")
      return
    }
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
    // Genera el cronograma sugerido automáticamente la primera vez que se llega
    // a este paso, a partir de la frecuencia de sesiones y las estrategias/objetivos.
    if (!scheduleTouched) {
      setSchedule(generateSuggestedSchedule(sessionFrequency, strategies, goals))
      setDurationWeeks(estimateDurationWeeks(goals))
      setScheduleTouched(true)
    }
    setStep(3)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPatient) {
      toast.error("Selecciona un paciente válido")
      return
    }
    const validSchedule = schedule.filter((item) => item.activity.trim() !== "")
    if (validSchedule.length === 0) {
      toast.error("Agrega al menos una actividad al cronograma")
      return
    }

    const newTreatment: PersonalizedTreatment = {
      id: `ptx-${Date.now()}`,
      patientId: selectedPatient.id,
      patientName: `${selectedPatient.firstName} ${selectedPatient.lastName}`,
      patientAge: selectedPatient.age,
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
      status: "active",
      doctorName: diagnosingProfessional,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    dispatch(addPersonalizedTreatment(newTreatment))
    toast.success("Tratamiento personalizado creado exitosamente")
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
              <h2 className="text-base font-semibold text-gray-900">Tratamiento personalizado</h2>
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
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Paciente <span className="text-red-400">*</span></label>
              <select value={patientId} onChange={(e) => setPatientId(e.target.value)} className={INPUT_CLS}>
                <option value="">Selecciona un paciente...</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>{p.firstName} {p.lastName} · {p.age} años</option>
                ))}
              </select>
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
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-800">
              Paciente: <span className="font-medium">{selectedPatient?.firstName} {selectedPatient?.lastName}</span> · Nivel comunicación social {socialCommunicationLevel} · Nivel conductas {restrictedBehaviorsLevel}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Título del tratamiento <span className="text-red-400">*</span></label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ej: Plan de intervención en comunicación funcional" className={INPUT_CLS} required />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Descripción</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="Descripción general del enfoque terapéutico..." className={`${INPUT_CLS} resize-none`} />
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                <Check size={14} /> Crear tratamiento personalizado
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
