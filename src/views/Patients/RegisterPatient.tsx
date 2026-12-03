"use client"

import { useState } from "react"
import { useDispatch } from "react-redux"
import { addPatient } from "../../store/slices/patientSlice"
import { UserPlus, Phone, Mail, MapPin, Users, AlertCircle, Pill, Activity, FileText, Plus, X, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react"
import { todayLocal } from "../../utils/dates"
import { initialPatientsData } from "../../utils/data/other"
import { toast } from "react-toastify"
import { useNavigate } from "react-router-dom"
import { getSession } from "../../utils/session"
import { addDoctorPatient } from "../../utils/doctorPatients"

// ── Helpers ────────────────────────────────────────────────────────────────────

const calculateAge = (dob: string) => {
  const today = new Date(), birth = new Date(dob)
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return age
}

const INPUT_CLS = "w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300 bg-white"

// ── Componente ─────────────────────────────────────────────────────────────────

export default function RegisterPatient() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const esDoctor = getSession()?.role === "doctor"
  const [currentStep, setCurrentStep] = useState(1)

  const [patient, setPatient] = useState({
    firstName: "", lastName: "", dateOfBirth: "",
    gender: "masculino" as const,
    diagnosis: "Trastorno del Espectro Autista",
    severityLevel: 1 as const,
    contactInfo:  { phone: "", email: "", address: "" },
    familyInfo:   { primaryCaregiver: "", relationship: "", phone: "", email: "", emergencyContact: "", emergencyPhone: "" },
    medicalHistory: { allergies: [] as string[], medications: [] as string[], previousTherapies: [] as string[], notes: "" },
    assignedTherapist: "",
  })

  const [allergyInput,   setAllergyInput]   = useState("")
  const [medicationInput,setMedicationInput] = useState("")
  const [therapyInput,   setTherapyInput]   = useState("")

  const addItem = (field: "allergies" | "medications" | "previousTherapies", value: string, setter: (v: string) => void) => {
    if (!value.trim() || patient.medicalHistory[field].includes(value.trim())) return
    setPatient({ ...patient, medicalHistory: { ...patient.medicalHistory, [field]: [...patient.medicalHistory[field], value.trim()] } })
    setter("")
  }

  const removeItem = (field: "allergies" | "medications" | "previousTherapies", item: string) => {
    setPatient({ ...patient, medicalHistory: { ...patient.medicalHistory, [field]: patient.medicalHistory[field].filter((i) => i !== item) } })
  }

  const isStepValid = (step: number) => {
    if (step === 1) return !!(patient.firstName && patient.lastName && patient.dateOfBirth)
    if (step === 2) return !!(patient.contactInfo.phone && patient.contactInfo.address)
    if (step === 3) return !!(patient.familyInfo.primaryCaregiver && patient.familyInfo.relationship && patient.familyInfo.phone)
    return true
  }

  const handleSubmit = () => {
    const newPatient = {
      id: `patient-${Date.now()}`,
      ...patient,
      age: calculateAge(patient.dateOfBirth),
      currentStatus: "activo" as const,
      enrollmentDate: todayLocal(),
      lastVisit: "", nextAppointment: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    dispatch(addPatient(newPatient))
    // Si aún no hay pacientes guardados se parte de la lista inicial,
    // para no reemplazar a los pacientes existentes.
    const saved = localStorage.getItem("patients")
    const list  = saved ? JSON.parse(saved) : [...initialPatientsData]
    list.push(newPatient)
    localStorage.setItem("patients", JSON.stringify(list))
    toast.success(`Paciente ${newPatient.firstName} ${newPatient.lastName} registrado exitosamente`)
    // El terapeuta que registra al niño queda como su terapeuta asignado
    if (esDoctor) {
      addDoctorPatient(newPatient)
      navigate("/doctor/patients/list")
      return
    }
    setCurrentStep(1)
    setPatient({ firstName:"", lastName:"", dateOfBirth:"", gender:"masculino", diagnosis:"Trastorno del Espectro Autista", severityLevel:1, contactInfo:{phone:"",email:"",address:""}, familyInfo:{primaryCaregiver:"",relationship:"",phone:"",email:"",emergencyContact:"",emergencyPhone:""}, medicalHistory:{allergies:[],medications:[],previousTherapies:[],notes:""}, assignedTherapist:"" })
  }

  const STEPS = ["Información personal", "Contacto", "Familia", "Historial médico"]

  // ── Tag helper ─────────────────────────────────────────────────────────────

  const TagList = ({ items, color, onRemove }: { items: string[]; color: string; onRemove: (v: string) => void }) => (
    <div className="flex flex-wrap gap-2 mt-2">
      {items.map((item, i) => (
        <span key={i} className={`inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full border font-medium ${color}`}>
          {item}
          <button onClick={() => onRemove(item)} className="hover:opacity-70"><X size={11} /></button>
        </span>
      ))}
    </div>
  )

  const AddField = ({ value, onChange, placeholder, onAdd, onEnter }: {
    value: string; onChange: (v: string) => void; placeholder: string; onAdd: () => void; onEnter: () => void
  }) => (
    <div className="flex gap-2">
      <input
        type="text" value={value} onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onEnter()}
        placeholder={placeholder}
        className={`${INPUT_CLS} flex-1`}
      />
      <button onClick={onAdd} className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium text-[#0B3D91] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200">
        <Plus size={14} />
      </button>
    </div>
  )

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
          <UserPlus size={16} className="text-white" />
        </div>
        <div>
          <p className="text-white font-medium text-sm leading-none">Registrar nuevo paciente</p>
          <p className="text-white/50 text-xs mt-0.5">Completa la información en 4 pasos</p>
        </div>
      </div>

      <div className="px-8 py-7 max-w-3xl mx-auto space-y-5">

        {/* ── Stepper ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center gap-2">
            {STEPS.map((step, i) => {
              const n = i + 1
              const done    = n < currentStep
              const active  = n === currentStep
              return (
                <div key={n} className="flex items-center flex-1">
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
                      done   ? "bg-[#1D9E75] text-white" :
                      active ? "bg-[#0B3D91] text-white" :
                               "bg-gray-100 text-gray-400"
                    }`}>
                      {done ? <CheckCircle2 size={14} /> : n}
                    </div>
                    <span className={`text-xs font-medium hidden sm:block ${active ? "text-[#0B3D91]" : done ? "text-[#1D9E75]" : "text-gray-400"}`}>
                      {step}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-2 rounded-full ${n < currentStep ? "bg-[#1D9E75]" : "bg-gray-100"}`} />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* ── Contenido del paso ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-6">

          {/* Paso 1: Información personal */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest mb-4">información personal</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Nombres <span className="text-red-400">*</span></label>
                  <input type="text" value={patient.firstName} onChange={(e) => setPatient({...patient, firstName: e.target.value})} className={INPUT_CLS} placeholder="Ej. Juan" required />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Apellidos <span className="text-red-400">*</span></label>
                  <input type="text" value={patient.lastName} onChange={(e) => setPatient({...patient, lastName: e.target.value})} className={INPUT_CLS} placeholder="Ej. Pérez García" required />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Fecha de nacimiento <span className="text-red-400">*</span></label>
                  <input type="date" value={patient.dateOfBirth} onChange={(e) => setPatient({...patient, dateOfBirth: e.target.value})} className={INPUT_CLS} required />
                  {patient.dateOfBirth && <p className="text-xs text-gray-400 mt-1">Edad: {calculateAge(patient.dateOfBirth)} años</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Género</label>
                  <select value={patient.gender} onChange={(e) => setPatient({...patient, gender: e.target.value as any})} className={INPUT_CLS}>
                    <option value="masculino">Masculino</option>
                    <option value="femenino">Femenino</option>
                    <option value="otro">Otro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Diagnóstico</label>
                  <input type="text" value={patient.diagnosis} onChange={(e) => setPatient({...patient, diagnosis: e.target.value})} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Nivel de severidad</label>
                  <select value={patient.severityLevel} onChange={(e) => setPatient({...patient, severityLevel: parseInt(e.target.value) as any})} className={INPUT_CLS}>
                    <option value={1}>Nivel 1 — Requiere apoyo</option>
                    <option value={2}>Nivel 2 — Requiere apoyo sustancial</option>
                    <option value={3}>Nivel 3 — Requiere apoyo muy sustancial</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Paso 2: Contacto */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest mb-4">información de contacto</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1"><Phone size={11} /> Teléfono <span className="text-red-400">*</span></label>
                  <input type="tel" value={patient.contactInfo.phone} onChange={(e) => setPatient({...patient, contactInfo:{...patient.contactInfo, phone: e.target.value}})} placeholder="+591 70123456" className={INPUT_CLS} required />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1"><Mail size={11} /> Email</label>
                  <input type="email" value={patient.contactInfo.email} onChange={(e) => setPatient({...patient, contactInfo:{...patient.contactInfo, email: e.target.value}})} placeholder="email@ejemplo.com" className={INPUT_CLS} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1"><MapPin size={11} /> Dirección <span className="text-red-400">*</span></label>
                  <textarea value={patient.contactInfo.address} onChange={(e) => setPatient({...patient, contactInfo:{...patient.contactInfo, address: e.target.value}})} rows={3} placeholder="Dirección completa..." className={`${INPUT_CLS} resize-none`} required />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Terapeuta asignado</label>
                  <select value={patient.assignedTherapist} onChange={(e) => setPatient({...patient, assignedTherapist: e.target.value})} className={INPUT_CLS}>
                    <option value="">Seleccionar terapeuta</option>
                    <option value="Dr. Ana Rodríguez">Dr. Ana Rodríguez</option>
                    <option value="Lic. Carlos Mendoza">Lic. Carlos Mendoza</option>
                    <option value="Dra. María González">Dra. María González</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Paso 3: Familia */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest mb-4">información familiar</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1"><Users size={11} /> Cuidador principal <span className="text-red-400">*</span></label>
                  <input type="text" value={patient.familyInfo.primaryCaregiver} onChange={(e) => setPatient({...patient, familyInfo:{...patient.familyInfo, primaryCaregiver: e.target.value}})} className={INPUT_CLS} required />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Relación <span className="text-red-400">*</span></label>
                  <select value={patient.familyInfo.relationship} onChange={(e) => setPatient({...patient, familyInfo:{...patient.familyInfo, relationship: e.target.value}})} className={INPUT_CLS} required>
                    <option value="">Seleccionar relación</option>
                    <option value="Madre">Madre</option>
                    <option value="Padre">Padre</option>
                    <option value="Abuelo/a">Abuelo/a</option>
                    <option value="Tío/a">Tío/a</option>
                    <option value="Tutor legal">Tutor legal</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5"><Phone size={11} className="inline mr-1" /> Teléfono del cuidador <span className="text-red-400">*</span></label>
                  <input type="tel" value={patient.familyInfo.phone} onChange={(e) => setPatient({...patient, familyInfo:{...patient.familyInfo, phone: e.target.value}})} placeholder="+591 70123456" className={INPUT_CLS} required />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5"><Mail size={11} className="inline mr-1" /> Email del cuidador</label>
                  <input type="email" value={patient.familyInfo.email} onChange={(e) => setPatient({...patient, familyInfo:{...patient.familyInfo, email: e.target.value}})} placeholder="email@ejemplo.com" className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Contacto de emergencia</label>
                  <input type="text" value={patient.familyInfo.emergencyContact} onChange={(e) => setPatient({...patient, familyInfo:{...patient.familyInfo, emergencyContact: e.target.value}})} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5"><Phone size={11} className="inline mr-1" /> Teléfono de emergencia</label>
                  <input type="tel" value={patient.familyInfo.emergencyPhone} onChange={(e) => setPatient({...patient, familyInfo:{...patient.familyInfo, emergencyPhone: e.target.value}})} placeholder="+591 70123456" className={INPUT_CLS} />
                </div>
              </div>
            </div>
          )}

          {/* Paso 4: Historial médico */}
          {currentStep === 4 && (
            <div className="space-y-5">
              <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest mb-4">historial médico</p>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1"><AlertCircle size={11} /> Alergias</label>
                <AddField value={allergyInput} onChange={setAllergyInput} placeholder="Agregar alergia..." onAdd={() => addItem("allergies", allergyInput, setAllergyInput)} onEnter={() => addItem("allergies", allergyInput, setAllergyInput)} />
                <TagList items={patient.medicalHistory.allergies} color="bg-red-50 text-red-800 border-red-200" onRemove={(v) => removeItem("allergies", v)} />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1"><Pill size={11} /> Medicamentos actuales</label>
                <AddField value={medicationInput} onChange={setMedicationInput} placeholder="Agregar medicamento..." onAdd={() => addItem("medications", medicationInput, setMedicationInput)} onEnter={() => addItem("medications", medicationInput, setMedicationInput)} />
                <TagList items={patient.medicalHistory.medications} color="bg-blue-50 text-blue-800 border-blue-200" onRemove={(v) => removeItem("medications", v)} />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1"><Activity size={11} /> Terapias previas</label>
                <AddField value={therapyInput} onChange={setTherapyInput} placeholder="Agregar terapia..." onAdd={() => addItem("previousTherapies", therapyInput, setTherapyInput)} onEnter={() => addItem("previousTherapies", therapyInput, setTherapyInput)} />
                <TagList items={patient.medicalHistory.previousTherapies} color="bg-green-50 text-green-800 border-green-200" onRemove={(v) => removeItem("previousTherapies", v)} />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1"><FileText size={11} /> Notas adicionales</label>
                <textarea value={patient.medicalHistory.notes} onChange={(e) => setPatient({...patient, medicalHistory:{...patient.medicalHistory, notes: e.target.value}})} rows={4} placeholder="Información adicional relevante..." className={`${INPUT_CLS} resize-none`} />
              </div>
            </div>
          )}
        </div>

        {/* ── Navegación ── */}
        <div className="flex justify-between">
          <button
            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
            disabled={currentStep === 1}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={15} /> Anterior
          </button>

          {currentStep < 4 ? (
            <button
              onClick={() => setCurrentStep(currentStep + 1)}
              disabled={!isStepValid(currentStep)}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#0a3480] rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Siguiente <ChevronRight size={15} />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-medium text-white bg-[#1D9E75] hover:bg-[#187d5e] rounded-lg transition-colors"
            >
              <CheckCircle2 size={15} /> Registrar paciente
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
