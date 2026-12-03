"use client"

import { useState, useEffect } from "react"
import { useSelector, useDispatch } from "react-redux"
import type { RootState } from "../../store/store"
import { initialUsersData } from "../../utils/data/users"
import { setUsers, type User } from "../../store/slices/usersSlice"
import { CreateUserView } from "../Users/CreateUserVIew"
import { EditUserView }   from "../Users/EditUserView"
import { DeleteUserView } from "../Users/DeleteUserView"
import { exportUsersReportToPdf } from "./usersPdfReport"
import {
  Users,
  Search,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  UserPlus,
  FileDown,
  Clock,
} from "lucide-react"
import { fmtDate } from "../../utils/dates"

// ── Helpers ────────────────────────────────────────────────────────────────────

const AVATAR_PALETTE = [
  { bg: "#EBF3FD", text: "#0C447C" },
  { bg: "#FEF3E2", text: "#633806" },
  { bg: "#E3F5EE", text: "#085041" },
  { bg: "#F3F0FD", text: "#3C3489" },
  { bg: "#FDEAEA", text: "#791F1F" },
]

const initials = (name: string) =>
  name.split(" ").slice(0, 2).map((n) => n[0]).join("").toUpperCase()


const fmtLastLogin = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString("es-BO", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : "Sin registro"

// ── Componente ─────────────────────────────────────────────────────────────────

export const UserView = () => {
  const dispatch = useDispatch()
  const { users } = useSelector((state: RootState) => state.users)

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal,   setShowEditModal]   = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedUser,    setSelectedUser]    = useState<User | null>(null)
  const [searchTerm,      setSearchTerm]      = useState("")
  const [filterRole,      setFilterRole]      = useState("")
  const [filterStatus,    setFilterStatus]    = useState("")

  useEffect(() => {
    const saved = localStorage.getItem("users")
    if (saved) {
      dispatch(setUsers(JSON.parse(saved)))
    } else {
      dispatch(setUsers(initialUsersData))
      localStorage.setItem("users", JSON.stringify(initialUsersData))
    }
  }, [dispatch])

  const filteredUsers = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase())  ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.role.toLowerCase().includes(searchTerm.toLowerCase())
    const matchRole   = !filterRole   || u.role   === filterRole
    const matchStatus = !filterStatus || u.status === filterStatus
    return matchSearch && matchRole && matchStatus
  })

  const handleEdit   = (user: User) => { setSelectedUser(user); setShowEditModal(true)   }
  const handleDelete = (user: User) => { setSelectedUser(user); setShowDeleteModal(true) }

  const totalActive   = users.filter((u) => u.status === "active").length
  const totalInactive = users.filter((u) => u.status === "inactive").length

  const ROLES = [...new Set(users.map((u) => u.role))]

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
            <p className="text-white font-medium text-sm leading-none">Gestión de usuarios</p>
            <p className="text-white/50 text-xs mt-0.5">Administra los usuarios del sistema</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => exportUsersReportToPdf(filteredUsers)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg px-4 py-2 transition-colors"
          >
            <FileDown size={15} />
            Exportar PDF
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B3D91] bg-white hover:bg-blue-50 rounded-lg px-4 py-2 transition-colors"
          >
            <Plus size={15} />
            Nuevo usuario
          </button>
        </div>
      </div>

      <div className="px-8 py-7 max-w-7xl mx-auto space-y-5">

        {/* ── Tarjetas de resumen ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total usuarios",    value: users.length,  icon: <Users       size={18} />, accent: "before:bg-[#0B3D91]", iconBg: "bg-blue-50",   iconCl: "text-[#0B3D91]"  },
            { label: "Activos",           value: totalActive,   icon: <CheckCircle2 size={18}/>, accent: "before:bg-[#1D9E75]", iconBg: "bg-green-50",  iconCl: "text-[#1D9E75]"  },
            { label: "Inactivos",         value: totalInactive, icon: <XCircle     size={18} />, accent: "before:bg-[#D85A30]", iconBg: "bg-red-50",    iconCl: "text-[#D85A30]"  },
            { label: "Nuevos este mes",   value: 3,             icon: <UserPlus    size={18} />, accent: "before:bg-[#534AB7]", iconBg: "bg-purple-50", iconCl: "text-[#534AB7]"  },
          ].map((c) => (
            <div
              key={c.label}
              className={`bg-white border border-gray-100 rounded-xl p-5 relative overflow-hidden
                before:absolute before:inset-y-0 before:left-0 before:w-1 before:rounded-l-xl ${c.accent}`}
            >
              <div className={`w-9 h-9 rounded-lg ${c.iconBg} ${c.iconCl} flex items-center justify-center mb-3`}>
                {c.icon}
              </div>
              <p className="text-2xl font-semibold text-gray-900 leading-none">{c.value}</p>
              <p className="text-xs text-gray-500 mt-1">{c.label}</p>
            </div>
          ))}
        </div>

        {/* ── Filtros ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar por nombre, email o rol..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300"
              />
            </div>
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 bg-white"
            >
              <option value="">Todos los roles</option>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 bg-white"
            >
              <option value="">Todos los estados</option>
              <option value="active">Activo</option>
              <option value="inactive">Inactivo</option>
            </select>
          </div>
        </div>

        {/* ── Tabla ── */}
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-medium text-gray-800">Usuarios</h2>
            <span className="text-xs text-gray-400">{filteredUsers.length} {filteredUsers.length === 1 ? "resultado" : "resultados"}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-5 py-3 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider">Usuario</th>
                  <th className="px-5 py-3 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider">Rol</th>
                  <th className="px-5 py-3 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider">Estado</th>
                  <th className="px-5 py-3 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider">Registro</th>
                  <th className="px-5 py-3 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider">Último ingreso</th>
                  <th className="px-5 py-3 text-right text-[11px] font-medium text-gray-400 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredUsers.map((user, i) => {
                  const av = AVATAR_PALETTE[i % AVATAR_PALETTE.length]
                  return (
                    <tr key={user.id} className="hover:bg-gray-50 transition-colors">

                      {/* Usuario */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0"
                            style={{ backgroundColor: av.bg, color: av.text }}
                          >
                            {user.avatar && !user.avatar.includes("placeholder")
                              ? <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
                              : initials(user.name)
                            }
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-800">{user.name}</p>
                            <p className="text-xs text-gray-400">{user.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Rol */}
                      <td className="px-5 py-3.5">
                        <p className="text-sm text-gray-600">{user.role}</p>
                      </td>

                      {/* Estado */}
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full border font-medium ${
                          user.status === "active"
                            ? "bg-green-50 text-green-800 border-green-200"
                            : "bg-red-50 text-red-800 border-red-200"
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${user.status === "active" ? "bg-green-500" : "bg-red-400"}`} />
                          {user.status === "active" ? "Activo" : "Inactivo"}
                        </span>
                      </td>

                      {/* Fecha */}
                      <td className="px-5 py-3.5">
                        <p className="text-xs text-gray-400">{fmtDate(user.createdAt)}</p>
                      </td>

                      {/* Último ingreso */}
                      <td className="px-5 py-3.5">
                        {user.lastLoginAt ? (
                          <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                            <Clock size={12} className="text-gray-300 flex-shrink-0" />
                            {fmtLastLogin(user.lastLoginAt)}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-300">Sin registro</span>
                        )}
                      </td>

                      {/* Acciones */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleEdit(user)}
                            className="p-1.5 text-gray-400 hover:text-[#0B3D91] hover:bg-blue-50 rounded-lg transition-colors"
                            title="Editar"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(user)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Eliminar"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="py-16 flex flex-col items-center text-center">
              <Users size={36} className="text-gray-200 mb-3" />
              <p className="text-sm font-medium text-gray-500">Sin resultados</p>
              <p className="text-xs text-gray-400 mt-1">
                {searchTerm ? "Intenta con otros términos de búsqueda." : "Comienza agregando un nuevo usuario."}
              </p>
            </div>
          )}
        </div>

      </div>

      {/* Modales */}
      {showCreateModal && <CreateUserView onClose={() => setShowCreateModal(false)} />}

      {showEditModal && selectedUser && (
        <EditUserView
          user={selectedUser}
          onClose={() => { setShowEditModal(false); setSelectedUser(null) }}
        />
      )}

      {showDeleteModal && selectedUser && (
        <DeleteUserView
          user={selectedUser}
          onClose={() => { setShowDeleteModal(false); setSelectedUser(null) }}
        />
      )}
    </div>
  )
}
