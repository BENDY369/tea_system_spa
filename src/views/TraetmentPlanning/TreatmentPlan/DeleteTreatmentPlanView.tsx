"use client"

import { useDispatch } from "react-redux"
import { deleteTreatmentPlan, type TreatmentPlan } from "../../../store/slices/treatmentPlanSlice"
import { toast } from "react-toastify"
import { X, Trash2, AlertTriangle } from "lucide-react"

interface DeleteTreatmentPlanViewProps {
  plan: TreatmentPlan
  onClose: () => void
}

export const DeleteTreatmentPlanView = ({ plan, onClose }: DeleteTreatmentPlanViewProps) => {
  const dispatch = useDispatch()

  const handleDelete = () => {
    dispatch(deleteTreatmentPlan(plan.id))
    toast.success("Plan de tratamiento eliminado exitosamente")
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center">
              <Trash2 size={15} className="text-red-600" />
            </div>
            <h2 className="text-base font-semibold text-gray-900">Eliminar plan</h2>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">

          {/* Plan a eliminar */}
          <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
            <p className="text-sm font-medium text-gray-800">{plan.title}</p>
            <p className="text-xs text-gray-400 mt-1">{plan.childName} · {plan.therapistName}</p>
          </div>

          {/* Advertencia */}
          <div className="flex gap-3 p-4 bg-red-50 border border-red-100 rounded-xl">
            <AlertTriangle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-red-800">Esta acción no se puede deshacer</p>
              <p className="text-xs text-red-600 mt-0.5">
                Se eliminarán todos los datos asociados a este plan de tratamiento permanentemente.
              </p>
            </div>
          </div>

          {/* Botones */}
          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="flex-1 py-2 text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
              Cancelar
            </button>
            <button onClick={handleDelete} className="flex-1 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors">
              Sí, eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
