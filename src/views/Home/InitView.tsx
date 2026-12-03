import { Brain, Activity, BarChart2, ChevronRight, Stethoscope } from "lucide-react"

const SERVICES = [
  {
    title: "Diagnóstico inteligente",
    icon:  <Brain size={20} />,
    description: "Evaluación inicial mediante IA para identificar patrones y necesidades específicas de cada niño.",
    color: "bg-blue-50 text-[#0B3D91]",
  },
  {
    title: "Terapias personalizadas",
    icon:  <Activity size={20} />,
    description: "Programas terapéuticos adaptados a las necesidades individuales con seguimiento continuo.",
    color: "bg-green-50 text-[#1D9E75]",
  },
  {
    title: "Seguimiento remoto",
    icon:  <BarChart2 size={20} />,
    description: "Monitoreo a distancia y ajustes de tratamiento en tiempo real, incluso durante situaciones de crisis.",
    color: "bg-purple-50 text-[#534AB7]",
  },
]

export const InitView = () => (
  <div className="space-y-16">

    {/* Hero */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
      <div>
        <span className="inline-block text-xs font-semibold text-[#0B3D91] bg-blue-50 border border-blue-100 rounded-full px-3 py-1 mb-4">
          Sistema TEA · Bolivia
        </span>
        <h1 className="text-4xl font-bold text-gray-900 leading-tight mb-5">
          Tratamiento personalizado para <span className="text-[#0B3D91]">TEA</span>
        </h1>
        <p className="text-gray-500 leading-relaxed mb-4">
          Bienvenido a nuestro sistema de tratamiento personalizado basado en inteligencia artificial para
          niños con Trastorno del Espectro Autista en Bolivia.
        </p>
        <p className="text-gray-500 leading-relaxed mb-8">
          Garantizamos acceso equitativo y efectivo a terapias adaptadas a las necesidades individuales de
          cada niño, superando barreras de acceso a especialistas y recursos terapéuticos.
        </p>
        <div className="flex flex-wrap gap-3">
          <button className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B3D91] hover:bg-[#0a3480] text-white text-sm font-medium rounded-xl transition-colors">
            Conocer más <ChevronRight size={15} />
          </button>
          <button className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#0B3D91] text-[#0B3D91] hover:bg-blue-50 text-sm font-medium rounded-xl transition-colors">
            <Stethoscope size={15} /> Contactar especialista
          </button>
        </div>
      </div>
      <div className="rounded-2xl overflow-hidden border border-gray-100 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100 h-80 flex items-center justify-center">
        <div className="text-center text-[#0B3D91]/30">
          <Brain size={80} />
          <p className="text-sm mt-2 font-medium">AutismoCare Bolivia</p>
        </div>
      </div>
    </div>

    {/* Servicios */}
    <div>
      <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">Nuestros servicios</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {SERVICES.map((s) => (
          <div key={s.title} className="border border-gray-100 rounded-2xl overflow-hidden hover:border-gray-200 transition-colors">
            <div className="p-5 border-b border-gray-50">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${s.color}`}>
                {s.icon}
              </div>
              <h3 className="text-sm font-semibold text-gray-800">{s.title}</h3>
            </div>
            <div className="p-5">
              <p className="text-sm text-gray-500 leading-relaxed">{s.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
)
