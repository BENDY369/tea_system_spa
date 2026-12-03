"use client"

import { useState, useEffect } from "react"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Radar, Legend, ScatterChart, Scatter, LineChart, Line,
} from "recharts"
import { Brain, CheckCircle2, Zap, BarChart2, Loader2, Settings } from "lucide-react"

// ── Tipos ──────────────────────────────────────────────────────────────────────

interface AutismScores {
  communication: number
  socialInteraction: number
  repetitiveBehaviors: number
  sensoryResponses: number
}

interface KNNResult {
  patientId: string
  predictedClass: string
  confidence: number
  nearestNeighbors: Array<{ id: string; distance: number; class: string }>
}

interface ConfusionMatrix {
  truePositive: number
  falsePositive: number
  trueNegative: number
  falseNegative: number
}

// ── Generador de datos (sin cambios) ──────────────────────────────────────────

const generateAutismPatientData = (numPatients: number) => {
  const patients: Array<{
    patientId: string; patientName: string; autismClassification: string;
    riskLevel: string; scores: AutismScores; age: number; gender: string;
    registrationDate: Date; lastEvaluation: Date; knnPrediction?: KNNResult
  }> = []

  const genders    = ["m", "f"] as const
  const firstNames = ["Liam","Noah","Oliver","Emma","Ava","Sophia","Mateo","Santiago","Valentina","Isabella"]
  const lastNames  = ["García","Rodríguez","González","Fernández","López","Martínez","Sánchez","Pérez","Gómez","Martín"]

  for (let i = 0; i < numPatients; i++) {
    const gender    = genders[Math.floor(Math.random() * genders.length)]
    const firstName = firstNames[gender === "m" ? Math.floor(Math.random() * 7) : Math.floor(Math.random() * 3) + 7]
    const lastName  = lastNames[Math.floor(Math.random() * lastNames.length)]
    const age       = Math.floor(Math.random() * 8) + 2

    const randClass = Math.random()
    const autismClassification =
      randClass < 0.4 ? "Desarrollo Típico" :
      randClass < 0.7 ? "TEA Nivel 1 (Apoyo Leve)" :
      randClass < 0.9 ? "TEA Nivel 2 (Apoyo Sustancial)" :
                        "TEA Nivel 3 (Apoyo Muy Sustancial)"

    const riskLevel =
      autismClassification === "Desarrollo Típico"          ? "Bajo" :
      autismClassification === "TEA Nivel 1 (Apoyo Leve)"  ? "Moderado" : "Alto"

    let scores: AutismScores = { communication: 0, socialInteraction: 0, repetitiveBehaviors: 0, sensoryResponses: 0 }
    if      (autismClassification === "Desarrollo Típico")              scores = { communication: +(8 + Math.random()*2).toFixed(1), socialInteraction: +(7.5+Math.random()*2).toFixed(1), repetitiveBehaviors: +(1+Math.random()*2).toFixed(1), sensoryResponses: +(2+Math.random()*2).toFixed(1) }
    else if (autismClassification === "TEA Nivel 1 (Apoyo Leve)")      scores = { communication: +(5.5+Math.random()*2).toFixed(1), socialInteraction: +(4.5+Math.random()*2).toFixed(1), repetitiveBehaviors: +(4+Math.random()*2).toFixed(1), sensoryResponses: +(5+Math.random()*2).toFixed(1) }
    else if (autismClassification === "TEA Nivel 2 (Apoyo Sustancial)") scores = { communication: +(3.5+Math.random()*2).toFixed(1), socialInteraction: +(3+Math.random()*2).toFixed(1),   repetitiveBehaviors: +(6+Math.random()*2).toFixed(1), sensoryResponses: +(6.5+Math.random()*2).toFixed(1) }
    else                                                                  scores = { communication: +(1.5+Math.random()*2).toFixed(1), socialInteraction: +(1.5+Math.random()*2).toFixed(1), repetitiveBehaviors: +(7.5+Math.random()*2).toFixed(1), sensoryResponses: +(8+Math.random()*2).toFixed(1) }

    const knnPrediction: KNNResult = {
      patientId: `P${(i+1).toString().padStart(3,"0")}`,
      predictedClass: autismClassification,
      confidence: +(0.75+Math.random()*0.24).toFixed(3),
      nearestNeighbors: Array.from({length:5},(_,j)=>({ id:`N${j+1}`, distance:+(Math.random()*2).toFixed(3), class:autismClassification })),
    }

    patients.push({ patientId:`P${(i+1).toString().padStart(3,"0")}`, patientName:`${firstName} ${lastName}`, autismClassification, riskLevel, scores, age, gender, registrationDate:new Date(2020+Math.floor(Math.random()*4)), lastEvaluation:new Date(2023,Math.floor(Math.random()*12),Math.floor(Math.random()*28+1)), knnPrediction })
  }
  return patients
}

// ── Componente ─────────────────────────────────────────────────────────────────

export const PredictionsView = () => {
  const [patientData]    = useState(() => generateAutismPatientData(500))
  const [loading,         setLoading]         = useState(true)
  const [kValue,          setKValue]          = useState(5)
  const [selectedModel,   setSelectedModel]   = useState("KNN")

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1500)
    return () => clearTimeout(t)
  }, [])

  const generateConfusionMatrix = (): ConfusionMatrix => {
    const total    = patientData.length
    const accuracy = 0.89
    return {
      truePositive:  Math.floor(total * 0.35 * accuracy),
      falsePositive: Math.floor(total * 0.35 * (1 - accuracy)),
      trueNegative:  Math.floor(total * 0.4  * accuracy),
      falseNegative: Math.floor(total * 0.4  * (1 - accuracy)),
    }
  }

  const confusionMatrix = generateConfusionMatrix()

  const processClassificationDistribution = () => {
    const counts = patientData.reduce((acc, p) => { acc[p.autismClassification] = (acc[p.autismClassification]||0)+1; return acc }, {} as Record<string,number>)
    return Object.entries(counts).map(([cl,cnt]) => ({ clasificacion: cl.replace("TEA ",""), cantidad: cnt, porcentaje: ((cnt/patientData.length)*100).toFixed(1) }))
  }

  const processAverageScoresByClassification = () => {
    const classScores = patientData.reduce((acc,p) => {
      if (!acc[p.autismClassification]) acc[p.autismClassification] = { communication:[], socialInteraction:[], repetitiveBehaviors:[], sensoryResponses:[] }
      acc[p.autismClassification].communication.push(p.scores.communication)
      acc[p.autismClassification].socialInteraction.push(p.scores.socialInteraction)
      acc[p.autismClassification].repetitiveBehaviors.push(p.scores.repetitiveBehaviors)
      acc[p.autismClassification].sensoryResponses.push(p.scores.sensoryResponses)
      return acc
    }, {} as Record<string,Record<string,number[]>>)
    return Object.entries(classScores).map(([cl,sc]) => ({
      clasificacion: cl.replace("TEA ","").replace("(Apoyo ","(").replace(")",")" ),
      comunicación:               (sc.communication.reduce((a,b)=>a+b,0)/sc.communication.length).toFixed(1),
      interacciónSocial:          (sc.socialInteraction.reduce((a,b)=>a+b,0)/sc.socialInteraction.length).toFixed(1),
      comportamientosRepetitivos: (sc.repetitiveBehaviors.reduce((a,b)=>a+b,0)/sc.repetitiveBehaviors.length).toFixed(1),
      respuestasSensoriales:      (sc.sensoryResponses.reduce((a,b)=>a+b,0)/sc.sensoryResponses.length).toFixed(1),
    }))
  }

  const knnScatterData = patientData.slice(0,50).map(p => ({ x: p.scores.communication, y: p.scores.socialInteraction, clasificacion: p.autismClassification, confidence: p.knnPrediction?.confidence||0 }))

  const modelMetrics = { accuracy: 0.892, precision: 0.876, recall: 0.903, f1Score: 0.889, kValue }

  const PIE_COLORS   = ["#1D9E75","#BA7517","#D85A30","#534AB7"]
  const classificationDistribution = processClassificationDistribution()
  const scoresByClassification     = processAverageScoresByClassification()

  const sens    = (confusionMatrix.truePositive  / (confusionMatrix.truePositive  + confusionMatrix.falseNegative) * 100).toFixed(1)
  const spec    = (confusionMatrix.trueNegative  / (confusionMatrix.trueNegative  + confusionMatrix.falsePositive) * 100).toFixed(1)
  const vpp     = (confusionMatrix.truePositive  / (confusionMatrix.truePositive  + confusionMatrix.falsePositive) * 100).toFixed(1)
  const vpn     = (confusionMatrix.trueNegative  / (confusionMatrix.trueNegative  + confusionMatrix.falseNegative) * 100).toFixed(1)

  const TOOLTIP_STYLE = { backgroundColor:"#F8FAFC", border:"1px solid #B5D4F4", borderRadius:"8px", fontSize:"12px" }

  // ── Loading ──────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={40} className="text-[#0B3D91] animate-spin mx-auto mb-4" />
          <p className="text-gray-700 text-sm font-medium">Ejecutando algoritmo KNN…</p>
          <p className="text-gray-400 text-xs mt-1">Clasificando patrones de autismo con K={kValue}</p>
        </div>
      </div>
    )
  }

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              <Brain size={16} className="text-white" />
            </div>
            <div>
              <p className="text-white font-medium text-sm leading-none">Sistema KNN — Clasificación de TEA</p>
              <p className="text-white/50 text-xs mt-0.5">
                Modelo: {selectedModel} · K={kValue} · Precisión: {(modelMetrics.accuracy*100).toFixed(1)}% · F1: {(modelMetrics.f1Score*100).toFixed(1)}%
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-white/60 bg-white/10 border border-white/10 rounded-full px-3 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
            Modelo activo
          </div>
        </div>
      </div>

      <div className="px-8 py-7 max-w-7xl mx-auto space-y-6">

        {/* ── Configuración del modelo ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Settings size={15} className="text-gray-400" />
            <h3 className="text-sm font-medium text-gray-800">Configuración del modelo</h3>
          </div>
          <div className="flex flex-wrap gap-5 items-end">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Algoritmo</label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 bg-white"
              >
                <option value="KNN">K-Nearest Neighbors</option>
                <option value="SVM">Support Vector Machine</option>
                <option value="Random Forest">Random Forest</option>
              </select>
            </div>
            <div className="flex-1 min-w-48">
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Valor K (vecinos) — actual: {kValue}</label>
              <input type="range" min="3" max="15" value={kValue} onChange={(e) => setKValue(parseInt(e.target.value))} className="w-full accent-[#0B3D91]" />
              <div className="flex justify-between text-[11px] text-gray-400 mt-0.5"><span>3</span><span>15</span></div>
            </div>
            <div className="text-xs text-gray-500 space-y-0.5">
              <p>Cross-validation: <span className="font-medium text-gray-700">5-fold</span></p>
              <p>Train/Test: <span className="font-medium text-gray-700">80/20</span></p>
            </div>
          </div>
        </div>

        {/* ── Métricas del modelo ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Accuracy",           value: `${(modelMetrics.accuracy*100).toFixed(1)}%`,  accent: "before:bg-[#1D9E75]", iconBg: "bg-green-50",  iconCl: "text-[#1D9E75]",  icon: <CheckCircle2 size={18} /> },
            { label: "Precision",          value: `${(modelMetrics.precision*100).toFixed(1)}%`, accent: "before:bg-[#0B3D91]", iconBg: "bg-blue-50",   iconCl: "text-[#0B3D91]",  icon: <Zap          size={18} /> },
            { label: "Recall",             value: `${(modelMetrics.recall*100).toFixed(1)}%`,    accent: "before:bg-[#534AB7]", iconBg: "bg-purple-50", iconCl: "text-[#534AB7]",  icon: <BarChart2    size={18} /> },
            { label: "F1-Score",           value: `${(modelMetrics.f1Score*100).toFixed(1)}%`,   accent: "before:bg-[#BA7517]", iconBg: "bg-amber-50",  iconCl: "text-[#BA7517]",  icon: <Brain        size={18} /> },
          ].map((c) => (
            <div key={c.label} className={`bg-white border border-gray-100 rounded-xl p-5 relative overflow-hidden before:absolute before:inset-y-0 before:left-0 before:w-1 before:rounded-l-xl ${c.accent}`}>
              <div className={`w-9 h-9 rounded-lg ${c.iconBg} ${c.iconCl} flex items-center justify-center mb-3`}>{c.icon}</div>
              <p className="text-2xl font-semibold text-gray-900 leading-none">{c.value}</p>
              <p className="text-xs text-gray-500 mt-1">{c.label}</p>
            </div>
          ))}
        </div>

        {/* ── Matriz de confusión ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <h3 className="text-sm font-medium text-gray-800 mb-5">Matriz de confusión</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

            {/* Matriz */}
            <div className="grid grid-cols-3 gap-2 text-center text-sm">
              <div />
              <div className="text-[11px] font-medium text-gray-500 bg-gray-50 rounded-lg p-2">Predicho: TEA</div>
              <div className="text-[11px] font-medium text-gray-500 bg-gray-50 rounded-lg p-2">Predicho: No TEA</div>

              <div className="text-[11px] font-medium text-gray-500 bg-gray-50 rounded-lg p-2 flex items-center justify-center">Real: TEA</div>
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 font-bold text-green-800">
                {confusionMatrix.truePositive}
                <div className="text-[10px] font-normal mt-0.5 text-green-600">Verdaderos Positivos</div>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 font-bold text-red-800">
                {confusionMatrix.falseNegative}
                <div className="text-[10px] font-normal mt-0.5 text-red-500">Falsos Negativos</div>
              </div>

              <div className="text-[11px] font-medium text-gray-500 bg-gray-50 rounded-lg p-2 flex items-center justify-center">Real: No TEA</div>
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 font-bold text-red-800">
                {confusionMatrix.falsePositive}
                <div className="text-[10px] font-normal mt-0.5 text-red-500">Falsos Positivos</div>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 font-bold text-green-800">
                {confusionMatrix.trueNegative}
                <div className="text-[10px] font-normal mt-0.5 text-green-600">Verdaderos Negativos</div>
              </div>
            </div>

            {/* Interpretación */}
            <div className="space-y-3">
              <p className="text-xs font-medium text-gray-600 mb-1">Interpretación de resultados:</p>
              {[
                { label: "Sensibilidad (Recall)",      value: `${sens}%` },
                { label: "Especificidad",              value: `${spec}%` },
                { label: "Valor Predictivo Positivo",  value: `${vpp}%`  },
                { label: "Valor Predictivo Negativo",  value: `${vpn}%`  },
              ].map((item) => (
                <div key={item.label} className="flex justify-between items-center py-2 border-b border-gray-50">
                  <span className="text-xs text-gray-500">{item.label}</span>
                  <span className="text-sm font-semibold text-gray-800">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── KNN Scatter ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <h3 className="text-sm font-medium text-gray-800 mb-1">Visualización KNN — espacio de características</h3>
          <p className="text-xs text-gray-400 mb-4">Distribución de pacientes (Comunicación vs Interacción Social)</p>
          <ResponsiveContainer width="100%" height={380}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F0E8" />
              <XAxis dataKey="x" name="Comunicación"       stroke="#9CA3AF" tick={{ fontSize:11 }} />
              <YAxis dataKey="y" name="Interacción Social" stroke="#9CA3AF" tick={{ fontSize:11 }} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v,n)=>[v,n]} />
              <Scatter name="Desarrollo Típico" data={knnScatterData.filter(d=>d.clasificacion==="Desarrollo Típico")}                fill="#1D9E75" />
              <Scatter name="TEA Nivel 1"       data={knnScatterData.filter(d=>d.clasificacion==="TEA Nivel 1 (Apoyo Leve)")}        fill="#BA7517" />
              <Scatter name="TEA Nivel 2"       data={knnScatterData.filter(d=>d.clasificacion==="TEA Nivel 2 (Apoyo Sustancial)")}  fill="#D85A30" />
              <Scatter name="TEA Nivel 3"       data={knnScatterData.filter(d=>d.clasificacion==="TEA Nivel 3 (Apoyo Muy Sustancial)")} fill="#534AB7" />
              <Legend />
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        {/* ── Pie + Line ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white border border-gray-100 rounded-xl p-5">
            <h3 className="text-sm font-medium text-gray-800 mb-1">Distribución de clasificaciones TEA</h3>
            <p className="text-xs text-gray-400 mb-4">Resultados de la clasificación automática por niveles de apoyo</p>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={classificationDistribution} cx="50%" cy="50%" outerRadius={90} dataKey="cantidad" labelLine={false} label={({clasificacion,porcentaje})=>`${clasificacion}: ${porcentaje}%`}>
                  {classificationDistribution.map((_,i)=><Cell key={i} fill={PIE_COLORS[i%PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v)=>[`${v} casos`,"Cantidad"]} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white border border-gray-100 rounded-xl p-5">
            <h3 className="text-sm font-medium text-gray-800 mb-1">Rendimiento del modelo KNN</h3>
            <p className="text-xs text-gray-400 mb-4">Evolución de la precisión con diferentes valores de K</p>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={[{k:3,precision:0.85,recall:0.88},{k:5,precision:0.89,recall:0.90},{k:7,precision:0.87,recall:0.89},{k:9,precision:0.84,recall:0.87},{k:11,precision:0.82,recall:0.85},{k:13,precision:0.80,recall:0.83},{k:15,precision:0.78,recall:0.81}]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F0E8" />
                <XAxis dataKey="k" stroke="#9CA3AF" tick={{fontSize:11}} />
                <YAxis domain={[0.7,1]} stroke="#9CA3AF" tick={{fontSize:11}} />
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v:number,n)=>[`${(v*100).toFixed(1)}%`,n]} />
                <Legend />
                <Line type="monotone" dataKey="precision" stroke="#0B3D91" strokeWidth={2} name="Precisión" dot={false} />
                <Line type="monotone" dataKey="recall"    stroke="#1D9E75" strokeWidth={2} name="Recall"    dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── Bar + Radar ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <h3 className="text-sm font-medium text-gray-800 mb-1">Perfiles de puntuación por clasificación TEA</h3>
          <p className="text-xs text-gray-400 mb-4">Características promedio identificadas por el algoritmo KNN</p>
          <ResponsiveContainer width="100%" height={360}>
            <BarChart data={scoresByClassification} margin={{top:10,right:20,left:0,bottom:5}}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F0E8" />
              <XAxis dataKey="clasificacion" stroke="#9CA3AF" tick={{fontSize:10}} />
              <YAxis domain={[0,10]} stroke="#9CA3AF" tick={{fontSize:11}} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v,n)=>[`${v}/10`,n]} />
              <Legend />
              <Bar dataKey="comunicación"               fill="#1D9E75" radius={[3,3,0,0]} />
              <Bar dataKey="interacciónSocial"          fill="#0B3D91" radius={[3,3,0,0]} />
              <Bar dataKey="comportamientosRepetitivos" fill="#BA7517" radius={[3,3,0,0]} />
              <Bar dataKey="respuestasSensoriales"      fill="#D85A30" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <h3 className="text-sm font-medium text-gray-800 mb-1">Perfiles multidimensionales por clasificación</h3>
          <p className="text-xs text-gray-400 mb-4">Análisis radar de las características distintivas de cada nivel del espectro</p>
          <ResponsiveContainer width="100%" height={380}>
            <RadarChart data={scoresByClassification}>
              <PolarGrid stroke="#E5E7EB" />
              <PolarAngleAxis  dataKey="clasificacion" tick={{fill:"#6B7280",fontSize:11}} />
              <PolarRadiusAxis domain={[0,10]} tickCount={6} tick={{fill:"#9CA3AF",fontSize:10}} />
              <Radar name="Comunicación"               dataKey="comunicación"               stroke="#1D9E75" fill="#1D9E75" fillOpacity={0.15} strokeWidth={2} />
              <Radar name="Interacción Social"          dataKey="interacciónSocial"          stroke="#0B3D91" fill="#0B3D91" fillOpacity={0.15} strokeWidth={2} />
              <Radar name="Comportamientos Repetitivos" dataKey="comportamientosRepetitivos" stroke="#BA7517" fill="#BA7517" fillOpacity={0.15} strokeWidth={2} />
              <Radar name="Respuestas Sensoriales"      dataKey="respuestasSensoriales"      stroke="#D85A30" fill="#D85A30" fillOpacity={0.15} strokeWidth={2} />
              <Legend />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v,n)=>[`${v}/10`,n]} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* ── Panel informativo ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <h3 className="text-sm font-medium text-gray-800 mb-4">Interpretación de resultados del modelo KNN</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-medium text-gray-600 mb-2">Clasificaciones TEA:</p>
              <ul className="space-y-1.5 text-xs text-gray-500">
                <li><span className="font-medium text-gray-700">Desarrollo Típico:</span> Sin indicadores significativos de TEA</li>
                <li><span className="font-medium text-gray-700">TEA Nivel 1:</span> Requiere apoyo leve, dificultades sociales menores</li>
                <li><span className="font-medium text-gray-700">TEA Nivel 2:</span> Requiere apoyo sustancial, limitaciones notables</li>
                <li><span className="font-medium text-gray-700">TEA Nivel 3:</span> Requiere apoyo muy sustancial, limitaciones severas</li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-600 mb-2">Algoritmo KNN:</p>
              <ul className="space-y-1.5 text-xs text-gray-500">
                <li><span className="font-medium text-gray-700">K={kValue}:</span> Número de vecinos más cercanos considerados</li>
                <li><span className="font-medium text-gray-700">Distancia:</span> Euclidiana en espacio multidimensional</li>
                <li><span className="font-medium text-gray-700">Validación:</span> Cross-validation 5-fold</li>
                <li><span className="font-medium text-gray-700">Características:</span> 4 dimensiones principales evaluadas</li>
              </ul>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
