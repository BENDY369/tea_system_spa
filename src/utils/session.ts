// Utilidades de la sesión del usuario guardada en el navegador.
// La sesión la crea LoginView al iniciar sesión (clave "user" en localStorage).

export type UserRole = "admin" | "doctor" | "patient";

export interface UserSession {
  email: string;
  role: UserRole;
  loginTime: string;
  name?: string;
  patientId?: string;
}

// Duración máxima de una sesión (8 horas). Pasado este tiempo se pide iniciar sesión otra vez.
export const SESSION_MAX_AGE_MS = 8 * 60 * 60 * 1000;

export const ROLE_HOME: Record<UserRole, string> = {
  admin: "/admin/dashboard",
  doctor: "/doctor/dashboard",
  patient: "/patient/dashboard",
};

export const ROLE_BASE: Record<UserRole, string> = {
  admin: "/admin",
  doctor: "/doctor",
  patient: "/patient",
};

export const ROLE_LABEL: Record<UserRole, string> = {
  admin: "Administrador",
  doctor: "Doctor",
  patient: "Paciente",
};

const isRole = (r: unknown): r is UserRole => r === "admin" || r === "doctor" || r === "patient";

/** Devuelve la sesión válida o null si no existe, está dañada o ya expiró. */
export const getSession = (): UserSession | null => {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return null;
    const s = JSON.parse(raw) as Partial<UserSession>;
    if (!s || typeof s.email !== "string" || !isRole(s.role)) return null;
    const start = s.loginTime ? new Date(s.loginTime).getTime() : NaN;
    if (Number.isNaN(start) || Date.now() - start > SESSION_MAX_AGE_MS) {
      localStorage.removeItem("user");
      return null;
    }
    return s as UserSession;
  } catch {
    return null;
  }
};
