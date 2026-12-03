import { Phone, Mail, Globe, Send } from "lucide-react"

const INPUT_CLS = "w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300"

export const ContactView = () => (
  <div className="space-y-10">
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-2">Contáctanos</h2>
      <p className="text-gray-500 text-sm">Estamos aquí para ayudarte. Escríbenos y te respondemos a la brevedad.</p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

      {/* Formulario */}
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-800">Envíanos un mensaje</h3>
          <p className="text-xs text-gray-400 mt-0.5">Completa el formulario y te respondemos a la brevedad</p>
        </div>
        <div className="px-6 py-5">
          <form className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Nombre</label>
                <input type="text" placeholder="Tu nombre" className={INPUT_CLS} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Email</label>
                <input type="email" placeholder="tu@email.com" className={INPUT_CLS} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Asunto</label>
              <input type="text" placeholder="Asunto del mensaje" className={INPUT_CLS} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Mensaje</label>
              <textarea rows={4} placeholder="Escribe tu mensaje aquí..." className={`${INPUT_CLS} resize-none`} />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#0B3D91] hover:bg-[#0a3480] text-white text-sm font-medium rounded-xl transition-colors"
            >
              <Send size={14} /> Enviar mensaje
            </button>
          </form>
        </div>
      </div>

      {/* Info de contacto */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-gray-800">Información de contacto</h3>

        {[
          { icon: <Phone size={16} />, label: "Teléfono",  value: "+591 2 1234567",         bg: "bg-blue-50",  text: "text-[#0B3D91]" },
          { icon: <Mail  size={16} />, label: "Email",     value: "contacto@autismocare.bo", bg: "bg-green-50", text: "text-[#1D9E75]" },
          { icon: <Globe size={16} />, label: "Sitio web", value: "www.autismocare.bo",      bg: "bg-purple-50",text: "text-[#534AB7]" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-4 p-4 border border-gray-100 rounded-xl">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${item.bg} ${item.text}`}>
              {item.icon}
            </div>
            <div>
              <p className="text-xs text-gray-400">{item.label}</p>
              <p className="text-sm font-medium text-gray-700">{item.value}</p>
            </div>
          </div>
        ))}

        {/* Redes sociales */}
        <div className="p-4 border border-gray-100 rounded-xl">
          <p className="text-xs font-medium text-gray-500 mb-3">Síguenos en redes sociales</p>
          <div className="flex gap-2">
            {["FB", "TW", "IG", "YT"].map((s) => (
              <a
                key={s}
                href="#"
                className="w-9 h-9 rounded-lg bg-blue-50 text-[#0B3D91] flex items-center justify-center text-xs font-semibold hover:bg-blue-100 transition-colors"
              >
                {s}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
)
