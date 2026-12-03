"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useDispatch } from "react-redux"
import { updateUser } from "../../store/slices/usersSlice"
import type { User } from "../../store/slices/usersSlice"
import { X, Pencil, Mail, Briefcase, ToggleLeft, UserPlus } from "lucide-react"

interface EditUserViewProps {
  user: User
  onClose: () => void
}

export const EditUserView = ({ user, onClose }: EditUserViewProps) => {
  const dispatch = useDispatch()

  const [formData, setFormData] = useState({
    name:   "",
    email:  "",
    role:   "",
    status: "active" as "active" | "inactive",
  })

  useEffect(() => {
    setFormData({
      name:   user.name,
      email:  user.email,
      role:   user.role,
      status: user.status,
    })
  }, [user])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    dispatch(updateUser({ ...user, ...formData }))
    onClose()
  }

  const FIELD_CLS = "w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300"

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <Pencil size={15} className="text-[#0B3D91]" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Editar usuario</h2>
              <p className="text-xs text-gray-400">{user.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">

          {/* Nombre */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Nombre completo</label>
            <div className="relative">
              <UserPlus size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className={FIELD_CLS}
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Correo electrónico</label>
            <div className="relative">
              <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className={FIELD_CLS}
              />
            </div>
          </div>

          {/* Rol */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Rol</label>
            <div className="relative">
              <Briefcase size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
                className={`${FIELD_CLS} appearance-none`}
              >
                <option value="Terapeuta Principal">Terapeuta Principal</option>
                <option value="Psicólogo Infantil">Psicólogo Infantil</option>
                <option value="Especialista en IA">Especialista en IA</option>
                <option value="Coordinador de Tratamiento">Coordinador de Tratamiento</option>
                <option value="Neuróloga Pediátrica">Neuróloga Pediátrica</option>
                <option value="Administrador del Sistema">Administrador del Sistema</option>
              </select>
            </div>
          </div>

          {/* Estado */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Estado</label>
            <div className="relative">
              <ToggleLeft size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className={`${FIELD_CLS} appearance-none`}
              >
                <option value="active">Activo</option>
                <option value="inactive">Inactivo</option>
              </select>
            </div>
          </div>

          {/* Botones */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-2 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#0a3480] rounded-lg transition-colors"
            >
              Guardar cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
