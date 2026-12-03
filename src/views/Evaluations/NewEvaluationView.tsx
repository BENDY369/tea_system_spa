"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useSelector, useDispatch } from "react-redux"
import type { RootState } from "../../store/store"
import { addEvaluation, setEvaluations, setTemplates } from "../../store/slices/evaluationSlice"
import { toast } from "react-toastify"
import type { Evaluation } from "../../store/slices/evaluationSlice"
import { ClipboardList, User, FileText, CalendarDays, MessageSquare, Plus } from "lucide-react"
import { setPatients } from "../../store/slices/patientSlice"
import { initialPatientsData } from "../../utils/data/other"
import { setUsers } from "../../store/slices/usersSlice"
import { initialUsersData } from "../../utils/data/users"
import { initialEvaluationsData, initialTemplatesData } from "../../utils/data/evaluations"
import { todayLocal } from "../../utils/dates"

const INPUT_CLS = "w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300 bg-white"

export const NewEvaluationView = () => {
  const dispatch    = useDispatch()
  const { patients }  = useSelector((state: RootState) => state.patients)
  const { templates } = useSelector((state: RootState) => state.evaluations)
  const { users }     = useSelector((state: RootState) => state.users)

  const [formData, setFormData] = useState({
    clientId:    "",
    templateId:  "",
    evaluatorId: "",
    date:        todayLocal(),
    notes:       "",
  })

  const [selectedTemplate, setSelectedTemplate] = useState<any>(null)
  const [responses,        setResponses]        = useState<Record<string, any>>({})

  useEffect(() => {
    const savedPatients = localStorage.getItem("patients")
    if (savedPatients) {
      dispatch(setPatients(JSON.parse(savedPatients)))
    } else {
      dispatch(setPatients(initialPatientsData))
      localStorage.setItem("patients", JSON.stringify(initialPatientsData))
    }

    const savedUsers = localStorage.getItem("users")
    if (savedUsers) {
      dispatch(setUsers(JSON.parse(savedUsers)))
    } else {
      dispatch(setUsers(initialUsersData))
      localStorage.setItem("users", JSON.stringify(initialUsersData))
    }

    // Cargar las evaluaciones existentes para que la nueva se agregue al historial
    // y no reemplace a las anteriores.
    const savedEvaluations = localStorage.getItem("evaluations")
    if (savedEvaluations) {
      dispatch(setEvaluations(JSON.parse(savedEvaluations)))
    } else {
      dispatch(setEvaluations(initialEvaluationsData))
      localStorage.setItem("evaluations", JSON.stringify(initialEvaluationsData))
    }

    const savedTemplates = localStorage.getItem("evaluationTemplates")
    if (savedTemplates) {
      dispatch(setTemplates(JSON.parse(savedTemplates)))
    } else {
      dispatch(setTemplates(initialTemplatesData))
      localStorage.setItem("evaluationTemplates", JSON.stringify(initialTemplatesData))
    }
  }, [dispatch])

  useEffect(() => {
    if (formData.templateId) {
      const tpl = templates.find((t) => t.id === formData.templateId)
      setSelectedTemplate(tpl)
      setResponses({})
    }
  }, [formData.templateId, templates])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const selectedClient    = patients.find((p) => p.id === formData.clientId)
    const selectedEvaluator = users.find((u) => u.id === formData.evaluatorId)
    const template          = templates.find((t) => t.id === formData.templateId)
    if (!selectedClient || !selectedEvaluator || !template) {
      toast.error("Seleccione el paciente, la plantilla y el evaluador")
      return
    }

    const newEval: Evaluation = {
      id:            Date.now().toString(),
      clientId:      formData.clientId,
      clientName:    `${selectedClient.firstName} ${selectedClient.lastName}`,
      templateId:    formData.templateId,
      templateName:  template.name,
      evaluatorId:   formData.evaluatorId,
      evaluatorName: selectedEvaluator.name,
      date:          formData.date,
      status:        "pending",
      responses,
      score:         0,
      recommendations: [],
      notes:         formData.notes,
      createdAt:     new Date().toISOString(),
    }
    dispatch(addEvaluation(newEval))
    toast.success(`Evaluación de ${newEval.clientName} registrada exitosamente`)
    setFormData({ clientId:"", templateId:"", evaluatorId:"", date: todayLocal(), notes:"" })
    setResponses({})
    setSelectedTemplate(null)
  }

  const handleResponse = (qId: string, value: any) => setResponses((prev) => ({ ...prev, [qId]: value }))

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
          <Plus size={16} className="text-white" />
        </div>
        <div>
          <p className="text-white font-medium text-sm leading-none">Nueva evaluación</p>
          <p className="text-white/50 text-xs mt-0.5">Registra una nueva evaluación para un paciente</p>
        </div>
      </div>

      <div className="px-8 py-7 max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* ── Datos principales ── */}
          <div className="bg-white border border-gray-100 rounded-xl p-5">
            <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest mb-4">datos de la evaluación</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
                  <User size={12} /> Cliente / Paciente
                </label>
                <select value={formData.clientId} onChange={(e) => setFormData({...formData, clientId: e.target.value})} required className={INPUT_CLS}>
                  <option value="">Seleccionar cliente</option>
                  {patients.filter((p) => p.currentStatus === "activo").map((p) => (
                    <option key={p.id} value={p.id}>{p.firstName} {p.lastName} — {p.age} años</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
                  <FileText size={12} /> Plantilla de evaluación
                </label>
                <select value={formData.templateId} onChange={(e) => setFormData({...formData, templateId: e.target.value})} required className={INPUT_CLS}>
                  <option value="">Seleccionar plantilla</option>
                  {templates.filter((t) => t.isActive).map((t) => (
                    <option key={t.id} value={t.id}>{t.name} ({t.estimatedDuration} min)</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
                  <User size={12} /> Evaluador
                </label>
                <select value={formData.evaluatorId} onChange={(e) => setFormData({...formData, evaluatorId: e.target.value})} required className={INPUT_CLS}>
                  <option value="">Seleccionar evaluador</option>
                  {users.filter((u) => u.status === "active").map((u) => (
                    <option key={u.id} value={u.id}>{u.name} — {u.role}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
                  <CalendarDays size={12} /> Fecha de evaluación
                </label>
                <input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} required className={INPUT_CLS} />
              </div>
            </div>
          </div>

          {/* ── Preguntas de la plantilla ── */}
          {selectedTemplate && (
            <div className="bg-white border border-gray-100 rounded-xl p-5">
              <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest mb-4">
                preguntas de evaluación — {selectedTemplate.name}
              </p>
              <div className="space-y-4">
                {selectedTemplate.questions.map((q: any, i: number) => (
                  <div key={q.id} className="border border-gray-100 rounded-xl p-4">
                    <label className="block text-xs font-medium text-gray-700 mb-3">
                      {i + 1}. {q.text}
                      {q.required && <span className="text-red-400 ml-1">*</span>}
                    </label>
                    <p className="text-[10px] text-gray-400 mb-2">Categoría: {q.category}</p>

                    {q.type === "scale" && (
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-400">{q.scaleMin}</span>
                        <input type="range" min={q.scaleMin} max={q.scaleMax} value={responses[q.id]||q.scaleMin} onChange={(e) => handleResponse(q.id, parseInt(e.target.value))} className="flex-1 accent-[#0B3D91]" />
                        <span className="text-xs text-gray-400">{q.scaleMax}</span>
                        <span className="text-sm font-semibold text-[#0B3D91] min-w-[2rem] text-center">{responses[q.id]||q.scaleMin}</span>
                      </div>
                    )}

                    {q.type === "multiple_choice" && (
                      <select value={responses[q.id]||""} onChange={(e) => handleResponse(q.id, e.target.value)} required={q.required} className={INPUT_CLS}>
                        <option value="">Seleccionar opción</option>
                        {q.options?.map((o: string) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    )}

                    {q.type === "text" && (
                      <textarea value={responses[q.id]||""} onChange={(e) => handleResponse(q.id, e.target.value)} required={q.required} rows={3} placeholder="Escriba su respuesta aquí..." className={`${INPUT_CLS} resize-none`} />
                    )}

                    {q.type === "boolean" && (
                      <div className="flex gap-4">
                        {["true","false"].map((val) => (
                          <label key={val} className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" name={q.id} value={val} checked={responses[q.id]===val} onChange={(e) => handleResponse(q.id, e.target.value)} className="accent-[#0B3D91]" />
                            <span className="text-sm text-gray-700">{val === "true" ? "Sí" : "No"}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Notas ── */}
          <div className="bg-white border border-gray-100 rounded-xl p-5">
            <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
              <MessageSquare size={12} /> Notas adicionales
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              rows={4}
              placeholder="Observaciones, comentarios adicionales..."
              className={`${INPUT_CLS} resize-none`}
            />
          </div>

          {/* ── Botones ── */}
          <div className="flex justify-end gap-3">
            <button type="button" className="px-5 py-2 text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
              Cancelar
            </button>
            <button type="submit" className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#0a3480] rounded-lg transition-colors">
              <ClipboardList size={14} />
              Crear evaluación
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
