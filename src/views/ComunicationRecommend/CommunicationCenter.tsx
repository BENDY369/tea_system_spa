"use client"

import { useEffect, useState } from "react"
import { useSelector, useDispatch } from "react-redux"
import type { RootState } from "../../store"
import { initialMessagesData, initialRecommendationsData } from "../../utils/data/other"
import {
  addMessage, addRecommendation, implementRecommendation,
  markMessageAsRead, setMessages, setRecommendations,
} from "../../store/slices/communicationSlice"
import {
  MessageSquare, Sparkles, BookOpen, Send, CheckCircle2,
  Brain, FileText, Users, Phone, Download, Play, Archive,
} from "lucide-react"
import { fmtDate } from "../../utils/dates"

// ── Helpers ────────────────────────────────────────────────────────────────────


const MSG_TYPE_MAP: Record<string, { bg: string; text: string; border: string }> = {
  info:           { bg: "bg-blue-50",   text: "text-blue-800",  border: "border-blue-200"   },
  recommendation: { bg: "bg-green-50",  text: "text-green-800", border: "border-green-200"  },
  alert:          { bg: "bg-red-50",    text: "text-red-800",   border: "border-red-200"    },
  feedback:       { bg: "bg-amber-50",  text: "text-amber-800", border: "border-amber-200"  },
}

const PRIORITY_MAP: Record<string, { bg: string; text: string; border: string; label: string }> = {
  low:    { bg: "bg-green-50", text: "text-green-800", border: "border-green-200", label: "Baja"   },
  medium: { bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200", label: "Media"  },
  high:   { bg: "bg-red-50",   text: "text-red-800",   border: "border-red-200",   label: "Alta"   },
}


const INPUT_CLS = "w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300 bg-white"

const RESOURCES = [
  { icon: <Brain   size={18} />, title: "Guías educativas",      desc: "Materiales sobre TEA y estrategias de apoyo en el hogar.",   btn: "Descargar guías",    btnIcon: <Download size={12} />, bg: "bg-blue-50",   text: "text-[#0B3D91]",  btnCls: "bg-[#0B3D91] hover:bg-[#0a3480]"   },
  { icon: <Play    size={18} />, title: "Videos tutoriales",     desc: "Videos sobre técnicas terapéuticas y actividades en casa.", btn: "Ver videos",         btnIcon: <Play     size={12} />, bg: "bg-green-50",  text: "text-[#1D9E75]",  btnCls: "bg-[#1D9E75] hover:bg-[#187d5e]"  },
  { icon: <Users   size={18} />, title: "Grupos de apoyo",       desc: "Conecta con otras familias y comparte experiencias.",        btn: "Unirse a grupos",    btnIcon: <Users    size={12} />, bg: "bg-purple-50", text: "text-[#534AB7]",  btnCls: "bg-[#534AB7] hover:bg-[#443da0]"  },
  { icon: <FileText size={18}/>, title: "Plantillas",            desc: "Plantillas descargables para actividades en casa.",          btn: "Descargar",          btnIcon: <Download size={12} />, bg: "bg-amber-50",  text: "text-[#BA7517]",  btnCls: "bg-[#BA7517] hover:bg-[#9a611a]"  },
  { icon: <Phone   size={18} />, title: "Línea de apoyo",        desc: "Contacto directo para consultas y apoyo emocional.",         btn: "Contactar ahora",    btnIcon: <Phone    size={12} />, bg: "bg-red-50",    text: "text-[#D85A30]",  btnCls: "bg-[#D85A30] hover:bg-[#ba4c27]"  },
  { icon: <Archive size={18} />, title: "Recursos legales",      desc: "Información sobre derechos y recursos legales disponibles.", btn: "Ver recursos",       btnIcon: <BookOpen size={12} />, bg: "bg-indigo-50", text: "text-indigo-700", btnCls: "bg-indigo-600 hover:bg-indigo-700" },
]

// ── Componente ─────────────────────────────────────────────────────────────────

export default function CommunicationCenter() {
  const dispatch = useDispatch()
  const { messages, recommendations } = useSelector((state: RootState) => state.communication)

  const [activeTab, setActiveTab] = useState<"messages" | "recommendations" | "resources">("messages")
  const [newMessage, setNewMessage] = useState({
    patientId: "", to: "", subject: "", content: "", type: "info" as const,
  })

  useEffect(() => {
    const savedMsg  = localStorage.getItem("messages")
    const savedRecs = localStorage.getItem("recommendations")
    if (savedMsg)  dispatch(setMessages(JSON.parse(savedMsg)))
    else           { dispatch(setMessages(initialMessagesData));           localStorage.setItem("messages",       JSON.stringify(initialMessagesData))         }
    if (savedRecs) dispatch(setRecommendations(JSON.parse(savedRecs)))
    else           { dispatch(setRecommendations(initialRecommendationsData)); localStorage.setItem("recommendations", JSON.stringify(initialRecommendationsData)) }
  }, [dispatch])

  useEffect(() => {
    localStorage.setItem("messages",       JSON.stringify(messages))
    localStorage.setItem("recommendations",JSON.stringify(recommendations))
  }, [messages, recommendations])

  const handleSend = () => {
    if (!newMessage.subject || !newMessage.content || !newMessage.to) return
    dispatch(addMessage({
      id:        `msg-${Date.now()}`,
      patientId: newMessage.patientId || "patient-1",
      from:      "Dr. Sistema TEA",
      to:        newMessage.to,
      subject:   newMessage.subject,
      content:   newMessage.content,
      type:      newMessage.type,
      read:      false,
      createdAt: new Date().toISOString(),
    }))
    setNewMessage({ patientId:"", to:"", subject:"", content:"", type:"info" })
  }

  const generateAIRec = () => {
    const pool = [
      { type:"activity"  as const, title:"Incrementar actividades de comunicación", description:"Basado en el análisis de datos, se recomienda aumentar las sesiones de comunicación verbal.", priority:"medium" as const },
      { type:"therapy"   as const, title:"Terapia sensorial especializada",         description:"Los patrones de comportamiento sugieren que el paciente se beneficiaría de terapia sensorial.", priority:"high" as const   },
      { type:"lifestyle" as const, title:"Rutina de ejercicios en casa",             description:"Implementar una rutina de ejercicios motores finos en el hogar para complementar las sesiones.", priority:"low" as const  },
    ]
    const r = pool[Math.floor(Math.random() * pool.length)]
    dispatch(addRecommendation({ id:`rec-${Date.now()}`, patientId:"patient-1", ...r, aiGenerated:true, implemented:false, createdAt:new Date().toISOString() }))
  }

  const unreadCount   = messages.filter((m) => !m.read).length
  const pendingRecCount = recommendations.filter((r) => !r.implemented).length

  const TABS = [
    { id: "messages"       as const, label: `Mensajes`,              badge: unreadCount,    icon: <MessageSquare size={14} /> },
    { id: "recommendations"as const, label: `Recomendaciones IA`,    badge: pendingRecCount,icon: <Sparkles      size={14} /> },
    { id: "resources"      as const, label: "Recursos para familias",badge: 0,              icon: <BookOpen      size={14} /> },
  ]

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
          <MessageSquare size={16} className="text-white" />
        </div>
        <div>
          <p className="text-white font-medium text-sm leading-none">Centro de comunicación</p>
          <p className="text-white/50 text-xs mt-0.5">Mensajes, recomendaciones IA y recursos</p>
        </div>
      </div>

      <div className="px-8 py-7 max-w-7xl mx-auto space-y-5">

        {/* ── Tabs ── */}
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="flex border-b border-gray-100">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? "text-[#0B3D91] border-b-2 border-[#0B3D91] bg-blue-50/50"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                }`}
              >
                {tab.icon}
                {tab.label}
                {tab.badge > 0 && (
                  <span className="w-5 h-5 rounded-full bg-[#0B3D91] text-white text-[10px] font-semibold flex items-center justify-center">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="p-6">

            {/* ── Tab: Mensajes ── */}
            {activeTab === "messages" && (
              <div className="space-y-6">

                {/* Nuevo mensaje */}
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-5">
                  <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest mb-4">nuevo mensaje</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1.5">Para</label>
                      <input type="text" value={newMessage.to} onChange={(e) => setNewMessage({...newMessage, to: e.target.value})} placeholder="Destinatario" className={INPUT_CLS} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1.5">Tipo</label>
                      <select value={newMessage.type} onChange={(e) => setNewMessage({...newMessage, type: e.target.value as any})} className={INPUT_CLS}>
                        <option value="info">Información</option>
                        <option value="recommendation">Recomendación</option>
                        <option value="alert">Alerta</option>
                        <option value="feedback">Retroalimentación</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-4">
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">Asunto</label>
                    <input type="text" value={newMessage.subject} onChange={(e) => setNewMessage({...newMessage, subject: e.target.value})} placeholder="Asunto del mensaje" className={INPUT_CLS} />
                  </div>
                  <div className="mb-4">
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">Contenido</label>
                    <textarea value={newMessage.content} onChange={(e) => setNewMessage({...newMessage, content: e.target.value})} placeholder="Escriba su mensaje aquí..." rows={3} className={`${INPUT_CLS} resize-none`} />
                  </div>
                  <button onClick={handleSend} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#0a3480] rounded-lg transition-colors">
                    <Send size={14} /> Enviar mensaje
                  </button>
                </div>

                {/* Lista de mensajes */}
                <div className="space-y-3">
                  {messages.map((msg) => {
                    const t = MSG_TYPE_MAP[msg.type] ?? MSG_TYPE_MAP["info"]
                    return (
                      <div
                        key={msg.id}
                        className={`border rounded-xl p-4 ${!msg.read ? "bg-blue-50/50 border-blue-100" : "bg-white border-gray-100"}`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-semibold text-gray-800">{msg.subject}</p>
                            <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${t.bg} ${t.text} ${t.border}`}>
                              {msg.type}
                            </span>
                            {!msg.read && (
                              <span className="text-[11px] px-2 py-0.5 rounded-full border font-medium bg-blue-50 text-blue-800 border-blue-200">
                                Nuevo
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-gray-400 flex-shrink-0">{fmtDate(msg.createdAt)}</span>
                        </div>
                        <p className="text-xs text-gray-400 mb-2">
                          <span className="font-medium text-gray-600">De:</span> {msg.from} →{" "}
                          <span className="font-medium text-gray-600">Para:</span> {msg.to}
                        </p>
                        <p className="text-xs text-gray-600 leading-relaxed mb-3">{msg.content}</p>
                        {!msg.read && (
                          <button
                            onClick={() => dispatch(markMessageAsRead(msg.id))}
                            className="inline-flex items-center gap-1 text-xs text-[#0B3D91] hover:underline"
                          >
                            <CheckCircle2 size={11} /> Marcar como leído
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ── Tab: Recomendaciones IA ── */}
            {activeTab === "recommendations" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">recomendaciones generadas por ia</p>
                  <button onClick={generateAIRec} className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-[#1D9E75] hover:bg-[#187d5e] rounded-lg transition-colors">
                    <Sparkles size={14} /> Generar nueva
                  </button>
                </div>

                <div className="space-y-3">
                  {recommendations.map((rec) => {
                    const p = PRIORITY_MAP[rec.priority] ?? PRIORITY_MAP["medium"]
                    return (
                      <div key={rec.id} className="bg-white border border-gray-100 rounded-xl p-5">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-semibold text-gray-800">{rec.title}</p>
                            <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${p.bg} ${p.text} ${p.border}`}>
                              {p.label}
                            </span>
                            {rec.aiGenerated && (
                              <span className="text-[11px] px-2 py-0.5 rounded-full border font-medium bg-purple-50 text-purple-800 border-purple-200">
                                IA
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-gray-400 flex-shrink-0">{fmtDate(rec.createdAt)}</span>
                        </div>
                        <p className="text-xs text-gray-400 mb-1">Tipo: <span className="font-medium text-gray-600 capitalize">{rec.type}</span></p>
                        <p className="text-xs text-gray-600 leading-relaxed mb-4">{rec.description}</p>
                        <div className="flex gap-2">
                          {!rec.implemented ? (
                            <button
                              onClick={() => dispatch(implementRecommendation(rec.id))}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#0B3D91] hover:bg-[#0a3480] rounded-lg transition-colors"
                            >
                              <CheckCircle2 size={12} /> Implementar
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-green-50 text-green-800 border border-green-200 rounded-lg">
                              <CheckCircle2 size={12} /> Implementada
                            </span>
                          )}
                          <button className="px-3 py-1.5 text-xs font-medium text-gray-500 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
                            Ver detalles
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ── Tab: Recursos ── */}
            {activeTab === "resources" && (
              <div className="space-y-5">
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">recursos para familias</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {RESOURCES.map((r) => (
                    <div key={r.title} className="bg-white border border-gray-100 rounded-xl p-5 hover:border-gray-200 transition-colors">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${r.bg} ${r.text}`}>
                        {r.icon}
                      </div>
                      <h4 className="text-sm font-semibold text-gray-800 mb-1">{r.title}</h4>
                      <p className="text-xs text-gray-500 mb-4 leading-relaxed">{r.desc}</p>
                      <button className={`w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-white rounded-xl transition-colors ${r.btnCls}`}>
                        {r.btnIcon} {r.btn}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
