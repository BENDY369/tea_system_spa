"use client"

import { useState } from "react"
import { MessageSquare, Send, CalendarDays, HelpCircle, ClipboardList } from "lucide-react"

export default function PatientMessages() {
  const [messageText, setMessageText] = useState("")

  const therapist = { name: "Dr. María González", initials: "MG" }

  const [messages] = useState([
    { id: "1", sender: "therapist", text: "¡Hola! ¿Cómo te fue con las actividades de hoy?",                        timestamp: "10:15 AM" },
    { id: "2", sender: "patient",   text: "¡Muy bien! Me gustó mucho el juego de las emociones",                     timestamp: "10:20 AM" },
    { id: "3", sender: "therapist", text: "¡Qué alegría! Me encanta que te haya gustado. ¿Cuál fue tu emoción favorita?", timestamp: "10:22 AM" },
    { id: "4", sender: "patient",   text: "La felicidad porque es cuando estoy con mis amigos",                       timestamp: "10:25 AM" },
    { id: "5", sender: "therapist", text: "¡Perfecto! Eso es muy bonito. Sigue practicando y nos vemos en la próxima sesión 😊", timestamp: "10:28 AM" },
  ])

  const handleSend = () => { if (messageText.trim()) setMessageText("") }

  return (
    <div className="min-h-screen bg-[#F0F4FF] flex flex-col">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
          <MessageSquare size={16} className="text-white" />
        </div>
        <div>
          <p className="text-white font-medium text-sm leading-none">Mensajes</p>
          <p className="text-white/50 text-xs mt-0.5">Habla con tu terapeuta</p>
        </div>
      </div>

      <div className="flex-1 flex flex-col px-8 py-6 max-w-3xl mx-auto w-full gap-4" style={{ height: "calc(100vh - 68px)" }}>

        {/* Chat container */}
        <div className="flex-1 bg-white border border-gray-100 rounded-2xl overflow-hidden flex flex-col">

          {/* Therapist header */}
          <div className="bg-blue-50 border-b border-blue-100 px-5 py-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#0B3D91] flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
              {therapist.initials}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">{therapist.name}</p>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                <span className="text-xs text-green-600">En línea</span>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-3">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === "patient" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-sm px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  msg.sender === "patient"
                    ? "bg-[#0B3D91] text-white rounded-br-sm"
                    : "bg-gray-100 text-gray-800 rounded-bl-sm"
                }`}>
                  <p>{msg.text}</p>
                  <p className={`text-[10px] mt-1 ${msg.sender === "patient" ? "text-blue-200" : "text-gray-400"}`}>
                    {msg.timestamp}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="border-t border-gray-100 bg-gray-50 px-4 py-3">
            <div className="flex gap-2 items-center">
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Escribe un mensaje..."
                className="flex-1 px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300 bg-white"
              />
              <button
                onClick={handleSend}
                className="w-10 h-10 bg-[#0B3D91] hover:bg-[#0a3480] text-white rounded-xl flex items-center justify-center transition-colors flex-shrink-0"
              >
                <Send size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Acciones rápidas */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: <CalendarDays size={20} />, label: "Próxima sesión", color: "text-[#0B3D91] bg-blue-50 border-blue-100"   },
            { icon: <HelpCircle  size={20} />, label: "Hacer pregunta",  color: "text-[#1D9E75] bg-green-50 border-green-100" },
            { icon: <ClipboardList size={20}/>, label: "Ver tareas",      color: "text-[#534AB7] bg-purple-50 border-purple-100"},
          ].map((item) => (
            <button key={item.label} className={`flex flex-col items-center gap-1.5 p-3 bg-white border rounded-xl hover:opacity-80 transition-opacity ${item.color}`}>
              {item.icon}
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
