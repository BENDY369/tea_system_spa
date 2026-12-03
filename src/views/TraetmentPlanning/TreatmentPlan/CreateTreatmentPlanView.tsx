"use client"

import type React from "react"
import { useState } from "react"
import { useDispatch } from "react-redux"
import { toast } from "react-toastify"
import { addTreatmentPlan, type TreatmentPlan } from "../../../store/slices/treatmentPlanSlice"
import { X, ClipboardList, Plus, Trash2 } from "lucide-react"

interface CreateTreatmentPlanViewProps {
  onClose: () => void
}

const INPUT_CLS = "w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300 bg-white"

export const CreateTreatmentPlanView = ({ onClose }: CreateTreatmentPlanViewProps) => {
  const dispatch = useDispatch()

  const [formData, setFormData] = useState({
    title:         "",
    description:   "",
    childName:     "",
    childAge:      "",
    therapistName: "",
    objectives:    [""],
    startDate:     "",
    endDate:       "",
    sessions:      "",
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
    const newPlan: TreatmentPlan = {
      id:                `tp-${Date.now()}`,
      title:             formData.title,
      description:       formData.description,
      childName:         formData.childName,
      childAge:          parseInt(formData.childAge),
      therapistId:       `user-${Date.now()}`,
      therapistName:     formData.therapistName,
      objectives:        formData.objectives.filter((o) => o.trim() !== ""),
      startDate:         formData.startDate,
      endDate:           formData.endDate,
      status:            "draft",
      sessions:          parseInt(formData.sessions),
      completedSessions: 0,
      createdAt:         new Date().toISOString(),
      updatedAt:         new Date().toISOString(),
    }
    dispatch(addTreatmentPlan(newPlan))
    toast.success("Plan de tratamiento creado exitosamente")
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <ClipboardList size={15} className="text-[#0B3D91]" />
            </div>
            <h2 className="text-base font-semibold text-gray-900">Crear plan de tratamiento</h2>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">

          {/* Título + Niño */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Título del plan <span className="text-red-400">*</span></label>
              <input type="text" value={formData.title} onChange={(e) => set("title", e.target.value)} placeholder="Ej: Plan de Comunicación Básica" className={INPUT_CLS} required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Nombre del niño <span className="text-red-400">*</span></label>
              <input type="text" value={formData.childName} onChange={(e) => set("childName", e.target.value)} placeholder="Nombre completo" className={INPUT_CLS} required />
            </div>
          </div>

          {/* Edad + Terapeuta */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Edad del niño <span className="text-red-400">*</span></label>
              <input type="number" value={formData.childAge} onChange={(e) => set("childAge", e.target.value)} placeholder="Años" min="1" max="18" className={INPUT_CLS} required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Terapeuta responsable <span className="text-red-400">*</span></label>
              <input type="text" value={formData.therapistName} onChange={(e) => set("therapistName", e.target.value)} placeholder="Nombre del terapeuta" className={INPUT_CLS} required />
            </div>
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Descripción</label>
            <textarea value={formData.description} onChange={(e) => set("description", e.target.value)} rows={3} placeholder="Descripción detallada del plan..." className={`${INPUT_CLS} resize-none`} />
          </div>

          {/* Objetivos */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Objetivos terapéuticos</label>
            <div className="space-y-2">
              {formData.objectives.map((obj, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text" value={obj} onChange={(e) => updateObjective(i, e.target.value)}
                    placeholder={`Objetivo ${i + 1}`}
                    className={`${INPUT_CLS} flex-1`}
                  />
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Fecha de inicio</label>
              <input type="date" value={formData.startDate} onChange={(e) => set("startDate", e.target.value)} className={INPUT_CLS} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Fecha de finalización</label>
              <input type="date" value={formData.endDate} onChange={(e) => set("endDate", e.target.value)} className={INPUT_CLS} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">N° de sesiones</label>
              <input type="number" value={formData.sessions} onChange={(e) => set("sessions", e.target.value)} placeholder="Total" min="1" className={INPUT_CLS} />
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
              Cancelar
            </button>
            <button type="submit" className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#0a3480] rounded-lg transition-colors">
              <ClipboardList size={14} /> Crear plan
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
