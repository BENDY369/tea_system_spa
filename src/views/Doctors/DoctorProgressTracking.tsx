"use client"

import { useEffect, useMemo, useState } from "react"
import { TrendingUp, Activity, BarChart2, ChevronUp, FileText, FileDown } from "lucide-react"
import {
  downloadActivityReportPdf,
  downloadConsolidatedReportPdf,
  fmtDuration,
  fmtReportDate,
  loadReports,
  reportBelongsTo,
  type ActivityReport,
} from "../Patients/activityReports"
import { buildProgressReportInput, downloadDetailedProgressReport, ensureDemoHistory } from "../../utils/progressReport"
import { DEFAULT_DOCTOR_PATIENTS } from "../../utils/doctorPatients"
import { fmtDate } from "../../utils/dates"


const SCORE_COLORS: Record<number, { bg: string; text: string; border: string }> = {
  1: { bg: "bg-green-50",  text: "text-green-800",  border: "border-green-200" },
  2: { bg: "bg-blue-50",   text: "text-blue-800",   border: "border-blue-200"  },
  3: { bg: "bg-amber-50",  text: "text-amber-800",  border: "border-amber-200" },
}

const scoreColor = (s: number) =>
  s >= 80 ? SCORE_COLORS[1] : s >= 60 ? SCORE_COLORS[2] : SCORE_COLORS[3]

const BAR_COLORS = ["#0B3D91", "#1D9E75", "#BA7517", "#534AB7"]

export default function DoctorProgressTracking() {
  const [selectedPatient, setSelectedPatient] = useState("1")
  const [allReports, setAllReports] = useState<ActivityReport[]>([])
  const [showAllReports, setShowAllReports] = useState(false)

  // Carga los reportes que generan los pacientes al terminar sus actividades
  useEffect(() => {
    ensureDemoHistory(DEFAULT_DOCTOR_PATIENTS)
    setAllReports(loadReports())
  }, [selectedPatient])

  const patients = [
    { id: "1", name: "Juan Pérez"       },
    { id: "2", name: "Miguel Rodríguez" },
    { id: "3", name: "Ana Torres"       },
    { id: "4", name: "Laura Fernández"  },
  ]

  const progressData: Record<string, {
    name: string
    areas: { area: string; current: number; goal: number; change: number }[]
    recentActivities: { date: string; activity: string; score: number; duration: string }[]
    weeklyProgress: { week: string; score: number }[]
  }> = {
    "1": {
      name: "Juan Pérez",
      areas: [
        { area: "Comunicación",         current: 78, goal: 85, change: +5 },
        { area: "Habilidades Sociales", current: 72, goal: 80, change: +3 },
        { area: "Proc. Sensorial",      current: 65, goal: 75, change: +2 },
        { area: "Autonomía Personal",   current: 80, goal: 85, change: +4 },
      ],
      recentActivities: [
        { date: "2024-12-14", activity: "Reconocimiento de Emociones", score: 85, duration: "30 min" },
        { date: "2024-12-13", activity: "Juego de Turnos",             score: 78, duration: "25 min" },
        { date: "2024-12-12", activity: "Integración Sensorial",       score: 72, duration: "35 min" },
      ],
      weeklyProgress: [
        { week: "Sem 1", score: 65 },
        { week: "Sem 2", score: 68 },
        { week: "Sem 3", score: 72 },
        { week: "Sem 4", score: 78 },
      ],
    },
  }

  const currentData = progressData[selectedPatient] ?? progressData["1"]
  const maxBar = Math.max(...currentData.weeklyProgress.map((w) => w.score))

  const patientInfo = patients.find((p) => p.id === selectedPatient) ?? patients[0]
  const visibleReports = useMemo(() => {
    const list = showAllReports ? allReports : allReports.filter((r) => reportBelongsTo(r, patientInfo))
    return [...list].sort((a, b) => b.date.localeCompare(a.date))
  }, [allReports, showAllReports, patientInfo])

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
          <TrendingUp size={16} className="text-white" />
        </div>
        <div>
          <p className="text-white font-medium text-sm leading-none">Seguimiento de progreso</p>
          <p className="text-white/50 text-xs mt-0.5">Monitorea el avance y desarrollo de tus pacientes</p>
        </div>
      </div>

      <div className="px-8 py-7 max-w-7xl mx-auto space-y-5">

        {/* ── Selector de paciente ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-4 flex items-center gap-4">
          <label className="text-xs font-medium text-gray-500 whitespace-nowrap">Paciente:</label>
          <select
            value={selectedPatient}
            onChange={(e) => setSelectedPatient(e.target.value)}
            className="flex-1 max-w-xs px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 bg-white"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        {/* ── Áreas de progreso ── */}
        <div>
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest mb-3">progreso por áreas</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {currentData.areas.map((area, i) => (
              <div key={area.area} className="bg-white border border-gray-100 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-800">{area.area}</h3>
                  <span className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border font-medium ${area.change >= 0 ? "bg-green-50 text-green-800 border-green-200" : "bg-red-50 text-red-800 border-red-200"}`}>
                    <ChevronUp size={10} className={area.change >= 0 ? "" : "rotate-180"} />
                    {area.change > 0 ? "+" : ""}{area.change}%
                  </span>
                </div>

                {/* Nivel actual */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-gray-400">Nivel actual</span>
                    <span className="font-medium text-gray-700">{area.current}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${area.current}%`, backgroundColor: BAR_COLORS[i % BAR_COLORS.length] }}
                    />
                  </div>
                </div>

                {/* Meta */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-gray-400">Meta</span>
                    <span className="font-medium text-gray-700">{area.goal}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gray-300 transition-all"
                      style={{ width: `${area.goal}%` }}
                    />
                  </div>
                </div>

                <p className="text-xs text-gray-400 pt-2 border-t border-gray-50">
                  Faltan <span className="font-medium text-gray-600">{area.goal - area.current}%</span> para la meta
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Fila: actividades + gráfico semanal ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* Actividades recientes */}
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
              <Activity size={15} className="text-gray-400" />
              <h3 className="text-sm font-medium text-gray-800">Actividades recientes</h3>
            </div>
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-5 py-2.5 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider">Fecha</th>
                  <th className="px-5 py-2.5 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider">Actividad</th>
                  <th className="px-5 py-2.5 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider">Puntaje</th>
                  <th className="px-5 py-2.5 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider">Duración</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {currentData.recentActivities.map((act, i) => {
                  const sc = scoreColor(act.score)
                  return (
                    <tr key={i} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3 text-xs text-gray-400">{fmtDate(act.date)}</td>
                      <td className="px-5 py-3 text-xs font-medium text-gray-700">{act.activity}</td>
                      <td className="px-5 py-3">
                        <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${sc.bg} ${sc.text} ${sc.border}`}>
                          {act.score}%
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-gray-400">{act.duration}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Gráfico semanal */}
          <div className="bg-white border border-gray-100 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-5">
              <BarChart2 size={15} className="text-gray-400" />
              <h3 className="text-sm font-medium text-gray-800">Progreso semanal</h3>
            </div>
            <div className="flex items-end justify-between gap-4 h-44">
              {currentData.weeklyProgress.map((week, i) => {
                const heightPct = (week.score / 100) * 100
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2">
                    <span className="text-xs font-medium text-gray-600">{week.score}%</span>
                    <div className="w-full bg-gray-100 rounded-lg relative flex-1">
                      <div
                        className="absolute bottom-0 w-full rounded-lg transition-all duration-500"
                        style={{
                          height: `${heightPct}%`,
                          backgroundColor: week.score === maxBar ? "#0B3D91" : "#B5D4F4",
                        }}
                      />
                    </div>
                    <span className="text-[11px] text-gray-400">{week.week}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* ── Reportes de actividades completadas ── */}
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2 flex-wrap">
            <FileText size={15} className="text-gray-400" />
            <h3 className="text-sm font-medium text-gray-800">Reportes de actividades</h3>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">{visibleReports.length}</span>
            <button
              onClick={() => setShowAllReports((v) => !v)}
              className="ml-auto text-xs font-medium text-[#0B3D91] hover:underline"
            >
              {showAllReports ? `Ver solo de ${patientInfo.name}` : "Ver de todos los pacientes"}
            </button>
            <button
              onClick={() =>
                downloadConsolidatedReportPdf(visibleReports, {
                  patientName: showAllReports ? undefined : patientInfo.name,
                })
              }
              disabled={visibleReports.length === 0}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#0B3D91] hover:bg-[#0a3480] px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
            >
              <FileDown size={13} /> Reporte general PDF
            </button>
            <button
              onClick={() => downloadDetailedProgressReport(buildProgressReportInput(patientInfo.id, patientInfo.name, "doctor"))}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#1D9E75] hover:bg-[#178a65] px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
              title={`Reporte detallado de ${patientInfo.name}: avance por actividad, horarios e historial`}
            >
              <FileDown size={13} /> Reporte detallado
            </button>
          </div>

          {visibleReports.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-gray-600">Aún no hay reportes</p>
              <p className="text-xs text-gray-400 mt-1">
                Aparecerán aquí cuando el paciente termine una actividad interactiva.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    {["Fecha", ...(showAllReports ? ["Paciente"] : []), "Actividad", "Puntaje", "Aciertos", "Duración", ""].map((h, i) => (
                      <th key={i} className="px-5 py-2.5 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {visibleReports.map((r) => {
                    const sc = scoreColor(r.score)
                    return (
                      <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-3 text-xs text-gray-400 whitespace-nowrap">{fmtReportDate(r.date)}</td>
                        {showAllReports && <td className="px-5 py-3 text-xs text-gray-600">{r.patientName}</td>}
                        <td className="px-5 py-3 text-xs font-medium text-gray-700">
                          {r.activityTitle}
                          <span className="block text-[10px] font-normal text-gray-400">{r.category}</span>
                        </td>
                        <td className="px-5 py-3">
                          <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${sc.bg} ${sc.text} ${sc.border}`}>{r.score}%</span>
                        </td>
                        <td className="px-5 py-3 text-xs text-gray-500">{r.correct}/{r.total}</td>
                        <td className="px-5 py-3 text-xs text-gray-400 whitespace-nowrap">{fmtDuration(r.durationSec)}</td>
                        <td className="px-5 py-3 text-right">
                          <button
                            onClick={() =>
                              downloadActivityReportPdf(
                                r,
                                allReports.filter((h) => h.activityId === r.activityId && reportBelongsTo(h, { id: r.patientId, name: r.patientName }))
                              )
                            }
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B3D91] bg-[#F0F4FF] border border-blue-100 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
                          >
                            <FileDown size={13} /> PDF
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
