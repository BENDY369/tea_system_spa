# Cambios – versión 10 (13/11/2026)

Correcciones de los defectos encontrados en las pruebas de caja negra (12/11/2026) y mejoras de interfaz.
Resultado de la segunda ejecución: 27 de 27 casos aprobados.

## Defectos corregidos

| Caso | Problema | Corrección | Archivos |
|------|----------|------------|----------|
| 1.8 | Sin sesión, `/admin/...` mostraba una página en blanco | Nuevo componente `RoleRoute`: sin sesión redirige a `/home/login` | `components/redirector/RoleRoute.tsx`, `App.tsx` |
| 1.9 | Un paciente podía abrir módulos del administrador | `RoleRoute` valida el rol y envía a cada usuario a su panel | `App.tsx`, `utils/session.ts` |
| 1.10 | «Cerrar Sesión» no respondía al clic | El encabezado quedaba debajo de la capa que cierra el menú; se subió su `z-index`. El cierre de sesión borra solo los datos de sesión | `components/layouts/LayoutAdmin.tsx` |
| 2.4 | Al crear una evaluación se borraban las anteriores y la fecha salía un día antes | Se cargan las evaluaciones existentes antes de guardar; fechas en hora local | `views/Evaluations/NewEvaluationView.tsx`, `utils/dates.ts` |
| 2.13 | El reporte de actividades quedaba a nombre de «Paciente» | La sesión del tutor guarda el niño asignado (Juan Pérez) | `views/Home/LoginView.tsx`, `views/Patients/activityReports.ts` |
| 2.14 | La biblioteca de actividades salía vacía | Leía las actividades de un slice distinto al que las guardaba y sobrescribía lo guardado con una lista vacía | `views/ExecActivities/ActivitiesLibrary.tsx` |
| — | El primer registro de paciente reemplazaba a los pacientes existentes | Se parte de la lista inicial si no hay pacientes guardados | `views/Patients/RegisterPatient.tsx` |

## Mejoras de interfaz y seguridad

- Mensajes de confirmación al crear usuarios, registrar pacientes (antes era una alerta del navegador) y crear evaluaciones.
- Contadores en singular: «1 resultado».
- Íconos de Bootstrap incluidos en el proyecto (paquete `bootstrap-icons`); ya no dependen del CDN.
- El menú de usuario muestra el rol y el correo; «Mi Perfil» y «Configuración» (llevaban a páginas inexistentes) se reemplazaron por «Gestión de usuarios» para el administrador.
- Si ya hay una sesión activa, la pantalla de login lleva directo al panel del rol.
- La sesión expira a las 8 horas (`utils/session.ts`).
- Crear usuario valida correo único y contraseña segura; la contraseña ya no se guarda en el navegador.
- Fechas mostradas en hora local de Bolivia en todas las listas (`utils/dates.ts`).
- `npm run build` vuelve a compilar sin errores de TypeScript (se corrigieron 6 errores previos).

# Cambios – versión 11 (20/11/2026)

Rol doctor – Mis pacientes:

- **Ver detalle** abre la nueva pantalla de detalle del paciente (`/doctor/patients/:id`) con ficha, indicadores, información personal y familiar, historial médico, progreso por área terapéutica e historial de actividades realizadas con descarga del reporte PDF; incluye accesos directos a nueva evaluación, tratamiento, asignar actividad y mensaje al tutor. (`views/Doctors/DoctorPatientDetail.tsx`)
- El botón **Historial** de cada tarjeta abre el detalle directamente en el historial de actividades; el botón **Mensaje** abre los mensajes.
- **Registrar paciente**: el niño que registra el doctor queda asignado a ese terapeuta y aparece en Mis pacientes; al terminar el registro se vuelve a la lista. Se agregó también un botón «Registrar paciente» en el encabezado de la lista. (`utils/doctorPatients.ts`, `views/Patients/RegisterPatient.tsx`)
- La lista de Mis pacientes ya no es fija en el código: se carga desde `utils/doctorPatients.ts`.
- Regresión: los 27 casos de prueba de caja negra siguen aprobados.

# Cambios – versión 12 (20/11/2026)

Reporte detallado de progreso (PDF) para el doctor y para el paciente o tutor (`utils/progressReport.ts`):

1. Datos del paciente (edad, diagnóstico, cuidador, terapeuta, inicio del tratamiento, sesiones).
2. Resumen del periodo: actividades realizadas, días con práctica, tiempo total, promedio y mejor resultado, puntos, racha máxima y tendencia.
3. Progreso por área terapéutica con barras (actual vs. meta) y tabla de brechas.
4. Evolución del desempeño: gráfico de puntajes por sesión con línea de tendencia y resumen semanal.
5. Avance por actividad: intentos, primer, último y mejor puntaje, promedio, variación, tiempo promedio y última vez.
6. Horarios: cronograma semanal del tratamiento, próximas sesiones, franjas horarias y días en que el niño practica, con su rendimiento.
7. Historial detallado de cada actividad (fecha, día, hora, aciertos, puntaje, duración, puntos y nivel).
8. Observaciones y recomendaciones automáticas, con redacción para el terapeuta o para la familia.

Dónde se descarga:
- Doctor: botón «Reporte detallado PDF» en el detalle del paciente y botón «Reporte detallado» en Seguimiento.
- Paciente / tutor: botón «Reporte detallado PDF» en Mis actividades y «Descargar reporte detallado» en Mi progreso.

Para el prototipo sin backend, los cuatro pacientes de ejemplo reciben una sola vez un historial de demostración de seis semanas (identificadores `demo-…`); las actividades reales que realiza el niño se suman a ese historial.
