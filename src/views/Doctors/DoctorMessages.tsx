"use client"

import { useState } from "react"
import { MessageSquare, Search, Send } from "lucide-react"

const AVATAR_PALETTE = [
  { bg: "#EBF3FD", text: "#0C447C" },
  { bg: "#E3F5EE", text: "#085041" },
  { bg: "#FEF3E2", text: "#633806" },
]

const initials = (name: string) =>
  name.split(" ").slice(-2).map((n) => n[0]).join("").toUpperCase()

export default function DoctorMessages() {
  const [selectedConversation, setSelectedConversation] = useState("1")
  const [messageText, setMessageText] = useState("")

  const conversations = [
    { id: "1", name: "Padres de Juan Pérez",      lastMessage: "Gracias por el reporte, Doctor", timestamp: "10:30 AM", unread: 2 },
    { id: "2", name: "Padres de Miguel Rodríguez", lastMessage: "¿Cuándo es la próxima sesión?",  timestamp: "Ayer",     unread: 0 },
    { id: "3", name: "Padres de Ana Torres",       lastMessage: "Ana ha mejorado mucho",           timestamp: "15 Dic",   unread: 1 },
  ]

  const messages: Record<string, { id: string; sender: "doctor" | "parent"; text: string; timestamp: string }[]> = {
    "1": [
      { id: "1", sender: "doctor", text: "Buenas tardes. Les comparto el reporte de progreso de Juan de esta semana.", timestamp: "10:15 AM" },
      { id: "2", sender: "parent", text: "Muchas gracias, Doctor. ¿Cómo ha estado Juan en las sesiones?",             timestamp: "10:20 AM" },
      { id: "3", sender: "doctor", text: "Juan ha mostrado mejoras significativas en comunicación. Está participando más activamente en las actividades grupales.", timestamp: "10:25 AM" },
      { id: "4", sender: "parent", text: "Gracias por el reporte, Doctor",                                              timestamp: "10:30 AM" },
    ],
  }

  const currentConversation = conversations.find((c) => c.id === selectedConversation)
  const currentMessages     = messages[selectedConversation] ?? []

  const handleSend = () => {
    if (messageText.trim()) setMessageText("")
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
          <MessageSquare size={16} className="text-white" />
        </div>
        <div>
          <p className="text-white font-medium text-sm leading-none">Mensajes</p>
          <p className="text-white/50 text-xs mt-0.5">Comunícate con los padres de tus pacientes</p>
        </div>
      </div>

      {/* Contenedor principal */}
      <div className="flex-1 flex overflow-hidden" style={{ height: "calc(100vh - 68px)" }}>

        {/* ── Sidebar de conversaciones ── */}
        <div className="w-72 flex-shrink-0 bg-white border-r border-gray-100 flex flex-col">

          {/* Búsqueda */}
          <div className="p-4 border-b border-gray-100">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar conversación..."
                className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300"
              />
            </div>
          </div>

          {/* Lista */}
          <div className="flex-1 overflow-y-auto">
            {conversations.map((conv, i) => {
              const av  = AVATAR_PALETTE[i % AVATAR_PALETTE.length]
              const sel = selectedConversation === conv.id
              return (
                <div
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv.id)}
                  className={`px-4 py-3.5 cursor-pointer border-b border-gray-50 transition-colors flex items-center gap-3
                    ${sel ? "bg-blue-50 border-l-2 border-[#0B3D91]" : "border-l-2 border-transparent hover:bg-gray-50"}`}
                >
                  <div className="relative flex-shrink-0">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-medium"
                      style={{ backgroundColor: av.bg, color: av.text }}
                    >
                      {initials(conv.name)}
                    </div>
                    {conv.unread > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-medium">
                        {conv.unread}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline">
                      <p className="text-sm font-medium text-gray-800 truncate">{conv.name}</p>
                      <span className="text-[10px] text-gray-400 flex-shrink-0 ml-1">{conv.timestamp}</span>
                    </div>
                    <p className="text-xs text-gray-400 truncate mt-0.5">{conv.lastMessage}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* ── Área de mensajes ── */}
        <div className="flex-1 flex flex-col bg-gray-50">

          {/* Header de la conversación */}
          {currentConversation && (
            <div className="bg-white border-b border-gray-100 px-5 py-3.5 flex items-center gap-3">
              {(() => {
                const i  = conversations.findIndex((c) => c.id === selectedConversation)
                const av = AVATAR_PALETTE[i % AVATAR_PALETTE.length]
                return (
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0"
                    style={{ backgroundColor: av.bg, color: av.text }}
                  >
                    {initials(currentConversation.name)}
                  </div>
                )
              })()}
              <div>
                <p className="text-sm font-medium text-gray-800">{currentConversation.name}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                  <span className="text-[11px] text-gray-400">En línea</span>
                </div>
              </div>
            </div>
          )}

          {/* Mensajes */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            {currentMessages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === "doctor" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-sm px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    msg.sender === "doctor"
                      ? "bg-[#0B3D91] text-white rounded-br-sm"
                      : "bg-white border border-gray-100 text-gray-800 rounded-bl-sm"
                  }`}
                >
                  <p>{msg.text}</p>
                  <p className={`text-[10px] mt-1 ${msg.sender === "doctor" ? "text-blue-200" : "text-gray-400"}`}>
                    {msg.timestamp}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="bg-white border-t border-gray-100 px-5 py-3.5">
            <div className="flex gap-2 items-center">
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Escribe un mensaje..."
                className="flex-1 px-4 py-2 text-sm border border-gray-200 rounded-xl outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300"
              />
              <button
                onClick={handleSend}
                className="w-9 h-9 bg-[#0B3D91] hover:bg-[#0a3480] text-white rounded-xl flex items-center justify-center transition-colors flex-shrink-0"
              >
                <Send size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
