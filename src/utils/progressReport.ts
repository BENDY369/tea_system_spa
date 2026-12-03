// Reporte detallado de progreso del paciente (PDF).
// Lo usan el terapeuta (detalle del paciente / seguimiento) y el paciente o tutor (mis actividades / mi progreso).
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"
import { loadReports, saveReport, type ActivityReport } from "../views/Patients/activityReports"
import { DEFAULT_DOCTOR_PATIENTS, getDoctorPatient, loadDoctorPatients } from "./doctorPatients"

type RGB = [number, number, number]
const BLUE: RGB = [11, 61, 145]
const GREEN: RGB = [29, 158, 117]
const AMBER: RGB = [186, 117, 23]
const GRAY: RGB = [120, 120, 120]

export interface ScheduleBlock {
  day: string
  time: string
  activity: string
  durationMinutes: number
}

export interface UpcomingSession {
  date: string
  time: string
  type: string
  duration: string
}

export interface ProgressReportInput {
  audience: "doctor" | "familia"
  patient: {
    id: string
    name: string
    age?: number
    diagnosis?: string
    dateOfBirth?: string
    caregiver?: string
    therapist?: string
    startDate?: string
    sessionsCompleted?: number
    totalSessions?: number
    progress?: number
    areas?: { area: string; current: number; goal: number }[]
  }
  reports: ActivityReport[]
  schedule?: ScheduleBlock[]
  upcoming?: UpcomingSession[]
}

// ───────────────────────── utilidades ─────────────────────────
const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0)
const DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"]
const pad = (n: number) => String(n).padStart(2, "0")
const fDate = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
const fTime = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`
const fDateIso = (iso?: string) => {
  if (!iso) return "—"
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (m) return `${m[3]}/${m[2]}/${m[1]}`
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? "—" : fDate(d)
}
const fMin = (sec: number) => {
  const m = Math.round(sec / 60)
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`
}
const franja = (h: number) => (h < 12 ? "Mañana (06:00 – 11:59)" : h < 18 ? "Tarde (12:00 – 17:59)" : "Noche (18:00 – 23:59)")
const nivel = (s: number) => (s >= 90 ? "Excelente" : s >= 75 ? "Bueno" : s >= 60 ? "En progreso" : "Requiere apoyo")
const weekKey = (d: Date) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const day = (x.getDay() + 6) % 7 // lunes = 0
  x.setDate(x.getDate() - day)
  return x
}

// ───────────────────────── cálculos ─────────────────────────
export function analyze(reports: ActivityReport[]) {
  const sorted = [...reports].sort((a, b) => a.date.localeCompare(b.date))
  const dates = sorted.map((r) => new Date(r.date))
  const scores = sorted.map((r) => r.score)
  const totalSec = sorted.reduce((s, r) => s + (r.durationSec ?? 0), 0)
  const days = Array.from(new Set(dates.map((d) => fDate(d))))
  // racha máxima de días consecutivos
  const dayNums = Array.from(new Set(dates.map((d) => Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000)))).sort((a, b) => a - b)
  let streak = 0, best = 0, prev = -10
  for (const n of dayNums) {
    streak = n === prev + 1 ? streak + 1 : 1
    best = Math.max(best, streak)
    prev = n
  }
  const half = Math.floor(scores.length / 2)
  const firstAvg = avg(scores.slice(0, Math.max(1, half)))
  const lastAvg = avg(scores.slice(half))

  const byActivity = new Map<string, ActivityReport[]>()
  sorted.forEach((r) => byActivity.set(r.activityId, [...(byActivity.get(r.activityId) ?? []), r]))
  const activities = Array.from(byActivity.values()).map((list) => {
    const sc = list.map((r) => r.score)
    return {
      title: list[0].activityTitle,
      category: list[0].category,
      attempts: list.length,
      first: sc[0],
      last: sc[sc.length - 1],
      best: Math.max(...sc),
      avg: avg(sc),
      delta: sc[sc.length - 1] - sc[0],
      avgSec: Math.round(list.reduce((s, r) => s + (r.durationSec ?? 0), 0) / list.length),
      lastDate: new Date(list[list.length - 1].date),
    }
  }).sort((a, b) => b.attempts - a.attempts || a.title.localeCompare(b.title, "es"))

  const byWeek = new Map<number, ActivityReport[]>()
  sorted.forEach((r) => {
    const k = weekKey(new Date(r.date)).getTime()
    byWeek.set(k, [...(byWeek.get(k) ?? []), r])
  })
  const weeks = Array.from(byWeek.entries()).sort((a, b) => a[0] - b[0]).map(([k, list], i) => {
    const start = new Date(k)
    const end = new Date(k + 6 * 86400000)
    return {
      label: `Semana ${i + 1}`,
      range: `${fDate(start)} – ${fDate(end)}`,
      sessions: list.length,
      days: new Set(list.map((r) => fDate(new Date(r.date)))).size,
      avg: avg(list.map((r) => r.score)),
      best: Math.max(...list.map((r) => r.score)),
      sec: list.reduce((s, r) => s + (r.durationSec ?? 0), 0),
      points: list.reduce((s, r) => s + r.pointsEarned, 0),
    }
  })

  const slots = new Map<string, number[]>()
  const weekdays = new Map<string, number[]>()
  sorted.forEach((r) => {
    const d = new Date(r.date)
    const f = franja(d.getHours())
    slots.set(f, [...(slots.get(f) ?? []), r.score])
    const wd = DAYS[d.getDay()]
    weekdays.set(wd, [...(weekdays.get(wd) ?? []), r.score])
  })
  const slotRows = ["Mañana (06:00 – 11:59)", "Tarde (12:00 – 17:59)", "Noche (18:00 – 23:59)"]
    .filter((f) => slots.has(f))
    .map((f) => ({ franja: f, sessions: slots.get(f)!.length, avg: avg(slots.get(f)!) }))
  const dayRows = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]
    .filter((d) => weekdays.has(d))
    .map((d) => ({ day: d, sessions: weekdays.get(d)!.length, avg: avg(weekdays.get(d)!) }))

  return {
    sorted, totalSec, days: days.length, bestStreak: best,
    avgScore: avg(scores), bestScore: scores.length ? Math.max(...scores) : 0,
    points: sorted.reduce((s, r) => s + r.pointsEarned, 0),
    firstAvg, lastAvg, trend: lastAvg - firstAvg,
    activities, weeks, slotRows, dayRows,
    first: dates[0], last: dates[dates.length - 1],
  }
}

function recommendations(input: ProgressReportInput, a: ReturnType<typeof analyze>): string[] {
  const out: string[] = []
  const fam = input.audience === "familia"
  if (!a.sorted.length) {
    out.push("Todavía no hay actividades interactivas registradas. El reporte se completará a medida que el niño realice las actividades asignadas.")
    return out
  }
  if (a.trend > 3) out.push(`El desempeño mejoró: el promedio de aciertos pasó de ${a.firstAvg}% en la primera mitad del periodo a ${a.lastAvg}% en la segunda (+${a.trend} puntos).`)
  else if (a.trend < -3) out.push(`El desempeño bajó de ${a.firstAvg}% a ${a.lastAvg}% entre la primera y la segunda mitad del periodo; ${fam ? "conviene conversar con el terapeuta sobre posibles cambios en la rutina." : "se sugiere revisar la dificultad de las actividades y factores del entorno."}`)
  else out.push(`El desempeño se mantuvo estable alrededor del ${a.avgScore}% de aciertos durante el periodo.`)

  const areas = input.patient.areas ?? []
  if (areas.length) {
    const gap = [...areas].sort((x, y) => (y.goal - y.current) - (x.goal - x.current))[0]
    const top = [...areas].sort((x, y) => y.current - x.current)[0]
    out.push(`Área con mayor avance: ${top.area} (${top.current}%). Área con mayor brecha respecto a la meta: ${gap.area} (${gap.current}% de ${gap.goal}%), ${fam ? "por lo que se recomienda reforzarla en casa." : "que debería priorizarse en las próximas sesiones."}`)
  }
  const weak = a.activities.filter((x) => x.avg < 70)
  if (weak.length) out.push(`Actividades con menor desempeño: ${weak.slice(0, 3).map((x) => `${x.title} (${x.avg}%)`).join(", ")}. ${fam ? "Repetirlas acompañando al niño ayuda a consolidarlas." : "Se recomienda repetirlas con apoyo o bajar temporalmente su dificultad."}`)
  const strong = a.activities.filter((x) => x.avg >= 90 && x.attempts >= 2)
  if (strong.length) out.push(`Actividades dominadas: ${strong.slice(0, 3).map((x) => x.title).join(", ")}. ${fam ? "El niño está listo para retos un poco más difíciles." : "Puede avanzarse a una variante de mayor dificultad."}`)
  const slotsValidos = a.slotRows.filter((s) => s.sessions >= 5)
  if (slotsValidos.length > 1) {
    const bestSlot = [...slotsValidos].sort((x, y) => y.avg - x.avg)[0]
    out.push(`El mejor rendimiento se registra en la franja de la ${bestSlot.franja.split(" ")[0].toLowerCase()} (${bestSlot.avg}% de aciertos en ${bestSlot.sessions} sesiones); se sugiere programar las actividades en ese horario.`)
  }
  const spanDays = a.first && a.last ? Math.max(1, Math.round((a.last.getTime() - a.first.getTime()) / 86400000) + 1) : 1
  const freq = (a.days / spanDays) * 7
  out.push(freq >= 3
    ? `La frecuencia de práctica es adecuada: en promedio ${freq.toFixed(1)} días por semana, con una racha máxima de ${a.bestStreak} días seguidos.`
    : `La frecuencia de práctica es baja (${freq.toFixed(1)} días por semana en promedio). Se recomienda practicar al menos 3 días por semana, 15 a 20 minutos por día.`)
  return out
}

// ───────────────────────── PDF ─────────────────────────
export function downloadDetailedProgressReport(input: ProgressReportInput) {
  const a = analyze(input.reports)
  const doc = new jsPDF({ unit: "pt", format: "a4" })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const M = 40
  const CW = W - M * 2
  let y = 0
  const p = input.patient

  const ensure = (need: number) => {
    if (y + need > H - 50) {
      doc.addPage()
      y = 50
    }
  }
  const title = (n: string, t: string) => {
    ensure(70)
    doc.setFillColor(...BLUE)
    doc.rect(M, y - 11, 3, 15, "F")
    doc.setTextColor(30, 30, 30)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(12)
    doc.text(`${n}. ${t}`, M + 10, y)
    y += 14
  }
  const para = (t: string, size = 9.5, color: RGB = [60, 60, 60]) => {
    doc.setFont("helvetica", "normal")
    doc.setFontSize(size)
    doc.setTextColor(...color)
    const lines = doc.splitTextToSize(t, CW)
    ensure(lines.length * (size + 3) + 4)
    doc.text(lines, M, y)
    y += lines.length * (size + 3) + 4
  }
  const table = (head: string[], body: (string | number)[][], opts: { widths?: number[]; align?: ("left" | "center" | "right")[] } = {}) => {
    autoTable(doc, {
      startY: y,
      head: [head],
      body: body.map((r) => r.map(String)),
      margin: { left: M, right: M },
      theme: "grid",
      styles: { font: "helvetica", fontSize: 8, cellPadding: 3.5, textColor: [50, 50, 50], lineColor: [225, 225, 225], lineWidth: 0.5 },
      headStyles: { fillColor: BLUE, textColor: 255, fontStyle: "bold", fontSize: 8 },
      alternateRowStyles: { fillColor: [247, 249, 253] },
      columnStyles: Object.fromEntries((opts.widths ?? []).map((w, i) => [i, { cellWidth: w, halign: opts.align?.[i] ?? "left" }])),
    })
    // @ts-expect-error lastAutoTable lo agrega jspdf-autotable
    y = doc.lastAutoTable.finalY + 14
  }

  // ── Encabezado ──
  doc.setFillColor(...BLUE)
  doc.rect(0, 0, W, 78, "F")
  doc.setTextColor(255, 255, 255)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(17)
  doc.text("Reporte Detallado de Progreso Terapéutico", M, 34)
  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  doc.text(input.audience === "doctor" ? "Informe para el terapeuta" : "Informe para la familia", M, 52)
  doc.text("Sistema de Seguimiento Terapéutico TEA", M, 65)
  const now = new Date()
  doc.text(`Emitido: ${fDate(now)} ${fTime(now)}`, W - M, 34, { align: "right" })
  if (a.first && a.last) doc.text(`Periodo: ${fDate(a.first)} – ${fDate(a.last)}`, W - M, 52, { align: "right" })
  y = 100

  // ── 1. Datos del paciente ──
  title("1", "Datos del paciente")
  const datos: [string, string][] = [
    ["Paciente", p.name],
    ["Edad", p.age !== undefined ? `${p.age} años` : "—"],
    ["Diagnóstico", p.diagnosis ?? "—"],
    ["Fecha de nacimiento", fDateIso(p.dateOfBirth)],
    ["Cuidador principal", p.caregiver ?? "—"],
    ["Terapeuta", p.therapist ?? "—"],
    ["Inicio del tratamiento", fDateIso(p.startDate)],
    ["Sesiones terapéuticas", p.sessionsCompleted !== undefined ? `${p.sessionsCompleted}${p.totalSessions ? ` de ${p.totalSessions}` : ""} completadas` : "—"],
  ]
  autoTable(doc, {
    startY: y,
    body: [[datos[0][0], datos[0][1], datos[1][0], datos[1][1]], [datos[2][0], datos[2][1], datos[3][0], datos[3][1]],
           [datos[4][0], datos[4][1], datos[5][0], datos[5][1]], [datos[6][0], datos[6][1], datos[7][0], datos[7][1]]],
    margin: { left: M, right: M },
    theme: "plain",
    styles: { font: "helvetica", fontSize: 8.5, cellPadding: 3 },
    columnStyles: { 0: { fontStyle: "bold", textColor: GRAY, cellWidth: 105 }, 1: { cellWidth: CW / 2 - 105 }, 2: { fontStyle: "bold", textColor: GRAY, cellWidth: 115 }, 3: {} },
  })
  // @ts-expect-error lastAutoTable lo agrega jspdf-autotable
  y = doc.lastAutoTable.finalY + 16

  // ── 2. Resumen ──
  title("2", "Resumen del periodo")
  const kpis: [string, string][] = [
    ["Actividades realizadas", String(a.sorted.length)],
    ["Días con práctica", String(a.days)],
    ["Tiempo total de práctica", fMin(a.totalSec)],
    ["Promedio de aciertos", `${a.avgScore}%`],
    ["Mejor resultado", `${a.bestScore}%`],
    ["Puntos acumulados", String(a.points)],
    ["Racha máxima", `${a.bestStreak} días`],
    ["Tendencia", a.sorted.length ? `${a.trend >= 0 ? "+" : ""}${a.trend} pts` : "—"],
  ]
  const bw = (CW - 3 * 8) / 4
  kpis.forEach(([k, v], i) => {
    const col = i % 4, row = Math.floor(i / 4)
    const x = M + col * (bw + 8), yy = y + row * 52
    doc.setFillColor(244, 247, 253)
    doc.roundedRect(x, yy, bw, 44, 4, 4, "F")
    doc.setTextColor(...BLUE)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(14)
    doc.text(v, x + 9, yy + 20)
    doc.setTextColor(...GRAY)
    doc.setFont("helvetica", "normal")
    doc.setFontSize(7.5)
    doc.text(k, x + 9, yy + 35)
  })
  y += 2 * 52 + 6
  if (p.progress !== undefined) para(`Progreso general registrado por el terapeuta: ${p.progress}%. Nivel de desempeño en las actividades interactivas: ${nivel(a.avgScore)}.`)

  // ── 3. Progreso por área ──
  if (p.areas?.length) {
    title("3", "Progreso por área terapéutica")
    p.areas.forEach((ar) => {
      ensure(26)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(8.5)
      doc.setTextColor(50, 50, 50)
      doc.text(ar.area, M, y)
      doc.text(`${ar.current}% / meta ${ar.goal}%`, W - M, y, { align: "right" })
      const bx = M, by = y + 4, bwid = CW
      doc.setFillColor(232, 236, 244)
      doc.rect(bx, by, bwid, 6, "F")
      doc.setFillColor(...(ar.current >= ar.goal ? GREEN : BLUE))
      doc.rect(bx, by, (bwid * Math.min(100, ar.current)) / 100, 6, "F")
      doc.setFillColor(...AMBER)
      doc.rect(bx + (bwid * Math.min(100, ar.goal)) / 100 - 1, by - 2, 2, 10, "F")
      y += 22
    })
    table(["Área", "Nivel actual", "Meta", "Brecha", "Estado"],
      p.areas.map((ar) => [ar.area, `${ar.current}%`, `${ar.goal}%`, `${Math.max(0, ar.goal - ar.current)} pts`, ar.current >= ar.goal ? "Meta alcanzada" : ar.goal - ar.current <= 8 ? "Cerca de la meta" : "En proceso"]),
      { align: ["left", "center", "center", "center", "center"] })
  }

  // ── 4. Evolución ──
  title("4", "Evolución del desempeño en las actividades")
  if (a.sorted.length >= 2) {
    ensure(170)
    const gx = M + 26, gy = y + 4, gw = CW - 30, gh = 120
    doc.setDrawColor(220, 220, 220)
    doc.setLineWidth(0.5)
    ;[0, 25, 50, 75, 100].forEach((v) => {
      const yy = gy + gh - (gh * v) / 100
      doc.line(gx, yy, gx + gw, yy)
      doc.setFontSize(7)
      doc.setTextColor(...GRAY)
      doc.text(`${v}%`, gx - 4, yy + 2, { align: "right" })
    })
    const pts = a.sorted.map((r, i) => [gx + (gw * i) / (a.sorted.length - 1), gy + gh - (gh * r.score) / 100])
    doc.setDrawColor(...BLUE)
    doc.setLineWidth(1.4)
    for (let i = 1; i < pts.length; i++) doc.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1])
    doc.setFillColor(...BLUE)
    pts.forEach(([px, py]) => doc.circle(px, py, 1.8, "F"))
    // línea de tendencia (promedio móvil de 3)
    const mm = a.sorted.map((_, i) => avg(a.sorted.slice(Math.max(0, i - 2), i + 1).map((r) => r.score)))
    doc.setDrawColor(...AMBER)
    doc.setLineWidth(1)
    for (let i = 1; i < mm.length; i++) doc.line(pts[i - 1][0], gy + gh - (gh * mm[i - 1]) / 100, pts[i][0], gy + gh - (gh * mm[i]) / 100)
    doc.setFontSize(7)
    doc.setTextColor(...GRAY)
    doc.text(fDate(a.first), gx, gy + gh + 11)
    doc.text(fDate(a.last), gx + gw, gy + gh + 11, { align: "right" })
    doc.setTextColor(...BLUE); doc.text("— Puntaje por sesión", gx + gw / 2 - 70, gy + gh + 11)
    doc.setTextColor(...AMBER); doc.text("— Tendencia (promedio de 3)", gx + gw / 2 + 5, gy + gh + 11)
    y = gy + gh + 26
  }
  if (a.weeks.length) {
    table(["Semana", "Fechas", "Sesiones", "Días", "Promedio", "Mejor", "Tiempo", "Puntos"],
      a.weeks.map((w) => [w.label, w.range, w.sessions, w.days, `${w.avg}%`, `${w.best}%`, fMin(w.sec), w.points]),
      { align: ["left", "left", "center", "center", "center", "center", "center", "center"] })
  } else para("Sin actividades registradas en el periodo.", 9, GRAY)

  // ── 5. Avance por actividad ──
  title("5", "Avance por actividad")
  if (a.activities.length) {
    table(["Actividad", "Categoría", "Intentos", "Primer", "Último", "Mejor", "Prom.", "Variación", "Tiempo prom.", "Última vez"],
      a.activities.map((x) => [x.title, x.category, x.attempts, `${x.first}%`, `${x.last}%`, `${x.best}%`, `${x.avg}%`, `${x.delta >= 0 ? "+" : ""}${x.delta}`, fMin(x.avgSec), fDate(x.lastDate)]),
      { widths: [100, 72, 40, 36, 36, 36, 38, 46, 54, 57], align: ["left", "left", "center", "center", "center", "center", "center", "center", "center", "center"] })
  } else para("Sin actividades registradas.", 9, GRAY)

  // ── 6. Horarios ──
  title("6", "Horarios y cronograma")
  if (input.schedule?.length) {
    para("Cronograma semanal del tratamiento:", 9.5, [40, 40, 40])
    const order = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]
    const sch = [...input.schedule].sort((x, z) => order.indexOf(x.day) - order.indexOf(z.day) || x.time.localeCompare(z.time))
    table(["Día", "Hora", "Actividad", "Duración"], sch.map((s) => [s.day, s.time, s.activity, `${s.durationMinutes} min`]),
      { widths: [80, 55, CW - 80 - 55 - 70, 70], align: ["left", "center", "left", "center"] })
    const totalMin = sch.reduce((s, x) => s + x.durationMinutes, 0)
    para(`Carga semanal planificada: ${sch.length} bloques, ${fMin(totalMin * 60)} por semana.`, 9)
  }
  if (input.upcoming?.length) {
    para("Próximas sesiones programadas:", 9.5, [40, 40, 40])
    table(["Fecha", "Hora", "Tipo de sesión", "Duración"], input.upcoming.map((u) => [fDateIso(u.date), u.time, u.type, u.duration]),
      { align: ["left", "center", "left", "center"] })
  }
  if (a.slotRows.length) {
    para("Horarios en que el niño realiza las actividades y su rendimiento:", 9.5, [40, 40, 40])
    table(["Franja horaria", "Sesiones", "% del total", "Promedio de aciertos"],
      a.slotRows.map((s) => [s.franja, s.sessions, `${Math.round((s.sessions / a.sorted.length) * 100)}%`, `${s.avg}%`]),
      { align: ["left", "center", "center", "center"] })
    table(["Día de la semana", "Sesiones", "Promedio de aciertos"], a.dayRows.map((d) => [d.day, d.sessions, `${d.avg}%`]),
      { align: ["left", "center", "center"] })
  }

  // ── 7. Historial detallado ──
  title("7", "Historial detallado de actividades")
  if (a.sorted.length) {
    table(["N.º", "Fecha", "Día", "Hora", "Actividad", "Aciertos", "Puntaje", "Duración", "Puntos", "Nivel"],
      a.sorted.map((r, i) => {
        const d = new Date(r.date)
        return [i + 1, fDate(d), DAYS[d.getDay()].slice(0, 3), fTime(d), r.activityTitle, `${r.correct}/${r.total}`, `${r.score}%`, r.durationSec !== undefined ? fMin(r.durationSec) : "—", `${r.pointsEarned}/${r.pointsMax}`, nivel(r.score)]
      }),
      { widths: [24, 52, 30, 34, 100, 42, 40, 44, 42, 67], align: ["center", "left", "center", "center", "left", "center", "center", "center", "center", "left"] })
  } else para("Sin actividades registradas.", 9, GRAY)

  // ── 8. Observaciones ──
  title("8", input.audience === "doctor" ? "Observaciones y recomendaciones clínicas" : "Observaciones y recomendaciones para la familia")
  recommendations(input, a).forEach((t) => {
    doc.setFont("helvetica", "normal")
    doc.setFontSize(9.5)
    const lines = doc.splitTextToSize(t, CW - 14)
    ensure(lines.length * 12.5 + 4)
    doc.setFillColor(...BLUE)
    doc.circle(M + 3, y - 3, 1.8, "F")
    doc.setTextColor(60, 60, 60)
    doc.text(lines, M + 12, y)
    y += lines.length * 12.5 + 4
  })
  y += 6
  para("Los porcentajes de las actividades corresponden a las rondas acertadas al primer intento. El progreso por área es registrado por el terapeuta a partir de las evaluaciones. Este reporte es un apoyo al seguimiento y no reemplaza la valoración profesional.", 8, GRAY)

  // ── Pie de página ──
  const pages = doc.getNumberOfPages()
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i)
    doc.setDrawColor(225, 225, 225)
    doc.line(M, H - 32, W - M, H - 32)
    doc.setFontSize(7.5)
    doc.setTextColor(...GRAY)
    doc.text(`${p.name} · Reporte detallado de progreso · Confidencial`, M, H - 20)
    doc.text(`Página ${i} de ${pages}`, W - M, H - 20, { align: "right" })
  }

  const slug = p.name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-")
  doc.save(`reporte-detallado-${slug}-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.pdf`)
}

// ───────────────────────── datos de apoyo ─────────────────────────

/** Cronograma del tratamiento personalizado del paciente (o uno de referencia si aún no tiene) */
export function getPatientSchedule(patientId: string, patientName: string): ScheduleBlock[] {
  try {
    const raw = localStorage.getItem("personalizedTreatments")
    if (raw) {
      const list = JSON.parse(raw) as { patientId: string; patientName: string; schedule?: ScheduleBlock[] }[]
      const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      const t = list.find((x) => x.patientId === patientId || norm(x.patientName).startsWith(norm(patientName)))
      if (t?.schedule?.length) return t.schedule
    }
  } catch {
    /* sin datos */
  }
  return [
    { day: "Lunes", time: "10:00", activity: "Terapia individual de comunicación", durationMinutes: 45 },
    { day: "Miércoles", time: "15:00", activity: "Habilidades sociales en grupo", durationMinutes: 60 },
    { day: "Viernes", time: "10:00", activity: "Integración sensorial", durationMinutes: 45 },
    { day: "Martes", time: "17:00", activity: "Actividades interactivas en casa", durationMinutes: 20 },
    { day: "Jueves", time: "17:00", activity: "Actividades interactivas en casa", durationMinutes: 20 },
  ]
}

const DEMO_ACTIVITIES = [
  { id: "g1", title: "Identifica el color", category: "Área Visual", points: 40 },
  { id: "g2", title: "¿Qué sonido es?", category: "Área Auditiva", points: 50 },
  { id: "g3", title: "Une las formas", category: "Visual / Motora", points: 60 },
  { id: "g5", title: "Sigue el patrón", category: "Visual / Coordinación", points: 65 },
  { id: "g7", title: "Busca el objeto", category: "Visual / Atención", points: 50 },
  { id: "g9", title: "Memoria visual", category: "Visual / Atención", points: 75 },
  { id: "1", title: "Reconocimiento de Emociones", category: "Habilidades Sociales", points: 50 },
  { id: "2", title: "Juego de Turnos", category: "Comunicación", points: 60 },
]

/**
 * Historial de demostración para los pacientes de ejemplo (prototipo sin backend).
 * Se genera una sola vez; las actividades reales que realice el niño se agregan a este historial.
 */
export function ensureDemoHistory(patients: { id: string; name: string; progress: number }[]) {
  try {
    if (localStorage.getItem("activity-reports-demo-v1")) return
    const existing = loadReports()
    let seed = 7
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280
      return seed / 233280
    }
    const today = new Date()
    patients.forEach((pt, pi) => {
      if (existing.some((r) => r.patientId === pt.id && !String(r.id).startsWith("demo-"))) return
      const base = Math.max(40, pt.progress - 25)
      for (let d = 41; d >= 1; d--) {
        const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - d)
        const wd = date.getDay()
        const practica = wd === 0 ? rnd() < 0.2 : rnd() < 0.62
        if (!practica) continue
        const n = rnd() < 0.3 ? 2 : 1
        for (let k = 0; k < n; k++) {
          const act = DEMO_ACTIVITIES[Math.floor(rnd() * DEMO_ACTIVITIES.length)]
          const hour = rnd() < 0.55 ? 16 + Math.floor(rnd() * 3) : 9 + Math.floor(rnd() * 3)
          date.setHours(hour, Math.floor(rnd() * 60), 0, 0)
          const progressFactor = (41 - d) / 41
          const total = 6
          const expected = base + (pt.progress - base + 10) * progressFactor + (hour >= 16 ? 4 : -2)
          const score = Math.max(17, Math.min(100, Math.round((expected + (rnd() - 0.5) * 22) / (100 / total)) * Math.round(100 / total)))
          const correct = Math.round((score / 100) * total)
          const sc = Math.round((correct / total) * 100)
          saveReport({
            id: `demo-${pi}-${d}-${k}`,
            patientId: pt.id,
            patientName: pt.name,
            activityId: act.id,
            activityTitle: act.title,
            category: act.category,
            date: date.toISOString(),
            score: sc,
            correct,
            total,
            durationSec: 90 + Math.floor(rnd() * 210),
            pointsEarned: Math.round((act.points * sc) / 100),
            pointsMax: act.points,
          })
        }
      }
    })
    localStorage.setItem("activity-reports-demo-v1", "1")
  } catch {
    /* sin almacenamiento */
  }
}

/** Próximas sesiones a partir del cronograma semanal */
export function nextSessionsFromSchedule(schedule: ScheduleBlock[], count = 5): UpcomingSession[] {
  const out: UpcomingSession[] = []
  const start = new Date()
  for (let d = 1; d <= 21 && out.length < count; d++) {
    const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + d)
    const name = DAYS[day.getDay()]
    schedule
      .filter((s) => s.day === name)
      .sort((x, z) => x.time.localeCompare(z.time))
      .forEach((s) => {
        if (out.length < count) {
          out.push({
            date: `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`,
            time: s.time,
            type: s.activity,
            duration: `${s.durationMinutes} min`,
          })
        }
      })
  }
  return out
}

/** Reúne los datos del paciente para el reporte detallado (terapeuta o familia) */
export function buildProgressReportInput(patientId: string, patientName: string, audience: "doctor" | "familia"): ProgressReportInput {
  ensureDemoHistory(DEFAULT_DOCTOR_PATIENTS)
  const dp = getDoctorPatient(patientId) ?? loadDoctorPatients().find((x) => x.name === patientName)
  const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim()
  const reports = loadReports().filter((r) => r.patientId === patientId || norm(r.patientName) === norm(patientName))
  const schedule = getPatientSchedule(patientId, patientName)
  return {
    audience,
    patient: {
      id: patientId,
      name: dp?.name ?? patientName,
      age: dp?.age,
      diagnosis: dp?.diagnosis,
      dateOfBirth: dp?.dateOfBirth,
      caregiver: dp ? `${dp.caregiver} (${dp.relationship})` : undefined,
      therapist: "Dra. María González",
      startDate: dp?.startDate,
      sessionsCompleted: dp?.sessionsCompleted,
      totalSessions: dp ? Math.max(40, dp.sessionsCompleted) : undefined,
      progress: dp?.progress,
      areas: dp?.areas,
    },
    reports,
    schedule,
    upcoming: nextSessionsFromSchedule(schedule.filter((s) => !/casa/i.test(s.activity)), 5),
  }
}
