"use client"

import { useState } from "react"
import { Brain, MapPin, Phone, Info, Camera, Home } from "lucide-react"
import { InitView }       from "./InitView"
import { AboutView }      from "./AboutView"
import { FindUsView }     from "./FindUsView"
import { ContactView }    from "./ContactView"
import { DiagnosticView } from "./DiagnosticView"

type TabId = "inicio" | "quienes-somos" | "encuentranos" | "contactanos" | "diagnostico"

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: "inicio",         label: "Inicio",            icon: <Home    size={15} /> },
  { id: "quienes-somos",  label: "Quiénes Somos",     icon: <Info    size={15} /> },
  { id: "encuentranos",   label: "Encuéntranos",      icon: <MapPin  size={15} /> },
  { id: "contactanos",    label: "Contáctanos",       icon: <Phone   size={15} /> },
  { id: "diagnostico",    label: "Diagnóstico Previo",icon: <Camera  size={15} /> },
]

export const HomeView = () => {
  const [activeTab, setActiveTab] = useState<TabId>("inicio")

  return (
    <div className="min-h-screen bg-white">

      {/* Top bar */}
      <div className="bg-[#0B3D91] px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
            <Brain size={16} className="text-white" />
          </div>
          <span className="text-white font-semibold text-sm">AutismoMenteActiva Bolivia</span>
        </div>
        <a
          href="/home/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B3D91] bg-white hover:bg-blue-50 rounded-lg px-4 py-2 transition-colors"
        >
          Iniciar Sesión
        </a>
      </div>

      {/* Tab navigation */}
      <div className="border-b border-gray-100 bg-white sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-8">
          <div className="flex overflow-x-auto gap-1 py-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? "bg-[#0B3D91] text-white"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-8 py-10">
        {activeTab === "inicio"        && <InitView />}
        {activeTab === "quienes-somos" && <AboutView />}
        {activeTab === "encuentranos"  && <FindUsView />}
        {activeTab === "contactanos"   && <ContactView />}
        {activeTab === "diagnostico"   && <DiagnosticView />}
      </div>
    </div>
  )
}
