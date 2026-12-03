import { BarChart2, Camera, User, Loader2, ChevronRight } from "lucide-react"
import { useRef, useState } from "react"

export const DiagnosticView = () => {
  const [showResults,   setShowResults]   = useState(false)
  const [progress,      setProgress]      = useState(0)
  const [cameraActive,  setCameraActive]  = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const mockResults = {
    Atención:                 75,
    Comunicación:             60,
    "Interacción social":     82,
    "Comportamiento repetitivo": 45,
  }

  const toggleCamera = async () => {
    if (cameraActive) {
      const stream = videoRef.current?.srcObject as MediaStream
      stream?.getTracks().forEach((t) => t.stop())
      if (videoRef.current) videoRef.current.srcObject = null
      setCameraActive(false)
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
          setCameraActive(true)
        }
      } catch (err) {
        console.error("Error accessing camera:", err)
      }
    }
  }

  const startDiagnosis = () => {
    setProgress(0)
    setShowResults(false)
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setShowResults(true)
          return 100
        }
        return prev + 5
      })
    }, 200)
  }

  const scoreColor = (v: number) =>
    v >= 80 ? "bg-green-500" : v >= 60 ? "bg-[#0B3D91]" : v >= 40 ? "bg-amber-500" : "bg-red-500"

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Diagnóstico previo</h2>
        <p className="text-gray-500 text-sm max-w-xl">
          Evaluación preliminar mediante análisis de patrones de comportamiento. No reemplaza el diagnóstico
          profesional, pero ayuda a identificar signos tempranos.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Panel principal */}
        <div className="md:col-span-2 space-y-5">

          {/* Instrucciones */}
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-[#0B3D91] mb-3">Instrucciones</h3>
            <ol className="space-y-2 text-xs text-gray-600">
              {[
                "Active su cámara haciendo clic en el botón \"Activar cámara\"",
                "Asegúrese de que el niño esté frente a la cámara en un ambiente bien iluminado",
                "Haga clic en \"Iniciar diagnóstico\" y siga las instrucciones en pantalla",
                "Complete los ejercicios solicitados",
                "Los resultados preliminares aparecerán en el panel derecho",
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#0B3D91] text-white text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5 font-semibold">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          {/* Cámara */}
          <div>
            <div className="relative bg-gray-900 rounded-2xl overflow-hidden h-80 flex items-center justify-center">
              {cameraActive ? (
                <video ref={videoRef} autoPlay playsInline controls className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center text-white/40">
                  <Camera size={48} className="mb-3" />
                  <p className="text-sm">La cámara está desactivada</p>
                </div>
              )}

              {/* Indicador activo */}
              {cameraActive && (
                <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/50 rounded-full px-2.5 py-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-white text-[10px] font-medium">En vivo</span>
                </div>
              )}
            </div>

            {/* Controles */}
            <div className="flex justify-between mt-4 gap-3">
              <button
                onClick={toggleCamera}
                className={`px-5 py-2.5 text-sm font-medium rounded-xl transition-colors ${
                  cameraActive
                    ? "bg-red-600 hover:bg-red-700 text-white"
                    : "bg-[#0B3D91] hover:bg-[#0a3480] text-white"
                }`}
              >
                {cameraActive ? "Desactivar cámara" : "Activar cámara"}
              </button>
              <button
                onClick={startDiagnosis}
                disabled={!cameraActive}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1D9E75] hover:bg-[#187d5e] text-white rounded-xl transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <ChevronRight size={15} /> Iniciar diagnóstico
              </button>
            </div>

            {/* Barra de progreso */}
            {progress > 0 && progress < 100 && (
              <div className="mt-4 bg-white border border-gray-100 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Loader2 size={14} className="text-[#0B3D91] animate-spin" />
                  <p className="text-xs text-gray-600 font-medium">Procesando diagnóstico... {progress}%</p>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#0B3D91] rounded-full transition-all" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Panel de resultados */}
        <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden self-start sticky top-20">
          <div className="bg-[#0B3D91] px-5 py-4">
            <div className="flex items-center gap-2">
              <BarChart2 size={16} className="text-white" />
              <h3 className="text-sm font-semibold text-white">Resultados</h3>
            </div>
            <p className="text-xs text-white/60 mt-0.5">Evaluación preliminar</p>
          </div>

          <div className="p-5">
            {showResults ? (
              <div className="space-y-5">
                {Object.entries(mockResults).map(([key, value]) => (
                  <div key={key}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-medium text-gray-700">{key}</span>
                      <span className="font-semibold text-gray-800">{value}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${scoreColor(value)}`} style={{ width: `${value}%` }} />
                    </div>
                  </div>
                ))}

                <div className="pt-4 border-t border-gray-100">
                  <p className="text-xs font-semibold text-gray-700 mb-2">Recomendaciones</p>
                  <ul className="space-y-2">
                    {[
                      "Se recomienda evaluación profesional para confirmar resultados",
                      "Ejercicios de atención focalizada",
                      "Terapia de lenguaje para mejorar comunicación",
                    ].map((r, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-gray-500">
                        <span className="w-1 h-1 rounded-full bg-[#0B3D91] mt-1.5 flex-shrink-0" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>

                <button className="w-full py-2.5 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#0a3480] rounded-xl transition-colors">
                  Agendar consulta especializada
                </button>
              </div>
            ) : (
              <div className="text-center py-10">
                <User size={40} className="text-gray-200 mx-auto mb-3" />
                <p className="text-xs text-gray-400 leading-relaxed">
                  Los resultados aparecerán aquí después de completar los ejercicios de diagnóstico.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
