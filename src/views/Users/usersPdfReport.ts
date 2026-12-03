import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"
import type { User } from "../../store/slices/usersSlice"

const STATUS_LABEL: Record<User["status"], string> = {
  active: "Activo",
  inactive: "Inactivo",
}

const fmtDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("es-BO") : "—")
const fmtDateTime = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString("es-BO", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : "Sin registro"

/**
 * Genera y descarga un reporte en PDF con el listado de usuarios del sistema
 * (nombre, correo, rol, estado, fecha de registro y último ingreso).
 */
export function exportUsersReportToPdf(users: User[]) {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" })
  const pageWidth = doc.internal.pageSize.getWidth()

  // ── Encabezado ──
  doc.setFillColor(11, 61, 145) // #0B3D91
  doc.rect(0, 0, pageWidth, 60, "F")
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(16)
  doc.setFont("helvetica", "bold")
  doc.text("Reporte de Gestión de Usuarios", 32, 28)
  doc.setFontSize(9)
  doc.setFont("helvetica", "normal")
  doc.text("Sistema de Apoyo Terapéutico TEA", 32, 44)

  const generatedAt = new Date().toLocaleString("es-BO", {
    day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
  })
  doc.setFontSize(9)
  doc.text(`Generado el ${generatedAt}`, pageWidth - 32, 28, { align: "right" })

  // ── Resumen ──
  const total = users.length
  const active = users.filter((u) => u.status === "active").length
  const inactive = total - active

  doc.setTextColor(60, 60, 60)
  doc.setFontSize(10)
  doc.text(`Total de usuarios: ${total}    ·    Activos: ${active}    ·    Inactivos: ${inactive}`, 32, 80)

  // ── Tabla ──
  autoTable(doc, {
    startY: 96,
    margin: { left: 32, right: 32 },
    styles: { fontSize: 8.5, cellPadding: 6, textColor: [55, 65, 81] },
    headStyles: { fillColor: [11, 61, 145], textColor: [255, 255, 255], fontStyle: "bold" },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    head: [["Usuario", "Correo", "Rol", "Estado", "Registro", "Último ingreso"]],
    body: users.map((u) => [
      u.name,
      u.email,
      u.role,
      STATUS_LABEL[u.status],
      fmtDate(u.createdAt),
      fmtDateTime(u.lastLoginAt),
    ]),
  })

  const fileDate = new Date().toISOString().split("T")[0]
  doc.save(`reporte-usuarios-${fileDate}.pdf`)
}
