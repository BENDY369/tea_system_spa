"use client"

import type React from "react"
import { useState } from "react"
import { useDispatch } from "react-redux"
import { updateTreatmentPlan, type TreatmentPlan } from "../../../store/slices/treatmentPlanSlice"
import { toast } from "react-toastify"
import { X, Pencil, Plus, Trash2 } from "lucide-react"

interface EditTreatmentPlanViewProps {
  plan: TreatmentPlan
  onClose: () => void
}

const INPUT_CLS = "w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300 bg-white"

export const EditTreatmentPlanView = ({ plan, onClose }: EditTreatmentPlanViewProps) => {
  const dispatch = useDispatch()

  const [formData, setFormData] = useState({
    title:             plan.title,
    description:       plan.description,
    childName:         plan.childName,
    childAge:          plan.childAge.toString(),
    therapistName:     plan.therapistName,
    objectives:        plan.objectives.length > 0 ? plan.objectives : [""],
    startDate:         plan.startDate,
    endDate:           plan.endDate,
    sessions:          plan.sessions.toString(),
    completedSessions: plan.completedSessions.toString(),
    status:            plan.status,
  })

  const set = (field: string, value: string) => setFormData((prev) => ({ ...prev, [field]: value }))

  const addObjective    = () => setFormData((prev) => ({ ...prev, objectives: [...prev.objectives, ""] }))
  const removeObjective = (i: number) => setFormData((prev) => ({ ...prev, objectives: prev.objectives.filter((_, j) => j !== i) }))
  const updateObjective = (i: number, val: string) => setFormData((prev) => ({ ...prev, objectives: prev.objectives.map((o, j) => j === i ? val : o) }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.childName || !formData.therapistName) {
      toast.error("Por favor completa todos los campos requeridos")
      return
    }
    dispatch(updateTreatmentPlan({
      ...plan,
      title:             formData.title,
      description:       formData.description,
      childName:         formData.childName,
      childAge:          parseInt(formData.childAge),
      therapistName:     formData.therapistName,
      objectives:        formData.objectives.filter((o) => o.trim() !== ""),
      startDate:         formData.startDate,
      endDate:           formData.endDate,
      sessions:          parseInt(formData.sessions),
      completedSessions: parseInt(formData.completedSessions),
      status:            formData.status as TreatmentPlan["status"],
      updatedAt:         new Date().toISOString(),
    }))
    toast.success("Plan de tratamiento actualizado exitosamente")
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <Pencil size={14} className="text-[#0B3D91]" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Editar plan de tratamiento</h2>
              <p className="text-xs text-gray-400 mt-0.5">{plan.title}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">

          {/* Título + Estado */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Título del plan <span className="text-red-400">*</span></label>
              <input type="text" value={formData.title} onChange={(e) => set("title", e.target.value)} className={INPUT_CLS} required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Estado</label>
              <select value={formData.status} onChange={(e) => set("status", e.target.value)} className={INPUT_CLS}>
                <option value="draft">Borrador</option>
                <option value="active">Activo</option>
                <option value="paused">Pausado</option>
                <option value="completed">Completado</option>
              </select>
            </div>
          </div>

          {/* Niño + Edad */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Nombre del niño <span className="text-red-400">*</span></label>
              <input type="text" value={formData.childName} onChange={(e) => set("childName", e.target.value)} className={INPUT_CLS} required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Edad <span className="text-red-400">*</span></label>
              <input type="number" value={formData.childAge} onChange={(e) => set("childAge", e.target.value)} min="1" max="18" className={INPUT_CLS} required />
            </div>
          </div>

          {/* Terapeuta */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Terapeuta responsable <span className="text-red-400">*</span></label>
            <input type="text" value={formData.therapistName} onChange={(e) => set("therapistName", e.target.value)} className={INPUT_CLS} required />
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Descripción</label>
            <textarea value={formData.description} onChange={(e) => set("description", e.target.value)} rows={3} className={`${INPUT_CLS} resize-none`} />
          </div>

          {/* Objetivos */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Objetivos terapéuticos</label>
            <div className="space-y-2">
              {formData.objectives.map((obj, i) => (
                <div key={i} className="flex gap-2">
                  <input type="text" value={obj} onChange={(e) => updateObjective(i, e.target.value)} placeholder={`Objetivo ${i + 1}`} className={`${INPUT_CLS} flex-1`} />
                  {formData.objectives.length > 1 && (
                    <button type="button" onClick={() => removeObjective(i)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button type="button" onClick={addObjective} className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#0B3D91] hover:underline">
              <Plus size={12} /> Agregar objetivo
            </button>
          </div>

          {/* Fechas + Sesiones */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Inicio</label>
              <input type="date" value={formData.startDate} onChange={(e) => set("startDate", e.target.value)} className={INPUT_CLS} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Finalización</label>
              <input type="date" value={formData.endDate} onChange={(e) => set("endDate", e.target.value)} className={INPUT_CLS} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Total sesiones</label>
              <input type="number" value={formData.sessions} onChange={(e) => set("sessions", e.target.value)} min="1" className={INPUT_CLS} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Completadas</label>
              <input type="number" value={formData.completedSessions} onChange={(e) => set("completedSessions", e.target.value)} min="0" max={formData.sessions} className={INPUT_CLS} />
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
              Cancelar
            </button>
            <button type="submit" className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#0a3480] rounded-lg transition-colors">
              <Pencil size={14} /> Guardar cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
