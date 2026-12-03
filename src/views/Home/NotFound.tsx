"use client"

import { Brain, ArrowLeft, Home } from "lucide-react"

export const NotFound = () => (
  <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">

    {/* Logo */}
    <div className="flex items-center gap-2.5 mb-12">
      <div className="w-9 h-9 rounded-xl bg-[#0B3D91] flex items-center justify-center">
        <Brain size={18} className="text-white" />
      </div>
      <span className="text-base font-semibold text-gray-800">AutismoCare Bolivia</span>
    </div>

    {/* Número 404 */}
    <div className="relative mb-6 select-none">
      <span className="text-[10rem] font-bold text-gray-100 leading-none">404</span>
      <span className="absolute inset-0 flex items-center justify-center text-[10rem] font-bold text-[#0B3D91]/15 leading-none">
        404
      </span>
    </div>

    {/* Puntos animados */}
    <div className="flex gap-1.5 mb-8">
      {[0, 0.1, 0.2].map((delay, i) => (
        <div
          key={i}
          className="w-2 h-2 rounded-full bg-[#0B3D91] animate-bounce"
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
    </div>

    {/* Texto */}
    <h1 className="text-2xl font-bold text-gray-900 mb-3">Página no encontrada</h1>
    <p className="text-sm text-gray-500 text-center max-w-sm mb-10 leading-relaxed">
      Lo sentimos, la página que estás buscando no existe o ha sido movida.
    </p>

    {/* Botones */}
    <div className="flex flex-col sm:flex-row gap-3">
      <button
        onClick={() => window.history.back()}
        className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-100 rounded-xl transition-colors"
      >
        <ArrowLeft size={15} /> Volver atrás
      </button>
      <button
        onClick={() => (window.location.href = "/")}
        className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#0a3480] rounded-xl transition-colors"
      >
        <Home size={15} /> Ir al inicio
      </button>
    </div>
  </div>
)
