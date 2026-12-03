import { MapPin, Phone, Clock } from "lucide-react"

const SEDES = [
  {
    city: "La Paz",
    address: "Av. 6 de Agosto #123, Zona Sopocachi",
    phone: "+591 2 1234567",
    hours: "Lun–Vie 8:00–18:00",
    accent: "before:bg-[#0B3D91]",
    iconBg: "bg-blue-50",
    iconCl: "text-[#0B3D91]",
  },
  {
    city: "Santa Cruz",
    address: "Calle Beni #456, 2do Anillo",
    phone: "+591 3 7654321",
    hours: "Lun–Vie 8:00–18:00",
    accent: "before:bg-[#1D9E75]",
    iconBg: "bg-green-50",
    iconCl: "text-[#1D9E75]",
  },
  {
    city: "Cochabamba",
    address: "Av. América #789, Zona Norte",
    phone: "+591 4 9876543",
    hours: "Lun–Vie 8:00–18:00",
    accent: "before:bg-[#534AB7]",
    iconBg: "bg-purple-50",
    iconCl: "text-[#534AB7]",
  },
]

export const FindUsView = () => (
  <div className="space-y-10">
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-2">Encuéntranos</h2>
      <p className="text-gray-500 text-sm">Estamos presentes en las principales ciudades de Bolivia</p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">

      {/* Mapa placeholder */}
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl h-96 flex flex-col items-center justify-center border border-blue-100">
        <MapPin size={48} className="text-[#0B3D91]/30 mb-3" />
        <p className="text-sm text-[#0B3D91]/50 font-medium">Mapa de ubicación</p>
        <p className="text-xs text-[#0B3D91]/30 mt-1">Bolivia</p>
      </div>

      {/* Sedes */}
      <div className="space-y-4">
        <h3 className="text-base font-semibold text-gray-800">Nuestras sedes</h3>
        {SEDES.map((sede) => (
          <div
            key={sede.city}
            className={`bg-white border border-gray-100 rounded-xl p-5 relative overflow-hidden
              before:absolute before:inset-y-0 before:left-0 before:w-1 before:rounded-l-xl ${sede.accent}`}
          >
            <div className="flex items-start gap-3">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${sede.iconBg} ${sede.iconCl}`}>
                <MapPin size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800">{sede.city}</p>
                <p className="text-xs text-gray-500 mt-1">{sede.address}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
                  <span className="flex items-center gap-1 text-xs text-gray-400">
                    <Phone size={10} /> {sede.phone}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-gray-400">
                    <Clock size={10} /> {sede.hours}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
)
