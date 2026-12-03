"use client"

import { useEffect, useState } from "react"
import { useSelector, useDispatch } from "react-redux"
import type { RootState } from "../../store"
import {
  setClusterAnalyses,
  setModels,
  updateSystemPerformance,
  type AIModel,
} from "../../store/slices/iaSystemSlice"
import {
  Brain,
  CheckCircle2,
  Clock,
  Zap,
  FlaskConical,
  BarChart2,
  GitBranch,
  Network,
  Layers,
  Play,
  Loader2,
  TrendingUp,
} from "lucide-react"
import { fmtDate } from "../../utils/dates"

// ── Helpers ────────────────────────────────────────────────────────────────────


const STATUS_MAP: Record<string, { label: string; bg: string; text: string; border: string; dot: string }> = {
  ready:    { label: "Activo",      bg: "bg-green-50", text: "text-green-800", border: "border-green-200", dot: "bg-green-500"  },
  training: { label: "Entrenando",  bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200", dot: "bg-amber-400"  },
  error:    { label: "Error",       bg: "bg-red-50",   text: "text-red-800",   border: "border-red-200",   dot: "bg-red-500"    },
}

const TYPE_ICON: Record<string, React.ReactNode> = {
  "Aprendizaje Supervisado": <BarChart2 size={16} />,
  "Deep Learning":           <Network   size={16} />,
  "Ensemble Learning":       <Layers    size={16} />,
}

const TYPE_COLORS: Record<string, { bg: string; text: string }> = {
  "Aprendizaje Supervisado": { bg: "bg-blue-50",   text: "text-[#0B3D91]"  },
  "Deep Learning":           { bg: "bg-purple-50", text: "text-[#534AB7]"  },
  "Ensemble Learning":       { bg: "bg-teal-50",   text: "text-[#1D9E75]"  },
}

const CLUSTER_COLORS = [
  { bar: "#0B3D91", badge: "bg-blue-50 text-blue-800 border-blue-200"   },
  { bar: "#1D9E75", badge: "bg-green-50 text-green-800 border-green-200" },
  { bar: "#BA7517", badge: "bg-amber-50 text-amber-800 border-amber-200" },
  { bar: "#534AB7", badge: "bg-purple-50 text-purple-800 border-purple-200" },
]

// Modelos y clusters por defecto
const AUTISM_MODELS: AIModel[] = [
  { id: "knn-autism",   name: "KNN Clasificador TEA",     description: "K-Nearest Neighbors para clasificación de niveles TEA",                       type: "Aprendizaje Supervisado", status: "ready",    accuracy: 89.2, lastTrained: new Date().toISOString(), parameters: { k: 5, distance: "euclidean" }                    },
  { id: "svm-autism",   name: "SVM Detector TEA",         description: "Support Vector Machine para detección binaria de TEA",                         type: "Aprendizaje Supervisado", status: "ready",    accuracy: 91.7, lastTrained: new Date().toISOString(), parameters: { kernel: "rbf", C: 1.0, gamma: "scale" }          },
  { id: "rf-autism",    name: "Random Forest TEA",        description: "Ensemble de árboles para predicción multiclase de niveles TEA",                 type: "Ensemble Learning",       status: "training", accuracy: 87.5, lastTrained: new Date().toISOString(), parameters: { n_estimators: 100, max_depth: 10 }               },
  { id: "nn-autism",    name: "Red Neuronal TEA",         description: "Red neuronal profunda para análisis de patrones complejos en TEA",              type: "Deep Learning",           status: "ready",    accuracy: 93.1, lastTrained: new Date().toISOString(), parameters: { layers: [64, 32, 16], activation: "relu" }       },
  { id: "logreg-autism",name: "Regresión Logística TEA",  description: "Modelo de regresión logística para clasificación binaria de TEA",               type: "Aprendizaje Supervisado", status: "ready",    accuracy: 85.4, lastTrained: new Date().toISOString(), parameters: { penalty: "l2", C: 1.0, solver: "lbfgs" }         },
  { id: "nb-autism",    name: "Naive Bayes TEA",          description: "Clasificador probabilístico basado en el teorema de Bayes para TEA",            type: "Aprendizaje Supervisado", status: "ready",    accuracy: 82.3, lastTrained: new Date().toISOString(), parameters: { var_smoothing: 1e-9 }                            },
  { id: "xgb-autism",   name: "XGBoost TEA",              description: "Modelo de boosting para clasificación precisa de TEA",                          type: "Ensemble Learning",       status: "ready",    accuracy: 92.5, lastTrained: new Date().toISOString(), parameters: { n_estimators: 150, max_depth: 6, learning_rate: 0.1 } },
  { id: "cnn-autism",   name: "CNN para TEA",             description: "Red neuronal convolucional para análisis de imágenes relacionadas con TEA",     type: "Deep Learning",           status: "training", accuracy: 90.8, lastTrained: new Date().toISOString(), parameters: { layers: [32, 64, 128], activation: "relu", kernel_size: 3 } },
  { id: "lstm-autism",  name: "LSTM TEA",                 description: "Red recurrente LSTM para secuencias temporales en detección de TEA",            type: "Deep Learning",           status: "ready",    accuracy: 89.9, lastTrained: new Date().toISOString(), parameters: { layers: [50, 50], activation: "tanh", dropout: 0.2 }  },
]

const AUTISM_CLUSTERS = [
  {
    id: "cluster-tea-2024",
    name: "Análisis de Subtipos TEA",
    createdAt: new Date().toISOString(),
    clusters: [
      { id: "c1", name: "TEA con Fortalezas Cognitivas",   characteristics: ["CI normal/alto", "Hiperlexia", "Intereses específicos intensos", "Dificultades sociales leves"],           patientCount: 45, avgProgress: 78 },
      { id: "c2", name: "TEA con Desafíos Sensoriales",    characteristics: ["Hipersensibilidad sensorial", "Comportamientos autorregulatorios", "Comunicación limitada", "Rutinas rígidas"], patientCount: 67, avgProgress: 52 },
      { id: "c3", name: "TEA con Comorbilidades",          characteristics: ["TDAH comórbido", "Ansiedad elevada", "Desregulación emocional", "Necesidades de apoyo múltiples"],        patientCount: 38, avgProgress: 41 },
      { id: "c4", name: "TEA de Alto Funcionamiento",      characteristics: ["Comunicación verbal fluida", "Adaptación social emergente", "Autoconciencia desarrollada", "Motivación intrínseca"], patientCount: 52, avgProgress: 85 },
    ],
  },
]

const DOMAINS = [
  { domain: "Comunicación Social",         accuracy: 0.923, cases: 1247 },
  { domain: "Comportamientos Repetitivos", accuracy: 0.887, cases: 1156 },
  { domain: "Procesamiento Sensorial",     accuracy: 0.901, cases: 1089 },
  { domain: "Flexibilidad Cognitiva",      accuracy: 0.876, cases:  967 },
  { domain: "Regulación Emocional",        accuracy: 0.854, cases:  892 },
]

const ALGO_COMPARE = [
  { algorithm: "Red Neuronal Profunda",    accuracy: 0.931, speed: "Lenta",      complexity: "Alta"  },
  { algorithm: "Support Vector Machine",   accuracy: 0.917, speed: "Rápida",     complexity: "Media" },
  { algorithm: "K-Nearest Neighbors",      accuracy: 0.892, speed: "Media",      complexity: "Baja"  },
  { algorithm: "Random Forest",            accuracy: 0.875, speed: "Rápida",     complexity: "Media" },
  { algorithm: "Regresión Logística",      accuracy: 0.834, speed: "Muy Rápida", complexity: "Baja"  },
]

// ── Componente ─────────────────────────────────────────────────────────────────

export default function AIAnalytics() {
  const dispatch = useDispatch()
  const { models, clusterAnalyses, systemPerformance } = useSelector((state: RootState) => state.aiSystem)

  const [isRunningAnalysis, setIsRunningAnalysis] = useState(false)
  const [selectedAlgorithm, setSelectedAlgorithm] = useState("KNN")
  const [kValue,            setKValue]            = useState(5)
  const [svmKernel,         setSvmKernel]         = useState("rbf")

  useEffect(() => {
    const savedModels   = localStorage.getItem("aiModels")
    const savedClusters = localStorage.getItem("clusterAnalyses")

    dispatch(setModels(savedModels ? JSON.parse(savedModels) : AUTISM_MODELS))
    if (!savedModels) localStorage.setItem("aiModels", JSON.stringify(AUTISM_MODELS))

    dispatch(setClusterAnalyses(savedClusters ? JSON.parse(savedClusters) : AUTISM_CLUSTERS))
    if (!savedClusters) localStorage.setItem("clusterAnalyses", JSON.stringify(AUTISM_CLUSTERS))

    dispatch(updateSystemPerformance({ accuracy: 91.3, responseTime: 187, uptime: 99.9, lastUpdate: new Date().toISOString() }))
  }, [dispatch])

  const runAdvancedAnalysis = () => {
    setIsRunningAnalysis(true)
    setTimeout(() => {
      const newAnalysis = {
        id:        `analysis-${Date.now()}`,
        name:      `${selectedAlgorithm === "KNN" ? "K-Nearest Neighbors" : selectedAlgorithm === "SVM" ? "Support Vector Machine" : "Clustering Avanzado"} - Detección TEA`,
        algorithm: selectedAlgorithm,
        parameters: selectedAlgorithm === "KNN" ? { k: kValue } : { kernel: svmKernel },
        clusters: [
          { id: "c1", name: "Comunicación Verbal Emergente",   characteristics: ["Desarrollo del lenguaje en progreso", "Ecolalia funcional", "Gestos comunicativos", "Edad 3-5 años"],                     patientCount: Math.floor(Math.random() * 20) + 15, avgProgress: Math.floor(Math.random() * 25) + 65, confidence: 0.87 },
          { id: "c2", name: "Perfil Sensorial Complejo",       characteristics: ["Hiposensibilidad táctil", "Hipersensibilidad auditiva", "Búsqueda de estímulos vestibulares", "Edad 4-7 años"],           patientCount: Math.floor(Math.random() * 18) + 12, avgProgress: Math.floor(Math.random() * 20) + 45, confidence: 0.92 },
          { id: "c3", name: "Habilidades Sociales Adaptativas",characteristics: ["Imitación social emergente", "Juego paralelo desarrollado", "Reconocimiento emocional básico", "Edad 5-8 años"],          patientCount: Math.floor(Math.random() * 15) +  8, avgProgress: Math.floor(Math.random() * 30) + 55, confidence: 0.79 },
          { id: "c4", name: "Autorregulación y Flexibilidad",  characteristics: ["Estrategias de calma autodirigidas", "Transiciones con apoyo mínimo", "Tolerancia a cambios menores", "Edad 6-9 años"], patientCount: Math.floor(Math.random() * 12) +  6, avgProgress: Math.floor(Math.random() * 25) + 70, confidence: 0.84 },
        ],
        metrics: { silhouetteScore: 0.73, inertia: 1247.8, accuracy: selectedAlgorithm === "SVM" ? 0.917 : 0.892, precision: 0.885, recall: 0.903, f1Score: 0.894 },
        createdAt: new Date().toISOString(),
      }
      const updated = [...clusterAnalyses, newAnalysis]
      dispatch(setClusterAnalyses(updated))
      localStorage.setItem("clusterAnalyses", JSON.stringify(updated))
      setIsRunningAnalysis(false)
    }, 4000)
  }

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
            <Brain size={16} className="text-white" />
          </div>
          <div>
            <p className="text-white font-medium text-sm leading-none">Sistema de IA para detección de TEA</p>
            <p className="text-white/50 text-xs mt-0.5">Análisis con algoritmos de aprendizaje automático</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-white/60 bg-white/10 border border-white/10 rounded-full px-3 py-1">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
          Sistema operativo
        </div>
      </div>

      <div className="px-8 py-7 max-w-7xl mx-auto space-y-6">

        {/* ── Métricas del sistema ── */}
        <div>
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest mb-4">rendimiento del sistema</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Precisión global",    value: `${systemPerformance.accuracy}%`,      sub: "+2.1% vs mes anterior", icon: <CheckCircle2 size={18} />, accent: "before:bg-[#0B3D91]", iconBg: "bg-blue-50",   iconCl: "text-[#0B3D91]",  subCl: "text-green-600"  },
              { label: "Tiempo de inferencia",value: `${systemPerformance.responseTime}ms`, sub: "-58ms optimización",    icon: <Clock        size={18} />, accent: "before:bg-[#1D9E75]", iconBg: "bg-green-50",  iconCl: "text-[#1D9E75]",  subCl: "text-green-600"  },
              { label: "Disponibilidad",      value: `${systemPerformance.uptime}%`,        sub: "SLA cumplido",          icon: <Zap          size={18} />, accent: "before:bg-[#534AB7]", iconBg: "bg-purple-50", iconCl: "text-[#534AB7]",  subCl: "text-blue-600"   },
              { label: "Casos procesados",    value: "2,847",                               sub: "+156 esta semana",      icon: <FlaskConical size={18} />, accent: "before:bg-[#BA7517]", iconBg: "bg-amber-50",  iconCl: "text-[#BA7517]",  subCl: "text-green-600"  },
            ].map((c) => (
              <div key={c.label} className={`bg-white border border-gray-100 rounded-xl p-5 relative overflow-hidden before:absolute before:inset-y-0 before:left-0 before:w-1 before:rounded-l-xl ${c.accent}`}>
                <div className={`w-9 h-9 rounded-lg ${c.iconBg} ${c.iconCl} flex items-center justify-center mb-3`}>{c.icon}</div>
                <p className="text-2xl font-semibold text-gray-900 leading-none">{c.value}</p>
                <p className="text-xs text-gray-500 mt-1">{c.label}</p>
                <p className={`text-[11px] mt-0.5 ${c.subCl}`}>{c.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Configuración de algoritmo ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-5">
            <GitBranch size={15} className="text-gray-400" />
            <h2 className="text-sm font-medium text-gray-800">Configuración del análisis</h2>
          </div>
          <div className="flex flex-wrap gap-4 items-end">

            {/* Algoritmo */}
            <div className="flex-1 min-w-40">
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Algoritmo principal</label>
              <select
                value={selectedAlgorithm}
                onChange={(e) => setSelectedAlgorithm(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 bg-white"
              >
                <option value="KNN">K-Nearest Neighbors</option>
                <option value="SVM">Support Vector Machine</option>
                <option value="RandomForest">Random Forest</option>
                <option value="NeuralNetwork">Red Neuronal</option>
              </select>
            </div>

            {/* Parámetro KNN */}
            {selectedAlgorithm === "KNN" && (
              <div className="flex-1 min-w-40">
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Valor K (vecinos) — actual: {kValue}</label>
                <input
                  type="range" min="3" max="15" value={kValue}
                  onChange={(e) => setKValue(parseInt(e.target.value))}
                  className="w-full accent-[#0B3D91]"
                />
                <div className="flex justify-between text-[11px] text-gray-400 mt-0.5">
                  <span>3</span><span>15</span>
                </div>
              </div>
            )}

            {/* Parámetro SVM */}
            {selectedAlgorithm === "SVM" && (
              <div className="flex-1 min-w-40">
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Kernel SVM</label>
                <select
                  value={svmKernel}
                  onChange={(e) => setSvmKernel(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 bg-white"
                >
                  <option value="rbf">RBF (Radial Basis Function)</option>
                  <option value="linear">Linear</option>
                  <option value="poly">Polynomial</option>
                  <option value="sigmoid">Sigmoid</option>
                </select>
              </div>
            )}

            {/* Botón */}
            <button
              onClick={runAdvancedAnalysis}
              disabled={isRunningAnalysis}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#0a3480] rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isRunningAnalysis
                ? <><Loader2 size={14} className="animate-spin" /> Ejecutando...</>
                : <><Play size={14} /> Ejecutar análisis</>
              }
            </button>
          </div>
        </div>

        {/* ── Modelos especializados ── */}
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-medium text-gray-800">Modelos especializados en TEA</h2>
            <p className="text-xs text-gray-400 mt-0.5">Algoritmos entrenados para detección y clasificación del espectro autista</p>
          </div>
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {models.map((model: AIModel) => {
              const st = STATUS_MAP[model.status] ?? STATUS_MAP["error"]
              const tc = TYPE_COLORS[model.type]  ?? { bg: "bg-gray-50", text: "text-gray-600" }
              const ti = TYPE_ICON[model.type]    ?? <BarChart2 size={16} />
              return (
                <div key={model.id} className="border border-gray-100 rounded-xl p-4 hover:border-gray-200 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-lg ${tc.bg} ${tc.text} flex items-center justify-center flex-shrink-0`}>
                        {ti}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800 leading-tight">{model.name}</p>
                        <p className="text-[11px] text-gray-400">{model.type}</p>
                      </div>
                    </div>
                    <span className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border font-medium flex-shrink-0 ${st.bg} ${st.text} ${st.border}`}>
                      <span className={`w-1 h-1 rounded-full ${st.dot}`} />
                      {st.label}
                    </span>
                  </div>

                  <p className="text-xs text-gray-500 mb-3 leading-relaxed">{model.description}</p>

                  {model.status === "ready" && (
                    <div className="mb-2">
                      <div className="flex justify-between mb-1">
                        <span className="text-[11px] text-gray-400">Precisión</span>
                        <span className="text-[11px] font-medium text-gray-700">{model.accuracy}%</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-[#0B3D91]" style={{ width: `${model.accuracy}%` }} />
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between text-[11px] text-gray-400">
                    <span>Actualizado: {fmtDate(model.lastTrained)}</span>
                    {model.parameters && (
                      <span className="truncate ml-2 max-w-[120px] text-right" title={JSON.stringify(model.parameters)}>
                        {JSON.stringify(model.parameters).slice(0, 24)}…
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* ── Análisis de clusters ── */}
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-medium text-gray-800">Análisis de subgrupos TEA</h2>
            <p className="text-xs text-gray-400 mt-0.5">Identificación automática de perfiles dentro del espectro</p>
          </div>
          <div className="p-5 space-y-6">

            {isRunningAnalysis && (
              <div className="flex flex-col items-center py-10 text-center">
                <Loader2 size={32} className="text-[#0B3D91] animate-spin mb-3" />
                <p className="text-sm font-medium text-gray-700">Ejecutando análisis {selectedAlgorithm}…</p>
                <p className="text-xs text-gray-400 mt-1">
                  {selectedAlgorithm === "KNN" ? `Calculando distancias con K=${kValue}` : selectedAlgorithm === "SVM" ? `Optimizando hiperplano con kernel ${svmKernel}` : "Procesando características multidimensionales"}
                </p>
              </div>
            )}

            {clusterAnalyses.map((analysis) => (
              <div key={analysis.id} className="border border-gray-100 rounded-xl p-5">
                {/* Encabezado del análisis */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <h3 className="text-sm font-medium text-gray-800">{analysis.name}</h3>
                  {analysis.algorithm && (
                    <span className="text-[11px] px-2 py-0.5 bg-blue-50 text-blue-800 border border-blue-100 rounded-full font-medium">
                      {analysis.algorithm}
                    </span>
                  )}
                  {analysis.metrics && (
                    <span className="text-[11px] text-green-600 font-medium">
                      · Precisión: {((analysis.metrics.accuracy ?? 0) * 100).toFixed(1)}%
                    </span>
                  )}
                  <span className="text-[11px] text-gray-400 ml-auto">{fmtDate(analysis.createdAt)}</span>
                </div>

                {/* Métricas del análisis */}
                {analysis.metrics && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
                    {[
                      { label: "Silhouette Score", value: analysis.metrics.silhouetteScore?.toFixed(2) },
                      { label: "Precisión",         value: `${((analysis.metrics.precision ?? 0) * 100).toFixed(1)}%` },
                      { label: "Recall",            value: `${((analysis.metrics.recall ?? 0) * 100).toFixed(1)}%` },
                      { label: "F1-Score",          value: `${((analysis.metrics.f1Score ?? 0) * 100).toFixed(1)}%` },
                    ].map((m) => (
                      <div key={m.label} className="text-center">
                        <p className="text-[11px] text-gray-400">{m.label}</p>
                        <p className="text-sm font-semibold text-gray-800 mt-0.5">{m.value}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Clusters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {analysis.clusters.map((cluster, i) => {
                    const cc = CLUSTER_COLORS[i % CLUSTER_COLORS.length]
                    return (
                      <div key={cluster.id} className="bg-gray-50 border border-gray-100 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <p className="text-xs font-semibold text-gray-800 leading-snug">{cluster.name}</p>
                          {cluster.confidence && (
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full border font-medium flex-shrink-0 ml-1 ${cc.badge}`}>
                              {(cluster.confidence * 100).toFixed(0)}%
                            </span>
                          )}
                        </div>

                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-gray-400">Casos</span>
                          <span className="font-medium text-gray-700">{cluster.patientCount}</span>
                        </div>
                        <div className="flex justify-between text-[11px] mb-2">
                          <span className="text-gray-400">Progreso</span>
                          <span className="font-medium text-gray-700">{cluster.avgProgress}%</span>
                        </div>
                        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden mb-3">
                          <div className="h-full rounded-full transition-all" style={{ width: `${cluster.avgProgress}%`, backgroundColor: cc.bar }} />
                        </div>

                        <ul className="space-y-1">
                          {cluster.characteristics.slice(0, 3).map((c: string, j: number) => (
                            <li key={j} className="flex items-start gap-1.5 text-[11px] text-gray-600">
                              <span className="w-1 h-1 rounded-full bg-gray-400 mt-1.5 flex-shrink-0" />
                              {c}
                            </li>
                          ))}
                          {cluster.characteristics.length > 3 && (
                            <li className="text-[11px] text-blue-600 font-medium">+{cluster.characteristics.length - 3} más</li>
                          )}
                        </ul>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Rendimiento por dominio + comparación ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* Por dominio */}
          <div className="bg-white border border-gray-100 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-5">
              <BarChart2 size={15} className="text-gray-400" />
              <h3 className="text-sm font-medium text-gray-800">Precisión por dominio TEA</h3>
            </div>
            <div className="space-y-3">
              {DOMAINS.map((item) => (
                <div key={item.domain}>
                  <div className="flex justify-between text-xs mb-1">
                    <div>
                      <span className="font-medium text-gray-700">{item.domain}</span>
                      <span className="text-gray-400 ml-1">· {item.cases.toLocaleString()} casos</span>
                    </div>
                    <span className="font-medium text-gray-700">{(item.accuracy * 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#0B3D91] rounded-full" style={{ width: `${item.accuracy * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Comparación de algoritmos */}
          <div className="bg-white border border-gray-100 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-5">
              <TrendingUp size={15} className="text-gray-400" />
              <h3 className="text-sm font-medium text-gray-800">Comparación de algoritmos</h3>
            </div>
            <div className="space-y-3">
              {ALGO_COMPARE.map((item, i) => (
                <div key={item.algorithm} className="border border-gray-100 rounded-lg p-3">
                  <div className="flex justify-between items-center mb-1.5">
                    <p className="text-xs font-medium text-gray-700">{item.algorithm}</p>
                    <span className="text-sm font-semibold text-[#0B3D91]">{(item.accuracy * 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-1.5">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${item.accuracy * 100}%`, backgroundColor: i === 0 ? "#534AB7" : "#0B3D91" }}
                    />
                  </div>
                  <div className="flex gap-3 text-[11px] text-gray-400">
                    <span>Velocidad: <span className="font-medium text-gray-600">{item.speed}</span></span>
                    <span>Complejidad: <span className="font-medium text-gray-600">{item.complexity}</span></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
