"use client"

import type React from "react"
import { useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import type { RootState } from "../../store/store"
import { toast } from "react-toastify"
import { addUser } from "../../store/slices/usersSlice"
import type { User } from "../../store/slices/usersSlice"
import { X, UserPlus, Mail, Lock, Briefcase, ToggleLeft } from "lucide-react"
import { todayLocal } from "../../utils/dates"

interface CreateUserViewProps {
  onClose: () => void
}

export const CreateUserView = ({ onClose }: CreateUserViewProps) => {
  const dispatch = useDispatch()
  const { users } = useSelector((state: RootState) => state.users)

  const [formData, setFormData] = useState({
    name:   "",
    email:  "",
    role:   "",
    pass:   "",
    status: "active" as "active" | "inactive",
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validación de usuarios: correo único y contraseña segura
    const email = formData.email.trim().toLowerCase()
    if (users.some((u) => u.email.toLowerCase() === email)) {
      toast.error("Ya existe un usuario registrado con ese correo")
      return
    }
    const p = formData.pass
    if (p.length < 8 || !/[A-Z]/.test(p) || !/[a-z]/.test(p) || !/[0-9]/.test(p) || !/[^A-Za-z0-9]/.test(p)) {
      toast.error("La contraseña debe tener 8 caracteres o más, con mayúscula, minúscula, número y carácter especial")
      return
    }

    const newUser: User = {
      id:        Date.now().toString(),
      name:      formData.name,
      email:     email,
      role:      formData.role,
      // La contraseña no se guarda en el navegador: la API la almacenará cifrada (BCrypt).
      status:    formData.status,
      createdAt: todayLocal(),
      avatar:    "",
    }
    dispatch(addUser(newUser))
    toast.success(`Usuario ${newUser.name} creado exitosamente`)
    onClose()
  }

  const FIELD_CLS = "w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300"

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">

        {/* Header del modal */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <UserPlus size={16} className="text-[#0B3D91]" />
            </div>
            <h2 className="text-base font-semibold text-gray-900">Nuevo usuario</h2>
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
                placeholder="Ej. María López"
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
                placeholder="usuario@ejemplo.com"
                className={FIELD_CLS}
              />
            </div>
          </div>

          {/* Contraseña */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Contraseña</label>
            <div className="relative">
              <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="password"
                name="pass"
                value={formData.pass}
                onChange={handleChange}
                required
                placeholder="••••••••"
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
                <option value="">Seleccionar rol</option>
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
              Crear usuario
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
