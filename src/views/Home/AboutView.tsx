import { Users, Heart, Award } from "lucide-react"

const TEAM = [
  { initials: "AG", name: "Dr. Ana García",      role: "Psicóloga clínica",          bg: "#EBF3FD", text: "#0C447C" },
  { initials: "CM", name: "Lic. Carlos Mendoza", role: "Terapeuta ocupacional",       bg: "#E3F5EE", text: "#085041" },
  { initials: "MG", name: "Dra. María González", role: "Logopeda",                    bg: "#F3F0FD", text: "#3C3489" },
  { initials: "JR", name: "Dr. Javier Ríos",     role: "Neurólogo pediátrico",        bg: "#FEF3E2", text: "#633806" },
]

const VALUES = [
  { icon: <Heart  size={18} />, title: "Empatía",       desc: "Acompañamos a cada familia con comprensión y respeto.",                     bg: "bg-pink-50",   text: "text-pink-700"   },
  { icon: <Users  size={18} />, title: "Equipo",        desc: "Profesionales multidisciplinarios trabajando de forma coordinada.",          bg: "bg-blue-50",   text: "text-[#0B3D91]" },
  { icon: <Award  size={18} />, title: "Excelencia",    desc: "Comprometidos con los más altos estándares de calidad terapéutica.",        bg: "bg-amber-50",  text: "text-amber-700"  },
]

export const AboutView = () => (
  <div className="space-y-14">

    {/* Intro */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-5">Quiénes somos</h2>
        <div className="space-y-4 text-gray-500 leading-relaxed text-sm">
          <p>Somos un equipo multidisciplinario de profesionales dedicados a mejorar la calidad de vida de niños con TEA en Bolivia.</p>
          <p>Nuestra misión es democratizar el acceso a tratamientos de calidad, combinando la experiencia clínica con tecnología de vanguardia.</p>
          <p>Trabajamos con psicólogos, terapeutas ocupacionales, logopedas y especialistas en desarrollo infantil para ofrecer un enfoque integral.</p>
        </div>
      </div>

      {/* Valores */}
      <div className="space-y-3">
        {VALUES.map((v) => (
          <div key={v.title} className="flex items-start gap-4 p-4 border border-gray-100 rounded-xl hover:border-gray-200 transition-colors">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${v.bg} ${v.text}`}>
              {v.icon}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">{v.title}</p>
              <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{v.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Equipo */}
    <div>
      <h3 className="text-xl font-bold text-gray-900 mb-6">Nuestro equipo</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {TEAM.map((member) => (
          <div key={member.initials} className="text-center border border-gray-100 rounded-2xl p-5 hover:border-gray-200 transition-colors">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-lg font-semibold mx-auto mb-3"
              style={{ backgroundColor: member.bg, color: member.text }}
            >
              {member.initials}
            </div>
            <p className="text-sm font-semibold text-gray-800">{member.name}</p>
            <p className="text-xs text-gray-400 mt-0.5">{member.role}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
)
