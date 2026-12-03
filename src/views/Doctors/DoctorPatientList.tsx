"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Users, Search, MessageSquare, ClipboardList, ChevronRight, TrendingUp, Calendar, Clock, UserPlus } from "lucide-react"
import { loadDoctorPatients } from "../../utils/doctorPatients"
import { fmtDate } from "../../utils/dates"

const AVATAR_PALETTE = [
  { bg: "#EBF3FD", text: "#0C447C" },
  { bg: "#FEF3E2", text: "#633806" },
  { bg: "#E3F5EE", text: "#085041" },
  { bg: "#F3F0FD", text: "#3C3489" },
]

const initials = (name: string) =>
  name.split(" ").slice(0, 2).map((n) => n[0]).join("").toUpperCase()


export default function DoctorPatientsList() {
  const [searchTerm,   setSearchTerm]   = useState("")
  const [filterStatus, setFilterStatus] = useState("all")

  const navigate = useNavigate()
  // Pacientes asignados al terapeuta (incluye los que registra desde "Registrar Paciente")
  const [patients] = useState(loadDoctorPatients)

  const filtered = patients.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchStatus = filterStatus === "all" || p.status === filterStatus
    return matchSearch && matchStatus
  })

  const avgProgress = patients.length ? Math.round(patients.reduce((a, p) => a + p.progress, 0) / patients.length) : 0

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
          <Users size={16} className="text-white" />
        </div>
        <div>
          <p className="text-white font-medium text-sm leading-none">Mis pacientes</p>
          <p className="text-white/50 text-xs mt-0.5">Seguimiento de pacientes asignados</p>
        </div>
        <button
          onClick={() => navigate("/doctor/patients/register")}
          className="ml-auto inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#0B3D91] bg-white hover:bg-blue-50 rounded-lg transition-colors"
        >
          <UserPlus size={15} /> Registrar paciente
        </button>
      </div>

      <div className="px-8 py-7 max-w-7xl mx-auto space-y-5">

        {/* ── Estadísticas rápidas ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total pacientes",     value: patients.length,                                   accent: "before:bg-[#0B3D91]", iconBg: "bg-blue-50",   iconCl: "text-[#0B3D91]",  icon: <Users       size={18} /> },
            { label: "Pacientes activos",   value: patients.filter((p) => p.status === "active").length, accent: "before:bg-[#1D9E75]", iconBg: "bg-green-50",  iconCl: "text-[#1D9E75]",  icon: <TrendingUp  size={18} /> },
            { label: "Sesiones esta semana",value: 8,                                                  accent: "before:bg-[#534AB7]", iconBg: "bg-purple-50", iconCl: "text-[#534AB7]",  icon: <Calendar    size={18} /> },
            { label: "Progreso promedio",   value: `${avgProgress}%`,                                 accent: "before:bg-[#BA7517]", iconBg: "bg-amber-50",  iconCl: "text-[#BA7517]",  icon: <Clock       size={18} /> },
          ].map((c) => (
            <div key={c.label} className={`bg-white border border-gray-100 rounded-xl p-5 relative overflow-hidden before:absolute before:inset-y-0 before:left-0 before:w-1 before:rounded-l-xl ${c.accent}`}>
              <div className={`w-9 h-9 rounded-lg ${c.iconBg} ${c.iconCl} flex items-center justify-center mb-3`}>{c.icon}</div>
              <p className="text-2xl font-semibold text-gray-900 leading-none">{c.value}</p>
              <p className="text-xs text-gray-500 mt-1">{c.label}</p>
            </div>
          ))}
        </div>

        {/* ── Filtros ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar paciente por nombre..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 bg-white"
            >
              <option value="all">Todos los estados</option>
              <option value="active">Activos</option>
              <option value="inactive">Inactivos</option>
            </select>
          </div>
        </div>

        {/* ── Grid de pacientes ── */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filtered.map((patient, i) => {
              const av = AVATAR_PALETTE[i % AVATAR_PALETTE.length]
              return (
                <div key={patient.id} className="bg-white border border-gray-100 rounded-xl p-5 hover:border-gray-200 transition-colors">

                  {/* Cabecera */}
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0"
                      style={{ backgroundColor: av.bg, color: av.text }}
                    >
                      {initials(patient.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800">{patient.name}</p>
                      <p className="text-xs text-gray-400">{patient.age} años · {patient.diagnosis}</p>
                    </div>
                    <span className={`text-[11px] px-2.5 py-1 rounded-full font-medium border ${patient.status === "active" ? "bg-green-50 text-green-800 border-green-200" : "bg-gray-50 text-gray-600 border-gray-200"}`}>
                      {patient.status === "active" ? "Activo" : "Inactivo"}
                    </span>
                  </div>

                  {/* Detalles */}
                  <div className="grid grid-cols-2 gap-2 mb-4 text-xs">
                    {[
                      { label: "Inicio tratamiento", value: fmtDate(patient.startDate) },
                      { label: "Última sesión",       value: fmtDate(patient.lastSession) },
                      { label: "Próxima sesión",      value: fmtDate(patient.nextSession), highlight: true },
                      { label: "Sesiones completadas",value: String(patient.sessionsCompleted) },
                    ].map((item) => (
                      <div key={item.label} className="bg-gray-50 rounded-lg px-3 py-2">
                        <p className="text-gray-400">{item.label}</p>
                        <p className={`font-medium mt-0.5 ${item.highlight ? "text-[#0B3D91]" : "text-gray-700"}`}>
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Progreso */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-gray-500">Progreso general</span>
                      <span className="font-medium text-gray-700">{patient.progress}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0B3D91] transition-all"
                        style={{ width: `${patient.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/doctor/patients/${patient.id}`)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#0a3480] rounded-lg transition-colors"
                    >
                      Ver detalle <ChevronRight size={14} />
                    </button>
                    <button onClick={() => navigate(`/doctor/patients/${patient.id}?tab=historial`)} className="px-3 py-2 text-gray-500 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors" title="Historial de actividades">
                      <ClipboardList size={15} />
                    </button>
                    <button onClick={() => navigate("/doctor/communication/messages")} className="px-3 py-2 text-gray-500 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors" title="Enviar mensaje al tutor">
                      <MessageSquare size={15} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-xl py-16 flex flex-col items-center text-center">
            <Users size={36} className="text-gray-200 mb-3" />
            <p className="text-sm font-medium text-gray-500">Sin resultados</p>
            <p className="text-xs text-gray-400 mt-1">Intenta ajustar los filtros de búsqueda.</p>
          </div>
        )}
      </div>
    </div>
  )
}
