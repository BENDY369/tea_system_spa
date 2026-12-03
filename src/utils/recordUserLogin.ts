import type { User } from "../store/slices/usersSlice"

const MAX_HISTORY = 10

/**
 * Registra la hora de inicio de sesión de un usuario en el almacenamiento
 * local que alimenta la tabla de "Gestión de Usuarios" del panel de
 * administración. Si el correo con el que se inició sesión coincide con un
 * usuario del listado, se actualiza su último ingreso y su historial.
 *
 * Es una operación silenciosa y segura: si todavía no existe el listado de
 * usuarios (por ejemplo, la primera carga de la app) simplemente no hace nada.
 */
export function recordUserLogin(email?: string) {
  if (!email) return

  try {
    const raw = localStorage.getItem("users")
    if (!raw) return

    const users: User[] = JSON.parse(raw)
    const index = users.findIndex((u) => u.email.toLowerCase() === email.toLowerCase())
    if (index === -1) return

    const now = new Date().toISOString()
    const history = [...(users[index].loginHistory ?? []), now].slice(-MAX_HISTORY)

    users[index] = { ...users[index], lastLoginAt: now, loginHistory: history }
    localStorage.setItem("users", JSON.stringify(users))
  } catch {
    // Si el listado no existe o está corrupto, no interrumpimos el login.
  }
}
