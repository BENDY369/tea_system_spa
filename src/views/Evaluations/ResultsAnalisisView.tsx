"use client"

import { useState, useEffect } from "react"
import { useSelector, useDispatch } from "react-redux"
import type { RootState } from "../../store/store"
import { setResults } from "../../store/slices/evaluationSlice"
import { initialResultsData } from "../../utils/data/evaluations"
import { setPatients } from "../../store/slices/patientSlice"
import { initialPatientsData } from "../../utils/data/other"
import {
  BarChart2, Search, Eye, X, CheckCircle2, AlertTriangle, ShieldAlert,
  TrendingUp, ChevronRight, Lightbulb,
} from "lucide-react"
import { fmtDate } from "../../utils/dates"

// ── Helpers ────────────────────────────────────────────────────────────────────


const RISK_MAP: Record<string, { label: string; bg: string; text: string; border: string }> = {
  low:    { label: "Bajo",  bg: "bg-green-50", text: "text-green-800", border: "border-green-200" },
  medium: { label: "Medio", bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200" },
  high:   { label: "Alto",  bg: "bg-red-50",   text: "text-red-800",   border: "border-red-200"   },
}

const RiskBadge = ({ level }: { level: string }) => {
  const r = RISK_MAP[level] ?? RISK_MAP["medium"]
  return (
    <span className={`inline-flex text-[11px] px-2.5 py-1 rounded-full border font-medium ${r.bg} ${r.text} ${r.border}`}>
      {r.label}
    </span>
  )
}

const scoreColor = (s: number) =>
  s >= 80 ? "text-green-600" : s >= 60 ? "text-amber-600" : s >= 40 ? "text-orange-600" : "text-red-600"

const scoreBg = (s: number) =>
  s >= 80 ? "bg-green-500" : s >= 60 ? "bg-amber-500" : s >= 40 ? "bg-orange-500" : "bg-red-500"

// ── Componente ─────────────────────────────────────────────────────────────────

export const ResultsAnalysisView = () => {
  const dispatch    = useDispatch()
  const { results } = useSelector((state: RootState) => state.evaluations)
  const { clients } = useSelector((state: RootState) => state.clients)
  const { patients } = useSelector((state: RootState) => state.patients)

  const [selectedResult, setSelectedResult] = useState<any>(null)
  const [searchTerm,     setSearchTerm]     = useState("")
  const [riskFilter,     setRiskFilter]     = useState("")

  useEffect(() => {
    const saved = localStorage.getItem("evaluationResults")
    if (saved) {
      dispatch(setResults(JSON.parse(saved)))
    } else {
      dispatch(setResults(initialResultsData))
      localStorage.setItem("evaluationResults", JSON.stringify(initialResultsData))
    }

    const savedPatients = localStorage.getItem("patients")
    if (savedPatients) {
      dispatch(setPatients(JSON.parse(savedPatients)))
    } else {
      dispatch(setPatients(initialPatientsData))
      localStorage.setItem("patients", JSON.stringify(initialPatientsData))
    }
  }, [dispatch])

  const getClientName = (clientId: string) => {
    const client = clients.find((c) => c.id === clientId)
    if (client) return client.name
    const patient = patients.find((p) => p.id === clientId)
    if (patient) return `${patient.firstName} ${patient.lastName}`
    return "—"
  }

  const filtered = results.filter((r) => {
    const name = getClientName(r.clientId)
    const matchSearch = name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchRisk   = riskFilter === "" || r.riskLevel === riskFilter
    return matchSearch && matchRisk
  })

  const low    = results.filter((r) => r.riskLevel === "low").length
  const medium = results.filter((r) => r.riskLevel === "medium").length
  const high   = results.filter((r) => r.riskLevel === "high").length

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
          <BarChart2 size={16} className="text-white" />
        </div>
        <div>
          <p className="text-white font-medium text-sm leading-none">Resultados y análisis</p>
          <p className="text-white/50 text-xs mt-0.5">Análisis detallado de los resultados de evaluaciones</p>
        </div>
      </div>

      <div className="px-8 py-7 max-w-7xl mx-auto space-y-5">

        {/* ── Estadísticas ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total análisis", value: results.length, accent: "before:bg-[#0B3D91]", iconBg: "bg-blue-50",   iconCl: "text-[#0B3D91]",  icon: <BarChart2    size={18} /> },
            { label: "Riesgo bajo",    value: low,            accent: "before:bg-[#1D9E75]", iconBg: "bg-green-50",  iconCl: "text-[#1D9E75]",  icon: <CheckCircle2 size={18} /> },
            { label: "Riesgo medio",   value: medium,         accent: "before:bg-[#BA7517]", iconBg: "bg-amber-50",  iconCl: "text-[#BA7517]",  icon: <AlertTriangle size={18}/>},
            { label: "Riesgo alto",    value: high,           accent: "before:bg-[#D85A30]", iconBg: "bg-red-50",    iconCl: "text-[#D85A30]",  icon: <ShieldAlert  size={18} /> },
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
                placeholder="Buscar por nombre del cliente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300"
              />
            </div>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 bg-white"
            >
              <option value="">Todos los niveles de riesgo</option>
              <option value="low">Riesgo bajo</option>
              <option value="medium">Riesgo medio</option>
              <option value="high">Riesgo alto</option>
            </select>
          </div>
        </div>

        {/* ── Tabla ── */}
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-medium text-gray-800">Resultados</h2>
            <span className="text-xs text-gray-400">{filtered.length} {filtered.length === 1 ? "resultado" : "resultados"}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {["Cliente","Puntaje","Nivel de riesgo","Próxima evaluación","Fecha análisis",""].map((h) => (
                    <th key={h} className={`px-5 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider ${h===""?"text-right":"text-left"}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((result) => {
                  return (
                    <tr key={result.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3.5 text-sm font-medium text-gray-800">{getClientName(result.clientId)}</td>
                      <td className="px-5 py-3.5">
                        <span className={`text-sm font-bold ${scoreColor(result.overallScore)}`}>{result.overallScore}/100</span>
                      </td>
                      <td className="px-5 py-3.5"><RiskBadge level={result.riskLevel} /></td>
                      <td className="px-5 py-3.5 text-xs text-gray-400">{fmtDate(result.nextEvaluationDate)}</td>
                      <td className="px-5 py-3.5 text-xs text-gray-400">{fmtDate(result.generatedAt)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end">
                          <button onClick={() => setSelectedResult(result)} className="p-1.5 text-gray-400 hover:text-[#0B3D91] hover:bg-blue-50 rounded-lg transition-colors" title="Ver análisis completo">
                            <Eye size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="py-16 flex flex-col items-center text-center">
              <BarChart2 size={36} className="text-gray-200 mb-3" />
              <p className="text-sm font-medium text-gray-500">Sin resultados</p>
              <p className="text-xs text-gray-400 mt-1">
                {searchTerm || riskFilter ? "Intenta con otros filtros." : "Aún no hay análisis disponibles."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Modal detalle ── */}
      {selectedResult && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-xl">

            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                  <BarChart2 size={15} className="text-[#0B3D91]" />
                </div>
                <h2 className="text-base font-semibold text-gray-900">Análisis detallado</h2>
              </div>
              <button onClick={() => setSelectedResult(null)} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={16} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-5">
              {/* Info + categorías */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                  <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-2">Información general</p>
                  <p className="text-xs text-gray-500">Cliente: <span className="font-medium text-gray-700">{getClientName(selectedResult.clientId)}</span></p>
                  <p className="text-xs text-gray-500">Puntaje: <span className={`font-bold ${scoreColor(selectedResult.overallScore)}`}>{selectedResult.overallScore}/100</span></p>
                  <div className="flex items-center gap-2 mt-1"><RiskBadge level={selectedResult.riskLevel} /></div>
                  <p className="text-xs text-gray-500">Próxima evaluación: <span className="font-medium text-gray-700">{fmtDate(selectedResult.nextEvaluationDate)}</span></p>
                </div>

                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-3">Puntuaciones por categoría</p>
                  <div className="space-y-2.5">
                    {Object.entries(selectedResult.categoryScores as Record<string,number>).map(([cat, score]) => (
                      <div key={cat}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-600">{cat}</span>
                          <span className={`font-semibold ${scoreColor(score)}`}>{score}/100</span>
                        </div>
                        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${scoreBg(score)}`} style={{width:`${score}%`}} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Fortalezas y áreas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <CheckCircle2 size={11} className="text-green-500" /> Fortalezas identificadas
                  </p>
                  <ul className="space-y-1.5">
                    {selectedResult.strengths.map((s: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
                        <span className="w-1 h-1 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />{s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <TrendingUp size={11} className="text-amber-500" /> Áreas de mejora
                  </p>
                  <ul className="space-y-1.5">
                    {selectedResult.areasForImprovement.map((a: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
                        <span className="w-1 h-1 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />{a}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Recomendaciones */}
              <div>
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Lightbulb size={11} className="text-blue-500" /> Recomendaciones de tratamiento
                </p>
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                  <ul className="space-y-1.5">
                    {selectedResult.recommendations.map((r: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                        <ChevronRight size={12} className="text-[#0B3D91] mt-0.5 flex-shrink-0" />{r}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-1">
                <button onClick={() => setSelectedResult(null)} className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
                  Cerrar
                </button>
                <button className="px-4 py-2 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#0a3480] rounded-lg transition-colors">
                  Generar reporte PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
