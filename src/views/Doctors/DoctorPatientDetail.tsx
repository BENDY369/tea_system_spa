import { useEffect, useMemo } from "react"
import { useNavigate, useParams, useSearchParams } from "react-router-dom"
import {
  ArrowLeft, User, Phone, Mail, MapPin, HeartPulse, Calendar, Clock, TrendingUp, ClipboardList,
  MessageSquare, Gamepad2, FileDown, Stethoscope, Target, FileBarChart,
} from "lucide-react"
import { getDoctorPatient, DEFAULT_DOCTOR_PATIENTS } from "../../utils/doctorPatients"
import { buildProgressReportInput, downloadDetailedProgressReport, ensureDemoHistory } from "../../utils/progressReport"
import { fmtDate } from "../../utils/dates"
import {
  loadReports, reportBelongsTo, fmtReportDate, downloadActivityReportPdf,
} from "../Patients/activityReports"

const initials = (name: string) =>
  name.split(" ").slice(0, 2).map((n) => n[0]).join("").toUpperCase()

const Card = ({ title, icon, children, id }: { title: string; icon: React.ReactNode; children: React.ReactNode; id?: string }) => (
  <section id={id} className="bg-white border border-gray-100 rounded-xl p-5">
    <div className="flex items-center gap-2 mb-4">
      <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0B3D91] flex items-center justify-center">{icon}</span>
      <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
    </div>
    {children}
  </section>
)

const Row = ({ label, value, icon }: { label: string; value?: string; icon?: React.ReactNode }) => (
  <div className="flex items-start gap-2 py-1.5 text-sm">
    <span className="text-gray-500 w-40 flex-shrink-0 inline-flex items-center gap-1.5">
      {icon && <span className="text-gray-400">{icon}</span>}
      {label}
    </span>
    <span className="text-gray-800 font-medium break-words">{value || "—"}</span>
  </div>
)

const Tags = ({ items, empty }: { items: string[]; empty: string }) =>
  items.length ? (
    <div className="flex flex-wrap gap-1.5">
      {items.map((i) => (
        <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-gray-50 border border-gray-200 text-gray-700">{i}</span>
      ))}
    </div>
  ) : (
    <p className="text-xs text-gray-400">{empty}</p>
  )

export default function DoctorPatientDetail() {
  const { id = "" } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const patient = getDoctorPatient(id)

  const reports = useMemo(
    () => (patient ? (ensureDemoHistory(DEFAULT_DOCTOR_PATIENTS), loadReports()).filter((r) => reportBelongsTo(r, { id: patient.id, name: patient.name })) : []),
    [patient],
  )

  // Desde el botón "Historial" de la lista se llega directamente a esta sección
  useEffect(() => {
    if (params.get("tab") === "historial") {
      document.getElementById("historial")?.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }, [params])

  if (!patient) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center text-center p-8">
        <User size={40} className="text-gray-300 mb-3" />
        <p className="text-sm font-medium text-gray-600">No se encontró el paciente solicitado.</p>
        <button onClick={() => navigate("/doctor/patients/list")} className="mt-4 px-4 py-2 text-sm text-white bg-[#0B3D91] rounded-lg">
          Volver a Mis pacientes
        </button>
      </div>
    )
  }

  const goHistorial = params.get("tab") === "historial"

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Encabezado */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center gap-3">
        <button
          onClick={() => navigate("/doctor/patients/list")}
          className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
          title="Volver a Mis pacientes"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <p className="text-white font-medium text-sm leading-none">Detalle del paciente</p>
          <p className="text-white/50 text-xs mt-0.5">Información clínica, progreso y actividades</p>
        </div>
      </div>

      <div className="px-8 py-7 max-w-7xl mx-auto space-y-5">
        {/* Ficha principal */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 flex flex-col md:flex-row md:items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-[#0C447C] flex items-center justify-center text-lg font-semibold">
            {initials(patient.name)}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-semibold text-gray-900">{patient.name}</h1>
              <span className={`text-[11px] px-2.5 py-1 rounded-full font-medium border ${patient.status === "active" ? "bg-green-50 text-green-800 border-green-200" : "bg-gray-50 text-gray-600 border-gray-200"}`}>
                {patient.status === "active" ? "Activo" : "Inactivo"}
              </span>
            </div>
            <p className="text-sm text-gray-500">{patient.age} años · {patient.diagnosis} · Fecha de nacimiento: {fmtDate(patient.dateOfBirth)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => downloadDetailedProgressReport(buildProgressReportInput(patient.id, patient.name, "doctor"))}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-[#1D9E75] hover:bg-[#178a65] rounded-lg"
            >
              <FileBarChart size={14} /> Reporte detallado PDF
            </button>
            <button onClick={() => navigate("/doctor/evaluations/new")} className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-white bg-[#0B3D91] hover:bg-[#0a3480] rounded-lg">
              <ClipboardList size={14} /> Nueva evaluación
            </button>
            <button onClick={() => navigate("/doctor/treatment/personalized")} className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-gray-700 border border-gray-200 hover:bg-gray-50 rounded-lg">
              <Stethoscope size={14} /> Tratamiento
            </button>
            <button onClick={() => navigate("/doctor/activities/assign")} className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-gray-700 border border-gray-200 hover:bg-gray-50 rounded-lg">
              <Gamepad2 size={14} /> Asignar actividad
            </button>
            <button onClick={() => navigate("/doctor/communication/messages")} className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-gray-700 border border-gray-200 hover:bg-gray-50 rounded-lg">
              <MessageSquare size={14} /> Mensaje al tutor
            </button>
          </div>
        </div>

        {/* Indicadores */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Progreso general", value: `${patient.progress}%`, icon: <TrendingUp size={18} /> },
            { label: "Sesiones completadas", value: String(patient.sessionsCompleted), icon: <Calendar size={18} /> },
            { label: "Última sesión", value: fmtDate(patient.lastSession), icon: <Clock size={18} /> },
            { label: "Próxima sesión", value: fmtDate(patient.nextSession), icon: <Calendar size={18} /> },
          ].map((c) => (
            <div key={c.label} className="bg-white border border-gray-100 rounded-xl p-5">
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#0B3D91] flex items-center justify-center mb-3">{c.icon}</div>
              <p className="text-2xl font-semibold text-gray-900 leading-none">{c.value}</p>
              <p className="text-xs text-gray-500 mt-1">{c.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card title="Información personal y familiar" icon={<User size={16} />}>
            <Row label="Género" value={patient.gender ? patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1) : ""} />
            <Row label="Inicio de tratamiento" value={fmtDate(patient.startDate)} />
            <Row label="Cuidador principal" value={patient.caregiver ? `${patient.caregiver} (${patient.relationship})` : ""} />
            <Row label="Teléfono" value={patient.phone} icon={<Phone size={13} />} />
            <Row label="Correo" value={patient.email} icon={<Mail size={13} />} />
            <Row label="Dirección" value={patient.address} icon={<MapPin size={13} />} />
          </Card>

          <Card title="Historial médico" icon={<HeartPulse size={16} />}>
            <p className="text-xs font-medium text-gray-500 mb-1.5">Alergias</p>
            <Tags items={patient.allergies} empty="Sin alergias registradas" />
            <p className="text-xs font-medium text-gray-500 mt-4 mb-1.5">Medicación</p>
            <Tags items={patient.medications} empty="Sin medicación registrada" />
            <p className="text-xs font-medium text-gray-500 mt-4 mb-1.5">Terapias previas</p>
            <Tags items={patient.previousTherapies} empty="Sin terapias previas registradas" />
            <p className="text-xs font-medium text-gray-500 mt-4 mb-1.5">Observaciones</p>
            <p className="text-sm text-gray-700">{patient.notes || "—"}</p>
          </Card>
        </div>

        <Card title="Progreso por área terapéutica" icon={<Target size={16} />}>
          <div className="space-y-3">
            {patient.areas.map((a) => (
              <div key={a.area}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600">{a.area}</span>
                  <span className="text-gray-500">Actual <b className="text-gray-800">{a.current}%</b> · Meta {a.goal}%</span>
                </div>
                <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="absolute inset-y-0 left-0 bg-[#0B3D91] rounded-full" style={{ width: `${a.current}%` }} />
                  <div className="absolute inset-y-0 w-0.5 bg-amber-500" style={{ left: `${a.goal}%` }} title="Meta" />
                </div>
              </div>
            ))}
          </div>
          {patient.progress === 0 && (
            <p className="text-xs text-gray-400 mt-3">Paciente nuevo: el progreso se actualizará con las evaluaciones y actividades realizadas.</p>
          )}
        </Card>

        <Card title="Historial de actividades realizadas" icon={<Gamepad2 size={16} />} id="historial">
          {reports.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                    <th className="py-2 pr-3 font-medium">Fecha</th>
                    <th className="py-2 pr-3 font-medium">Actividad</th>
                    <th className="py-2 pr-3 font-medium">Aciertos</th>
                    <th className="py-2 pr-3 font-medium">Puntaje</th>
                    <th className="py-2 font-medium text-right">Reporte</th>
                  </tr>
                </thead>
                <tbody>
                  {[...reports].reverse().map((r) => (
                    <tr key={r.id} className="border-b border-gray-50">
                      <td className="py-2 pr-3 text-gray-600">{fmtReportDate(r.date)}</td>
                      <td className="py-2 pr-3 text-gray-800">{r.activityTitle}</td>
                      <td className="py-2 pr-3 text-gray-600">{r.correct} de {r.total}</td>
                      <td className="py-2 pr-3 font-medium text-gray-800">{r.score}%</td>
                      <td className="py-2 text-right">
                        <button
                          onClick={() => downloadActivityReportPdf(r, reports)}
                          className="inline-flex items-center gap-1 text-xs text-[#0B3D91] hover:underline"
                        >
                          <FileDown size={13} /> PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className={`text-sm ${goHistorial ? "text-gray-600" : "text-gray-400"}`}>
              Este paciente todavía no tiene actividades interactivas registradas. Cuando el niño complete una actividad desde su cuenta, aparecerá aquí con su reporte.
            </p>
          )}
        </Card>
      </div>
    </div>
  )
}
