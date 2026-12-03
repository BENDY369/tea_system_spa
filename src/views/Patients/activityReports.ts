import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"

/** Reporte de una sesión de una actividad realizada por un paciente */
export interface ActivityReport {
  id: string
  patientId: string
  patientName: string
  activityId: string
  activityTitle: string
  category: string
  /** Fecha y hora ISO en que se terminó la actividad */
  date: string
  /** Porcentaje 0-100 */
  score: number
  correct: number
  total: number
  /** Duración de la sesión en segundos (si se pudo medir) */
  durationSec?: number
  pointsEarned: number
  pointsMax: number
}

export const REPORTS_KEY = "patient-activity-reports"

// ───────────────────────── Almacenamiento ─────────────────────────

export const loadReports = (): ActivityReport[] => {
  try {
    const raw = localStorage.getItem(REPORTS_KEY)
    return raw ? (JSON.parse(raw) as ActivityReport[]) : []
  } catch {
    return []
  }
}

export const saveReport = (report: ActivityReport) => {
  try {
    const all = loadReports()
    all.push(report)
    localStorage.setItem(REPORTS_KEY, JSON.stringify(all))
  } catch {
    /* almacenamiento no disponible */
  }
}

/** Datos del paciente que tiene la sesión iniciada */
export const getCurrentPatient = (): { id: string; name: string } => {
  try {
    const raw = localStorage.getItem("user")
    if (raw) {
      const u = JSON.parse(raw) as {
        id?: number | string
        patientId?: string
        name?: string
        firstName?: string
        dadLastName?: string
      }
      const full = [u.firstName, u.dadLastName].filter((p) => p && p !== "string").join(" ")
      return { id: String(u.patientId ?? u.id ?? "0"), name: full || u.name || "Paciente" }
    }
  } catch {
    /* ignorar */
  }
  return { id: "0", name: "Paciente" }
}

const normalize = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase()

/** ¿El reporte pertenece a este paciente? (por id o por nombre) */
export const reportBelongsTo = (r: ActivityReport, patient: { id: string; name: string }) =>
  r.patientId === patient.id || normalize(r.patientName) === normalize(patient.name)

export const buildReport = (
  data: Omit<ActivityReport, "id" | "date"> & { date?: string }
): ActivityReport => ({
  ...data,
  id: `${data.activityId}-${Date.now()}`,
  date: data.date ?? new Date().toISOString(),
})

// ───────────────────────── Utilidades ─────────────────────────

export const fmtDuration = (sec?: number) => {
  if (sec === undefined) return "—"
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return m > 0 ? `${m} min ${s} s` : `${s} s`
}

export const fmtReportDate = (iso: string) =>
  new Date(iso).toLocaleString("es-BO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })

const levelOf = (score: number) =>
  score >= 90
    ? { label: "Excelente", color: [29, 158, 117] as [number, number, number] }
    : score >= 60
    ? { label: "Bueno", color: [11, 61, 145] as [number, number, number] }
    : { label: "En desarrollo", color: [186, 117, 23] as [number, number, number] }

/** Texto de observaciones automáticas según el desempeño y la evolución */
const buildObservations = (current: ActivityReport, previous: ActivityReport[]): string[] => {
  const notes: string[] = []
  const lvl = levelOf(current.score)
  notes.push(
    `En esta sesión el paciente acertó ${current.correct} de ${current.total} rondas a la primera ` +
      `(${current.score}%), lo que corresponde a un nivel "${lvl.label}".`
  )

  if (previous.length > 0) {
    const last = previous[previous.length - 1]
    const diff = current.score - last.score
    const best = Math.max(...previous.map((p) => p.score))
    if (diff > 0) notes.push(`Mejoró ${diff} puntos porcentuales respecto al intento anterior (${last.score}%).`)
    else if (diff < 0) notes.push(`Bajó ${Math.abs(diff)} puntos porcentuales respecto al intento anterior (${last.score}%).`)
    else notes.push(`Mantuvo el mismo resultado que en el intento anterior (${last.score}%).`)
    if (current.score > best) notes.push("Este es su mejor resultado registrado en esta actividad.")
  } else {
    notes.push("Es el primer intento registrado de esta actividad; sirve como línea base.")
  }

  if (current.score < 60) notes.push("Se recomienda repetir la actividad con acompañamiento y reforzar los aciertos.")
  else if (current.score < 90) notes.push("Se recomienda seguir practicando para consolidar el aprendizaje.")
  else notes.push("Se sugiere avanzar a una actividad de mayor dificultad.")

  return notes
}

// ───────────────────────── Generación del PDF ─────────────────────────

/**
 * Genera y descarga el reporte en PDF de una actividad.
 * `history` son los intentos anteriores del mismo paciente en la misma actividad.
 */
export function downloadActivityReportPdf(report: ActivityReport, history: ActivityReport[] = []) {
  const doc = new jsPDF({ unit: "pt", format: "a4" })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 40
  const contentWidth = pageWidth - margin * 2

  const previous = history
    .filter((h) => h.activityId === report.activityId && h.id !== report.id && h.date < report.date)
    .sort((a, b) => a.date.localeCompare(b.date))
  const lvl = levelOf(report.score)

  // ── Encabezado ──
  doc.setFillColor(11, 61, 145)
  doc.rect(0, 0, pageWidth, 70, "F")
  doc.setTextColor(255, 255, 255)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(17)
  doc.text("Reporte de Actividad", margin, 32)
  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  doc.text("Sistema de Apoyo Terapéutico TEA", margin, 50)
  doc.text(`Generado el ${fmtReportDate(new Date().toISOString())}`, pageWidth - margin, 32, { align: "right" })

  // ── Datos generales ──
  doc.setTextColor(40, 40, 40)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(13)
  doc.text(report.activityTitle, margin, 100)
  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)
  doc.setTextColor(110, 110, 110)
  doc.text(report.category, margin, 116)

  autoTable(doc, {
    startY: 130,
    margin: { left: margin, right: margin },
    theme: "plain",
    styles: { fontSize: 10, cellPadding: 4, textColor: [55, 65, 81] },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 110 } },
    body: [
      ["Paciente", report.patientName],
      ["Fecha de realización", fmtReportDate(report.date)],
      ["Duración", fmtDuration(report.durationSec)],
      ["Intento N.º", String(previous.length + 1)],
    ],
  })

  // ── Tarjetas de resultado ──
  let y = ((doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable?.finalY ?? 200) + 18
  const cards = [
    { label: "Puntuación", value: `${report.score}%`, color: lvl.color },
    { label: "Aciertos", value: `${report.correct} / ${report.total}`, color: [11, 61, 145] as [number, number, number] },
    { label: "Puntos ganados", value: `+${report.pointsEarned}`, color: [186, 117, 23] as [number, number, number] },
    { label: "Nivel", value: lvl.label, color: lvl.color },
  ]
  const gap = 10
  const cardW = (contentWidth - gap * (cards.length - 1)) / cards.length
  cards.forEach((c, i) => {
    const x = margin + i * (cardW + gap)
    doc.setDrawColor(226, 232, 240)
    doc.setFillColor(248, 250, 252)
    doc.roundedRect(x, y, cardW, 58, 6, 6, "FD")
    doc.setTextColor(c.color[0], c.color[1], c.color[2])
    doc.setFont("helvetica", "bold")
    doc.setFontSize(c.value.length > 9 ? 11 : 16)
    doc.text(c.value, x + cardW / 2, y + 28, { align: "center" })
    doc.setTextColor(120, 120, 120)
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8.5)
    doc.text(c.label, x + cardW / 2, y + 45, { align: "center" })
  })
  y += 58 + 24

  // ── Evolución por intentos (gráfico de barras) ──
  const attempts = [...previous, report]
  doc.setTextColor(40, 40, 40)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(11)
  doc.text("Evolución por intento", margin, y)
  y += 12

  const chartH = 90
  const slot = Math.min(60, contentWidth / Math.max(attempts.length, 1))
  const barW = slot * 0.6
  doc.setDrawColor(226, 232, 240)
  doc.line(margin, y + chartH, margin + contentWidth, y + chartH)
  attempts.slice(-8).forEach((a, i, arr) => {
    const h = (a.score / 100) * (chartH - 14)
    const x = margin + 10 + i * slot
    const isCurrent = a.id === report.id
    const barColor: [number, number, number] = isCurrent ? [11, 61, 145] : [181, 212, 244]
    doc.setFillColor(...barColor)
    doc.rect(x, y + chartH - h, barW, h, "F")
    doc.setFontSize(8)
    doc.setTextColor(70, 70, 70)
    doc.setFont("helvetica", isCurrent ? "bold" : "normal")
    doc.text(`${a.score}%`, x + barW / 2, y + chartH - h - 3, { align: "center" })
    doc.setTextColor(130, 130, 130)
    doc.text(`#${attempts.length - arr.length + i + 1}`, x + barW / 2, y + chartH + 11, { align: "center" })
  })
  y += chartH + 30

  // ── Historial ──
  if (previous.length > 0) {
    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      styles: { fontSize: 9, cellPadding: 5, textColor: [55, 65, 81] },
      headStyles: { fillColor: [11, 61, 145], textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      head: [["Intento", "Fecha", "Puntuación", "Aciertos", "Duración"]],
      body: attempts.map((a, i) => [
        `#${i + 1}`,
        fmtReportDate(a.date),
        `${a.score}%`,
        `${a.correct}/${a.total}`,
        fmtDuration(a.durationSec),
      ]),
    })
    y = ((doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable?.finalY ?? y) + 22
  }

  // ── Observaciones ──
  if (y > 700) {
    doc.addPage()
    y = 50
  }
  doc.setTextColor(40, 40, 40)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(11)
  doc.text("Observaciones", margin, y)
  y += 16
  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)
  doc.setTextColor(70, 70, 70)
  buildObservations(report, previous).forEach((note) => {
    const lines = doc.splitTextToSize(`•  ${note}`, contentWidth) as string[]
    doc.text(lines, margin, y)
    y += lines.length * 13 + 4
  })

  // ── Pie ──
  const pageH = doc.internal.pageSize.getHeight()
  doc.setFontSize(8)
  doc.setTextColor(150, 150, 150)
  doc.text(
    "Este reporte es informativo y no reemplaza la valoración del terapeuta.",
    pageWidth / 2,
    pageH - 24,
    { align: "center" }
  )

  const safeName = report.activityTitle
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .toLowerCase()
  doc.save(`reporte-${safeName}-${report.date.slice(0, 10)}.pdf`)
}

// ───────────────────────── Reporte consolidado ─────────────────────────

type RGB = [number, number, number]

const avg = (nums: number[]) =>
  nums.length ? Math.round(nums.reduce((s, n) => s + n, 0) / nums.length) : 0

/** Duración total legible (segundos → «1 h 05 min», «12 min 30 s») */
const fmtTotalTime = (sec: number) => {
  if (sec <= 0) return "—"
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  if (h > 0) return `${h} h ${String(m).padStart(2, "0")} min`
  return fmtDuration(sec)
}

const lastTableY = (doc: jsPDF, fallback: number) =>
  (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? fallback

export interface ConsolidatedReportOptions {
  /** Nombre que se muestra en el encabezado (por defecto se deduce de los reportes) */
  patientName?: string
}

/**
 * Genera y descarga UN solo PDF con todas las actividades realizadas:
 * resumen general, desempeño por actividad y por área, detalle cronológico
 * de cada sesión y observaciones automáticas.
 */
export function downloadConsolidatedReportPdf(
  reports: ActivityReport[],
  options: ConsolidatedReportOptions = {}
) {
  if (reports.length === 0) return

  const sorted = [...reports].sort((a, b) => a.date.localeCompare(b.date))
  const doc = new jsPDF({ unit: "pt", format: "a4" })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 40
  const contentWidth = pageWidth - margin * 2
  const BLUE: RGB = [11, 61, 145]

  const patientNames = Array.from(new Set(sorted.map((r) => r.patientName)))
  const multiPatient = patientNames.length > 1
  const subject = options.patientName ?? (multiPatient ? "Todos los pacientes" : patientNames[0])

  // ── Agregados ──
  const totalSessions = sorted.length
  const totalSec = sorted.reduce((s, r) => s + (r.durationSec ?? 0), 0)
  const totalPoints = sorted.reduce((s, r) => s + r.pointsEarned, 0)
  const avgScore = avg(sorted.map((r) => r.score))
  const overall = levelOf(avgScore)

  const groupBy = (keyOf: (r: ActivityReport) => string) => {
    const map = new Map<string, ActivityReport[]>()
    sorted.forEach((r) => map.set(keyOf(r), [...(map.get(keyOf(r)) ?? []), r]))
    return Array.from(map.values())
  }

  const activityRows = groupBy((r) => r.activityId)
    .map((list) => {
      const scores = list.map((r) => r.score)
      return {
        title: list[0].activityTitle,
        category: list[0].category,
        attempts: list.length,
        avg: avg(scores),
        best: Math.max(...scores),
        last: scores[scores.length - 1],
        sec: list.reduce((s, r) => s + (r.durationSec ?? 0), 0),
      }
    })
    .sort((a, b) => a.title.localeCompare(b.title, "es"))

  const categoryRows = groupBy((r) => r.category)
    .map((list) => ({
      category: list[0].category,
      sessions: list.length,
      avg: avg(list.map((r) => r.score)),
    }))
    .sort((a, b) => b.avg - a.avg)

  // ── Control de posición vertical ──
  let y = 0
  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 50) {
      doc.addPage()
      y = 50
    }
  }
  const sectionTitle = (text: string) => {
    ensureSpace(60)
    doc.setTextColor(40, 40, 40)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(12)
    doc.text(text, margin, y)
    y += 10
  }

  // ── Encabezado ──
  doc.setFillColor(...BLUE)
  doc.rect(0, 0, pageWidth, 70, "F")
  doc.setTextColor(255, 255, 255)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(17)
  doc.text("Reporte General de Actividades", margin, 32)
  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  doc.text("Sistema de Apoyo Terapéutico TEA", margin, 50)
  doc.text(`Generado el ${fmtReportDate(new Date().toISOString())}`, pageWidth - margin, 32, { align: "right" })

  const fmtDay = (iso: string) => new Date(iso).toLocaleDateString("es-BO")
  const period =
    fmtDay(sorted[0].date) === fmtDay(sorted[sorted.length - 1].date)
      ? fmtDay(sorted[0].date)
      : `${fmtDay(sorted[0].date)} al ${fmtDay(sorted[sorted.length - 1].date)}`

  doc.setTextColor(40, 40, 40)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(13)
  doc.text(subject, margin, 100)
  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)
  doc.setTextColor(110, 110, 110)
  doc.text(`Período: ${period}`, margin, 116)

  // ── Tarjetas de resumen ──
  y = 134
  const cards: { label: string; value: string; color: RGB }[] = [
    { label: "Sesiones realizadas", value: String(totalSessions), color: BLUE },
    { label: "Actividades distintas", value: String(activityRows.length), color: BLUE },
    { label: "Puntaje promedio", value: `${avgScore}%`, color: overall.color },
    { label: "Tiempo total", value: fmtTotalTime(totalSec), color: [83, 74, 183] },
    { label: "Puntos ganados", value: `+${totalPoints}`, color: [186, 117, 23] },
  ]
  const gap = 8
  const cardW = (contentWidth - gap * (cards.length - 1)) / cards.length
  cards.forEach((c, i) => {
    const x = margin + i * (cardW + gap)
    doc.setDrawColor(226, 232, 240)
    doc.setFillColor(248, 250, 252)
    doc.roundedRect(x, y, cardW, 54, 6, 6, "FD")
    doc.setTextColor(...c.color)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(c.value.length > 7 ? 11 : 16)
    doc.text(c.value, x + cardW / 2, y + 26, { align: "center" })
    doc.setTextColor(120, 120, 120)
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8)
    doc.text(c.label, x + cardW / 2, y + 42, { align: "center" })
  })
  y += 54 + 26

  // ── Gráfico: promedio por actividad ──
  sectionTitle("Puntaje promedio por actividad")
  y += 8
  const labelW = 170
  const barMax = contentWidth - labelW - 40
  activityRows.forEach((a) => {
    ensureSpace(20)
    const label = a.title.length > 30 ? `${a.title.slice(0, 29)}…` : a.title
    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    doc.setTextColor(70, 70, 70)
    doc.text(label, margin, y + 9)
    doc.setFillColor(238, 242, 247)
    doc.rect(margin + labelW, y, barMax, 12, "F")
    doc.setFillColor(...levelOf(a.avg).color)
    doc.rect(margin + labelW, y, Math.max(2, (a.avg / 100) * barMax), 12, "F")
    doc.setFont("helvetica", "bold")
    doc.text(`${a.avg}%`, margin + labelW + barMax + 6, y + 9)
    y += 18
  })
  y += 14

  // ── Tabla: resumen por actividad ──
  sectionTitle("Resumen por actividad")
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    styles: { fontSize: 8.5, cellPadding: 5, textColor: [55, 65, 81] },
    headStyles: { fillColor: BLUE, textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    head: [["Actividad", "Área", "Intentos", "Promedio", "Mejor", "Último", "Tiempo"]],
    body: activityRows.map((a) => [
      a.title,
      a.category,
      String(a.attempts),
      `${a.avg}%`,
      `${a.best}%`,
      `${a.last}%`,
      fmtTotalTime(a.sec),
    ]),
  })
  y = lastTableY(doc, y) + 24

  // ── Tabla: resumen por área ──
  sectionTitle("Resumen por área")
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    styles: { fontSize: 8.5, cellPadding: 5, textColor: [55, 65, 81] },
    headStyles: { fillColor: BLUE, textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    head: [["Área", "Sesiones", "Promedio"]],
    body: categoryRows.map((c) => [c.category, String(c.sessions), `${c.avg}%`]),
  })
  y = lastTableY(doc, y) + 24

  // ── Tabla: resumen por paciente (solo si hay varios) ──
  if (multiPatient) {
    sectionTitle("Resumen por paciente")
    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      styles: { fontSize: 8.5, cellPadding: 5, textColor: [55, 65, 81] },
      headStyles: { fillColor: BLUE, textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      head: [["Paciente", "Sesiones", "Promedio", "Tiempo", "Puntos"]],
      body: groupBy((r) => r.patientName).map((list) => [
        list[0].patientName,
        String(list.length),
        `${avg(list.map((r) => r.score))}%`,
        fmtTotalTime(list.reduce((s, r) => s + (r.durationSec ?? 0), 0)),
        `+${list.reduce((s, r) => s + r.pointsEarned, 0)}`,
      ]),
    })
    y = lastTableY(doc, y) + 24
  }

  // ── Detalle cronológico de todas las sesiones ──
  sectionTitle("Detalle de todas las actividades realizadas")
  const scoreCol = multiPatient ? 4 : 3
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    styles: { fontSize: 8, cellPadding: 4, textColor: [55, 65, 81] },
    headStyles: { fillColor: BLUE, textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    head: [["N.º", "Fecha", ...(multiPatient ? ["Paciente"] : []), "Actividad", "Puntaje", "Aciertos", "Duración", "Puntos"]],
    body: sorted.map((r, i) => [
      String(i + 1),
      fmtReportDate(r.date),
      ...(multiPatient ? [r.patientName] : []),
      r.activityTitle,
      `${r.score}%`,
      `${r.correct}/${r.total}`,
      fmtDuration(r.durationSec),
      `+${r.pointsEarned}`,
    ]),
    didParseCell: (data) => {
      if (data.section === "body" && data.column.index === scoreCol) {
        data.cell.styles.textColor = levelOf(sorted[data.row.index].score).color
        data.cell.styles.fontStyle = "bold"
      }
    },
  })
  y = lastTableY(doc, y) + 24

  // ── Observaciones generales ──
  const notes: string[] = [
    `Se registraron ${totalSessions} sesiones de ${activityRows.length} actividades distintas, con un puntaje promedio de ${avgScore}% (nivel "${overall.label}").`,
  ]
  if (activityRows.length > 1) {
    const byAvg = [...activityRows].sort((a, b) => b.avg - a.avg)
    const top = byAvg[0]
    const low = byAvg[byAvg.length - 1]
    notes.push(`Mayor desempeño en «${top.title}» (${top.avg}%).`)
    if (low.avg < top.avg) notes.push(`La actividad que más requiere refuerzo es «${low.title}» (${low.avg}%).`)
  }
  if (totalSessions >= 4) {
    const half = Math.floor(totalSessions / 2)
    const first = avg(sorted.slice(0, half).map((r) => r.score))
    const second = avg(sorted.slice(half).map((r) => r.score))
    const diff = second - first
    notes.push(
      diff > 0
        ? `En la segunda mitad de las sesiones el promedio subió ${diff} puntos porcentuales (de ${first}% a ${second}%).`
        : diff < 0
        ? `En la segunda mitad de las sesiones el promedio bajó ${Math.abs(diff)} puntos porcentuales (de ${first}% a ${second}%).`
        : `El promedio se mantuvo estable entre la primera y la segunda mitad de las sesiones (${first}%).`
    )
  }
  notes.push(
    avgScore < 60
      ? "Se recomienda repetir las actividades con acompañamiento y reforzar los aciertos."
      : avgScore < 90
      ? "Se recomienda seguir practicando para consolidar el aprendizaje."
      : "Se sugiere avanzar a actividades de mayor dificultad."
  )

  sectionTitle("Observaciones generales")
  y += 8
  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)
  doc.setTextColor(70, 70, 70)
  notes.forEach((note) => {
    const lines = doc.splitTextToSize(`•  ${note}`, contentWidth) as string[]
    ensureSpace(lines.length * 13 + 4)
    doc.text(lines, margin, y)
    y += lines.length * 13 + 4
  })

  // ── Pie de página con numeración en todas las hojas ──
  const pages = doc.getNumberOfPages()
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p)
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8)
    doc.setTextColor(150, 150, 150)
    doc.text(
      "Este reporte es informativo y no reemplaza la valoración del terapeuta.",
      pageWidth / 2,
      pageHeight - 24,
      { align: "center" }
    )
    doc.text(`Página ${p} de ${pages}`, pageWidth - margin, pageHeight - 24, { align: "right" })
  }

  const safeName = subject
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .toLowerCase()
  doc.save(`reporte-general-${safeName}-${new Date().toISOString().slice(0, 10)}.pdf`)
}
