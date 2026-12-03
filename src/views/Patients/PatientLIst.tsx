"use client"

import { useEffect, useState } from "react"
import { useSelector, useDispatch } from "react-redux"
import type { RootState } from "../../store/store"
import { initialPatientsData } from "../../utils/data/other"
import { deletePatient, setPatients } from "../../store/slices/patientSlice"
import {
  Users,
  Search,
  SlidersHorizontal,
  X,
  Pencil,
  Trash2,
  ClipboardList,
  ChevronRight,
  Phone,
  Mail,
  UserCheck,
  AlertCircle,
  Pill,
  Plus,
} from "lucide-react"
import { fmtDate } from "../../utils/dates"

// ── Helpers ────────────────────────────────────────────────────────────────────

const calculateAge = (dateOfBirth: string): number => {
  const today = new Date()
  const birth = new Date(dateOfBirth)
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return age
}


const AVATAR_PALETTE = [
  { bg: "#EBF3FD", text: "#0C447C" },
  { bg: "#FEF3E2", text: "#633806" },
  { bg: "#E3F5EE", text: "#085041" },
  { bg: "#F3F0FD", text: "#3C3489" },
  { bg: "#FDEAEA", text: "#791F1F" },
]

const STATUS_MAP: Record<string, { label: string; bg: string; text: string; border: string }> = {
  activo:   { label: "Activo",   bg: "bg-green-50", text: "text-green-800", border: "border-green-200" },
  inactivo: { label: "Inactivo", bg: "bg-gray-100",  text: "text-gray-700",  border: "border-gray-200"  },
  alta:     { label: "Alta",     bg: "bg-blue-50",   text: "text-blue-800",  border: "border-blue-200"  },
  derivado: { label: "Derivado", bg: "bg-amber-50",  text: "text-amber-800", border: "border-amber-200" },
}

const SEVERITY_MAP: Record<number, { label: string; bg: string; text: string; border: string }> = {
  1: { label: "Nivel 1", bg: "bg-green-50", text: "text-green-800", border: "border-green-200" },
  2: { label: "Nivel 2", bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200" },
  3: { label: "Nivel 3", bg: "bg-red-50",   text: "text-red-800",   border: "border-red-200"   },
}

const initials = (first: string, last: string) =>
  `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase()

// ── Componente ─────────────────────────────────────────────────────────────────

export const PatientsList = () => {
  const dispatch = useDispatch()
  const { patients } = useSelector((state: RootState) => state.patients)

  const [searchTerm,       setSearchTerm]       = useState("")
  const [filterStatus,     setFilterStatus]     = useState<string>("all")
  const [selectedPatient,  setSelectedPatient]  = useState<string | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem("patients")
    if (saved) {
      dispatch(setPatients(JSON.parse(saved)))
    } else {
      dispatch(setPatients(initialPatientsData))
      localStorage.setItem("patients", JSON.stringify(initialPatientsData))
    }
  }, [dispatch])

  const filteredPatients = patients.filter((p: { firstName: string; lastName: string; currentStatus: string }) => {
    const matchSearch =
      p.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.lastName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchStatus = filterStatus === "all" || p.currentStatus === filterStatus
    return matchSearch && matchStatus
  })

  const handleDelete = (patientId: string) => {
    if (confirm("¿Está seguro de que desea eliminar este paciente?")) {
      dispatch(deletePatient(patientId))
      const updated = patients.filter((p) => p.id !== patientId)
      localStorage.setItem("patients", JSON.stringify(updated))
      if (selectedPatient === patientId) setSelectedPatient(null)
    }
  }

  const selectedPatientData = patients.find((p) => p.id === selectedPatient)

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
            <Users size={16} className="text-white" />
          </div>
          <div>
            <p className="text-white font-medium text-sm leading-none">Lista de pacientes</p>
            <p className="text-white/50 text-xs mt-0.5">Mente Activa · La Paz, Bolivia</p>
          </div>
        </div>
        <button className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B3D91] bg-white hover:bg-blue-50 rounded-lg px-4 py-2 transition-colors">
          <Plus size={15} />
          Registrar paciente
        </button>
      </div>

      <div className="px-8 py-7 max-w-7xl mx-auto space-y-5">

        {/* ── Barra de filtros ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <div className="flex flex-col sm:flex-row gap-3">

            {/* Búsqueda */}
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por nombre..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300"
              />
            </div>

            {/* Estado */}
            <div className="relative">
              <SlidersHorizontal size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="pl-9 pr-8 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 appearance-none bg-white"
              >
                <option value="all">Todos los estados</option>
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
                <option value="alta">Alta</option>
                <option value="derivado">Derivado</option>
              </select>
            </div>

            {/* Limpiar */}
            {(searchTerm || filterStatus !== "all") && (
              <button
                onClick={() => { setSearchTerm(""); setFilterStatus("all") }}
                className="inline-flex items-center gap-1.5 text-sm text-gray-500 border border-gray-200 hover:bg-gray-50 rounded-lg px-3 py-2 transition-colors"
              >
                <X size={14} /> Limpiar
              </button>
            )}
          </div>
        </div>

        {/* ── Contenido principal ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* Lista */}
          <div className="lg:col-span-2 bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-sm font-medium text-gray-800">
                Pacientes
              </h2>
              <span className="text-xs text-gray-400">{filteredPatients.length} {filteredPatients.length === 1 ? "resultado" : "resultados"}</span>
            </div>

            <div className="divide-y divide-gray-50">
              {filteredPatients.map((patient, i) => {
                const av  = AVATAR_PALETTE[i % AVATAR_PALETTE.length]
                const st  = STATUS_MAP[patient.currentStatus]   ?? STATUS_MAP["inactivo"]
                const sv  = SEVERITY_MAP[patient.severityLevel] ?? SEVERITY_MAP[1]
                const sel = selectedPatient === patient.id

                return (
                  <div
                    key={patient.id}
                    onClick={() => setSelectedPatient(patient.id)}
                    className={`px-5 py-4 cursor-pointer transition-colors hover:bg-gray-50
                      ${sel ? "bg-blue-50 border-l-2 border-[#0B3D91]" : "border-l-2 border-transparent"}`}
                  >
                    <div className="flex items-start gap-3">

                      {/* Avatar */}
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 mt-0.5"
                        style={{ backgroundColor: av.bg, color: av.text }}
                      >
                        {initials(patient.firstName, patient.lastName)}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-medium text-gray-800">
                            {patient.firstName} {patient.lastName}
                          </p>
                          <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${st.bg} ${st.text} ${st.border}`}>
                            {st.label}
                          </span>
                          <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${sv.bg} ${sv.text} ${sv.border}`}>
                            {sv.label}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {calculateAge(patient.dateOfBirth)} años · {patient.gender} · {patient.assignedTherapist}
                        </p>
                        <div className="flex gap-4 mt-1.5 text-[11px] text-gray-400">
                          <span>Última visita: {fmtDate(patient.lastVisit)}</span>
                          <span>Próxima cita: {fmtDate(patient.nextAppointment)}</span>
                        </div>
                      </div>

                      {/* Acciones */}
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          onClick={(e) => { e.stopPropagation() }}
                          className="p-1.5 text-gray-400 hover:text-[#0B3D91] hover:bg-blue-50 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation() }}
                          className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Historial"
                        >
                          <ClipboardList size={14} />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDelete(patient.id) }}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Eliminar"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}

              {filteredPatients.length === 0 && (
                <div className="py-16 flex flex-col items-center text-center">
                  <Users size={36} className="text-gray-200 mb-3" />
                  <p className="text-sm font-medium text-gray-500">Sin resultados</p>
                  <p className="text-xs text-gray-400 mt-1">No hay pacientes con los filtros seleccionados.</p>
                </div>
              )}
            </div>
          </div>

          {/* Panel de detalle */}
          <div className="lg:col-span-1">
            {selectedPatientData ? (
              <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">

                {/* Cabecera del detalle */}
                <div className="bg-[#0B3D91]/5 border-b border-gray-100 px-5 py-4 flex items-center gap-3">
                  {(() => {
                    const idx = patients.findIndex((p) => p.id === selectedPatientData.id)
                    const av  = AVATAR_PALETTE[idx % AVATAR_PALETTE.length]
                    return (
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0"
                        style={{ backgroundColor: av.bg, color: av.text }}
                      >
                        {initials(selectedPatientData.firstName, selectedPatientData.lastName)}
                      </div>
                    )
                  })()}
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {selectedPatientData.firstName} {selectedPatientData.lastName}
                    </p>
                    <p className="text-xs text-gray-400">
                      {calculateAge(selectedPatientData.dateOfBirth)} años · {selectedPatientData.gender}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-4 space-y-4">

                  {/* Diagnóstico + nivel */}
                  <div>
                    <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-1.5">Diagnóstico</p>
                    <p className="text-sm text-gray-700">{selectedPatientData.diagnosis}</p>
                    <div className="mt-1.5">
                      {(() => {
                        const sv = SEVERITY_MAP[selectedPatientData.severityLevel] ?? SEVERITY_MAP[1]
                        return (
                          <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${sv.bg} ${sv.text} ${sv.border}`}>
                            {sv.label}
                          </span>
                        )
                      })()}
                    </div>
                  </div>

                  {/* Contacto */}
                  <div>
                    <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-1.5">Contacto</p>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Phone size={12} className="text-gray-400" />
                        {selectedPatientData.contactInfo.phone}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Mail size={12} className="text-gray-400" />
                        {selectedPatientData.contactInfo.email}
                      </div>
                    </div>
                  </div>

                  {/* Cuidador */}
                  <div>
                    <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-1.5">Cuidador principal</p>
                    <div className="flex items-start gap-2 text-xs text-gray-600">
                      <UserCheck size={12} className="text-gray-400 mt-0.5" />
                      <div>
                        <p className="font-medium text-gray-700">{selectedPatientData.familyInfo.primaryCaregiver}</p>
                        <p className="text-gray-400">{selectedPatientData.familyInfo.relationship} · {selectedPatientData.familyInfo.phone}</p>
                      </div>
                    </div>
                  </div>

                  {/* Terapeuta */}
                  <div>
                    <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-1.5">Terapeuta asignado</p>
                    <p className="text-xs text-gray-700">{selectedPatientData.assignedTherapist}</p>
                  </div>

                  {/* Alergias */}
                  {selectedPatientData.medicalHistory.allergies.length > 0 && (
                    <div>
                      <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                        <AlertCircle size={11} /> Alergias
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {selectedPatientData.medicalHistory.allergies.map((a: string, i: number) => (
                          <span key={i} className="text-[11px] px-2 py-0.5 rounded-full border bg-red-50 text-red-800 border-red-200 font-medium">
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Medicamentos */}
                  {selectedPatientData.medicalHistory.medications.length > 0 && (
                    <div>
                      <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                        <Pill size={11} /> Medicamentos
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {selectedPatientData.medicalHistory.medications.map((m: string, i: number) => (
                          <span key={i} className="text-[11px] px-2 py-0.5 rounded-full border bg-blue-50 text-blue-800 border-blue-200 font-medium">
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Acciones */}
                  <div className="pt-3 border-t border-gray-100 space-y-2">
                    <button className="w-full flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#0a3480] rounded-lg transition-colors">
                      Ver historial completo <ChevronRight size={14} />
                    </button>
                    <button className="w-full flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-[#1D9E75] bg-green-50 hover:bg-green-100 rounded-lg transition-colors border border-green-200">
                      Nueva evaluación
                    </button>
                    <button className="w-full flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
                      Editar información
                    </button>
                  </div>
                </div>
              </div>

            ) : (
              <div className="bg-white border border-gray-100 rounded-xl py-16 flex flex-col items-center text-center px-6">
                <Users size={36} className="text-gray-200 mb-3" />
                <p className="text-sm font-medium text-gray-500">Selecciona un paciente</p>
                <p className="text-xs text-gray-400 mt-1">Los detalles aparecerán aquí.</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
