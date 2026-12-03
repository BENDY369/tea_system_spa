import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Brain,
  Shield,
  Stethoscope,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  BadgeCheck,
  Activity,
  BarChart2,
} from "lucide-react";
import { getSession, ROLE_HOME, type UserSession } from "../../utils/session";

// ── Tipos ──────────────────────────────────────────────────────────────────────

interface Credentials {
  email: string;
  password: string;
  role: "admin" | "doctor" | "patient";
  /** Nombre visible del usuario y, para el tutor, el niño que tiene a cargo */
  name?: string;
  patientId?: string;
}

interface FormErrors {
  email?: string;
  password?: string;
  general?: string;
}

// ── Constantes ─────────────────────────────────────────────────────────────────

const ROLE_OPTIONS: {
  key: "admin" | "doctor" | "patient";
  label: string;
  icon: React.ReactNode;
}[] = [
  { key: "admin",   label: "Admin",    icon: <Shield   size={13} /> },
  { key: "doctor",  label: "Doctor",   icon: <Stethoscope size={13} /> },
  { key: "patient", label: "Paciente", icon: <User     size={13} /> },
];

const FEATURES = [
  { icon: <Activity size={14} />,   text: "Seguimiento personalizado por paciente" },
  { icon: <Brain    size={14} />,   text: "Recomendaciones con inteligencia artificial" },
  { icon: <BarChart2 size={14} />,  text: "Evaluaciones y progreso en tiempo real" },
  { icon: <Mail     size={14} />,   text: "Comunicación directa médico–familia" },
];

// ── Componente ─────────────────────────────────────────────────────────────────

export const LoginView: React.FC = () => {
  const [emailInput,    setEmailInput]    = useState<string>("");
  const [passInput,     setPassInput]     = useState<string>("");
  const [showPass,      setShowPass]      = useState<boolean>(false);
  const [errors,        setErrors]        = useState<FormErrors>({});
  const [isLoading,     setIsLoading]     = useState<boolean>(false);
  const [activeRole,    setActiveRole]    = useState<"admin" | "doctor" | "patient">("admin");
  const navigate = useNavigate();

  // Si ya hay una sesión activa, ir directamente al panel del rol
  useEffect(() => {
    const session = getSession();
    if (session) navigate(ROLE_HOME[session.role], { replace: true });
  }, [navigate]);

  const validCredentials: Record<string, Credentials> = {
    admin:   { email: "bendy@gmail.com",         password: "B3ndy@2026#Secure!",  role: "admin"   },
    doctor:  { email: "doctor.bendy@gmail.com",  password: "Dr.B3ndy#2026$Strong", role: "doctor" },
    patient: { email: "patient.bendy@gmail.com", password: "P@tient2026*Secure",  role: "patient", name: "Juan Pérez", patientId: "1" },
  };

  // ── Validación ───────────────────────────────────────────────────────────────

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailInput)                        newErrors.email    = "El correo electrónico es obligatorio";
    else if (!emailRegex.test(emailInput))  newErrors.email    = "Ingresa un correo electrónico válido";

    if (!passInput)                         newErrors.password = "La contraseña es obligatoria";
    else if (passInput.length < 8)          newErrors.password = "Mínimo 8 caracteres";
    else if (!/[A-Z]/.test(passInput))      newErrors.password = "Debe incluir al menos una mayúscula";
    else if (!/[a-z]/.test(passInput))      newErrors.password = "Debe incluir al menos una minúscula";
    else if (!/[0-9]/.test(passInput))      newErrors.password = "Debe incluir al menos un número";
    else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]/.test(passInput))
                                            newErrors.password = "Debe incluir al menos un carácter especial";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: "email" | "password", value: string): void => {
    if (field === "email")    setEmailInput(value);
    else                      setPassInput(value);

    setErrors((prev) => ({
      ...prev,
      [field]: undefined,
      general: undefined,
    }));
  };

  // ── Submit ───────────────────────────────────────────────────────────────────

  const sendLogin = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Por favor, corrige los errores en el formulario");
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      let userFound: Credentials | null = null;

      for (const cred of Object.values(validCredentials)) {
        if (emailInput === cred.email && passInput === cred.password) {
          userFound = cred;
          break;
        }
      }

      if (userFound) {
        const roleNames = { admin: "Administrador", doctor: "Doctor", patient: "Paciente" };
        toast.success(`¡Bienvenido, ${roleNames[userFound.role]}!`);

        const userSession: UserSession = {
          email:     userFound.email,
          role:      userFound.role,
          loginTime: new Date().toISOString(),
          ...(userFound.name ? { name: userFound.name } : {}),
          ...(userFound.patientId ? { patientId: userFound.patientId } : {}),
        };
        localStorage.setItem("user", JSON.stringify(userSession));

        const routes = { admin: "/admin/dashboard", doctor: "/doctor/dashboard", patient: "/patient/dashboard" };
        navigate(routes[userFound.role] ?? "/");
      } else {
        toast.error("Credenciales incorrectas. Verifica tu email y contraseña");
        setErrors({
          general:  "Email o contraseña incorrectos",
          email:    "Revisa tu correo",
          password: "Revisa tu contraseña",
        });
      }

      setIsLoading(false);
    }, 1000);
  };

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl flex rounded-2xl overflow-hidden shadow-xl border border-gray-100">

        {/* ── Panel izquierdo ── */}
        <div className="hidden md:flex flex-col justify-between w-[420px] flex-shrink-0 bg-[#0B3D91] p-10 relative overflow-hidden">
          {/* Círculos decorativos */}
          <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-white/5 pointer-events-none" />
          <div className="absolute -bottom-10 -left-8  w-40 h-40 rounded-full bg-white/4 pointer-events-none" />

          {/* Marca */}
          <div className="relative z-10">
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center mb-5">
              <Brain className="text-white" size={24} />
            </div>
            <h1 className="text-xl font-semibold text-white leading-snug mb-2">
              Sistema de tratamiento<br />personalizado para TEA
            </h1>
            <p className="text-sm text-white/50">Mente Activa · La Paz, Bolivia</p>
          </div>

          {/* Características */}
          <div className="relative z-10 space-y-3">
            {FEATURES.map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="text-white/40 flex-shrink-0">{f.icon}</div>
                <span className="text-sm text-white/65">{f.text}</span>
              </div>
            ))}

            {/* Badges */}
            <div className="flex gap-2 mt-4 pt-4 border-t border-white/10">
              <span className="inline-flex items-center gap-1.5 text-xs text-white/45 bg-white/8 border border-white/10 rounded-full px-3 py-1">
                <Shield size={11} /> Datos protegidos
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-white/45 bg-white/8 border border-white/10 rounded-full px-3 py-1">
                <BadgeCheck size={11} /> Uso clínico
              </span>
            </div>
          </div>

          {/* Footer */}
          <p className="relative z-10 text-[11px] text-white/25">v1.0 · UNIFRANZ · 2026</p>
        </div>

        {/* ── Panel derecho (formulario) ── */}
        <div className="flex-1 bg-white p-10 flex flex-col justify-center">
          <div className="max-w-sm w-full mx-auto">

            {/* Encabezado */}
            <div className="mb-7">
              <h2 className="text-xl font-semibold text-gray-900">Iniciar sesión</h2>
              <p className="text-sm text-gray-500 mt-1">Ingresa con tus credenciales de acceso</p>
            </div>

            {/* Selector de rol */}
            <div className="flex gap-1 bg-gray-100 rounded-lg p-1 mb-6">
              {ROLE_OPTIONS.map(({ key, label, icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveRole(key)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-all duration-150 ${
                    activeRole === key
                      ? "bg-white text-[#0B3D91] shadow-sm border border-gray-200"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {icon}
                  {label}
                </button>
              ))}
            </div>

            {/* Formulario */}
            <form onSubmit={sendLogin} className="space-y-4">

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-xs font-medium text-gray-600 mb-1.5">
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={emailInput}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    disabled={isLoading}
                    placeholder="nombre@correo.com"
                    className={`w-full pl-9 pr-3 py-2 text-sm border rounded-lg outline-none transition-all duration-150
                      placeholder:text-gray-300
                      ${errors.email
                        ? "border-red-400 bg-red-50 focus:ring-2 focus:ring-red-200"
                        : "border-gray-200 focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100"}
                      disabled:opacity-50 disabled:cursor-not-allowed`}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs text-red-500">{errors.email}</p>
                )}
              </div>

              {/* Contraseña */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="password" className="text-xs font-medium text-gray-600">
                    Contraseña
                  </label>
                  <a href="#" className="text-xs text-[#0B3D91] hover:underline">
                    ¿Olvidaste tu contraseña?
                  </a>
                </div>
                <div className="relative">
                  <Lock
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                  <input
                    id="password"
                    type={showPass ? "text" : "password"}
                    autoComplete="current-password"
                    value={passInput}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                    disabled={isLoading}
                    placeholder="••••••••"
                    className={`w-full pl-9 pr-10 py-2 text-sm border rounded-lg outline-none transition-all duration-150
                      placeholder:text-gray-300
                      ${errors.password
                        ? "border-red-400 bg-red-50 focus:ring-2 focus:ring-red-200"
                        : "border-gray-200 focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100"}
                      disabled:opacity-50 disabled:cursor-not-allowed`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    tabIndex={-1}
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-red-500">{errors.password}</p>
                )}
              </div>

              {/* Error general */}
              {errors.general && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-xs px-3 py-2.5 rounded-lg">
                  <span className="font-medium">{errors.general}</span>
                </div>
              )}

              {/* Botón submit */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 bg-[#0B3D91] hover:bg-[#0a3480] text-white text-sm font-medium py-2.5 rounded-lg transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed mt-1"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Verificando...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={15} />
                    Entrar al sistema
                  </>
                )}
              </button>
            </form>

            {/* Divisor */}
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-gray-100" />
              <span className="text-xs text-gray-400">o</span>
              <div className="flex-1 h-px bg-gray-100" />
            </div>

            {/* Nota registro */}
            <p className="text-center text-xs text-gray-500">
              ¿Sin cuenta?{" "}
              <a href="#" className="text-[#0B3D91] font-medium hover:underline">
                Contacta al administrador
              </a>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
