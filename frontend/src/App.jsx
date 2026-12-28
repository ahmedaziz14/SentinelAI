
// ============================================================
// SENTINELAI - MAIN DASHBOARD
// ============================================================

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import ModelPerformance from "./components/ModelPerformance";
import Settings from "./components/Settings";

import MachineScene from "./components/MachineScene";
import MachineMonitor from "./components/MachineMonitor";
import PredictionPage from "./components/PredictionPage";
import PredictionHistory from "./components/PredictionHistory";

import {
  Activity,
  Bell,
  BrainCircuit,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Factory,
  Gauge,
  History,
  LayoutDashboard,
  Settings2,
  ShieldCheck,
  Sparkles,
  Target,
  Waves,
  Zap
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";


// ============================================================
// 1. NAVIGATION CONFIGURATION
// ============================================================

const navigation = [
  {
    section: "WORKSPACE",
    items: [
      {
        id: "overview",
        label: "Overview",
        icon: LayoutDashboard
      },
      {
        id: "monitor",
        label: "Machine Monitor",
        icon: Activity
      },
      {
        id: "prediction",
        label: "Predictive Analysis",
        icon: BrainCircuit
      },
      {
        id: "history",
        label: "Prediction History",
        icon: History
      }
    ]
  },
  {
    section: "INTELLIGENCE",
    items: [
      {
        id: "performance",
        label: "Model Performance",
        icon: Gauge
      },
      {
        id: "settings",
        label: "Settings",
        icon: Settings2
      }
    ]
  }
];


// ============================================================
// 2. VERIFIED MODEL RESULTS
// ============================================================

const modelMetrics = [
  {
    label: "F2 SCORE",
    value: "0.7555",
    description: "Primary evaluation metric",
    icon: Target,
    color: "text-cyan-400",
    background: "bg-cyan-400/10"
  },
  {
    label: "RECALL",
    value: "79.71%",
    description: "55 of 69 failures detected",
    icon: Activity,
    color: "text-emerald-400",
    background: "bg-emerald-400/10"
  },
  {
    label: "PRECISION",
    value: "62.50%",
    description: "33 false positive alerts",
    icon: ShieldCheck,
    color: "text-violet-400",
    background: "bg-violet-400/10"
  },
  {
    label: "AVERAGE PRECISION",
    value: "0.8101",
    description: "PR curve performance",
    icon: Waves,
    color: "text-amber-400",
    background: "bg-amber-400/10"
  }
];


// ============================================================
// 3. MODEL PERFORMANCE DATA
// ============================================================

const performanceData = [
  { name: "Precision", value: 62.5 },
  { name: "Recall", value: 79.71 },
  { name: "F1 Score", value: 70.06 },
  { name: "F2 Score", value: 75.55 },
  { name: "AP", value: 81.01 }
];


// ============================================================
// 4. FEATURE IMPORTANCE DATA
// ============================================================

const featureImportance = [
  { name: "Torque", value: 29.37 },
  { name: "Rotational speed", value: 28.96 },
  { name: "Tool wear", value: 20.12 },
  { name: "Air temperature", value: 10.95 },
  { name: "Process temperature", value: 8.50 },
  { name: "Type", value: 2.09 }
];


// ============================================================
// 5. SIDEBAR NAVIGATION
// ============================================================

function Sidebar({
  activePage,
  setActivePage,
  collapsed,
  setCollapsed
}) {
  return (
    <aside
      className={`
        relative z-30 flex min-h-screen flex-col
        border-r border-white/[0.07]
        bg-[#0B1220]/95 backdrop-blur-xl
        transition-all duration-300
        ${collapsed ? "w-[82px]" : "w-[260px]"}
      `}
    >

      {/* BRAND */}

      <div className="flex h-[82px] items-center gap-3 border-b border-white/[0.07] px-5">

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-400 shadow-[0_0_25px_rgba(34,211,238,0.12)]">
          <Activity size={23} />
        </div>

        {!collapsed && (
          <div className="min-w-0">

            <h1 className="text-[18px] font-bold tracking-[0.12em] text-white">
              SENTINEL<span className="text-cyan-400">AI</span>
            </h1>

            <p className="mt-0.5 text-[9px] font-semibold tracking-[0.22em] text-slate-500">
              INTELLIGENT MONITORING
            </p>

          </div>
        )}

      </div>


      {/* NAVIGATION */}

      <nav className="flex-1 space-y-8 overflow-y-auto px-3 py-7">

        {navigation.map((group) => (
          <div key={group.section}>

            {!collapsed && (
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.2em] text-slate-600">
                {group.section}
              </p>
            )}

            <div className="space-y-1">

              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => setActivePage(item.id)}
                    title={collapsed ? item.label : undefined}
                    className={`
                      group relative flex w-full items-center gap-3
                      rounded-xl px-3 py-3 text-sm
                      transition-all duration-200
                      ${
                        active
                          ? "bg-cyan-400/10 text-cyan-300 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.13)]"
                          : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                      }
                    `}
                  >

                    {active && (
                      <motion.div
                        layoutId="active-navigation"
                        className="absolute -left-3 top-2 bottom-2 w-[3px] rounded-r-full bg-cyan-400"
                      />
                    )}

                    <Icon
                      size={19}
                      className={
                        active
                          ? "text-cyan-400"
                          : "text-slate-500 group-hover:text-cyan-300"
                      }
                    />

                    {!collapsed && (
                      <span className="font-medium">
                        {item.label}
                      </span>
                    )}

                    {!collapsed && active && (
                      <ChevronRight
                        size={15}
                        className="ml-auto text-cyan-400"
                      />
                    )}

                  </button>
                );
              })}

            </div>
          </div>
        ))}

      </nav>


      {/* MODEL STATUS */}

      {!collapsed && (
        <div className="m-3 rounded-2xl border border-cyan-400/15 bg-gradient-to-br from-cyan-400/[0.08] to-transparent p-4">

          <div className="mb-3 flex items-center gap-2">

            <div className="relative">
              <span className="block h-2 w-2 rounded-full bg-emerald-400" />
              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-50" />
            </div>

            <span className="text-[10px] font-bold tracking-widest text-emerald-400">
              MODEL READY
            </span>

          </div>

          <p className="text-sm font-semibold text-white">
            Random Forest
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Decision threshold: 0.20
          </p>

          <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-full rounded-full bg-cyan-400" />
          </div>

          <p className="mt-2 text-[10px] text-slate-500">
            Local model loaded
          </p>

        </div>
      )}


      {/* COLLAPSE BUTTON */}

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex h-12 items-center justify-center border-t border-white/[0.07] text-slate-500 transition hover:bg-white/[0.03] hover:text-cyan-400"
      >

        {collapsed
          ? <ChevronRight size={18} />
          : <ChevronLeft size={18} />
        }

        {!collapsed && (
          <span className="ml-2 text-xs">
            Collapse sidebar
          </span>
        )}

      </button>

    </aside>
  );
}


// ============================================================
// 6. METRIC CARD
// ============================================================

function MetricCard({
  metric,
  index
}) {
  const Icon = metric.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.45,
        delay: index * 0.08
      }}
      whileHover={{
        y: -5,
        transition: { duration: 0.2 }
      }}
      className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101A2A]/80 p-5 shadow-lg shadow-black/10"
    >

      <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-cyan-400/[0.03] blur-2xl transition-all group-hover:bg-cyan-400/[0.09]" />

      <div className="relative flex items-start justify-between">

        <div>

          <p className="text-[10px] font-bold tracking-[0.16em] text-slate-500">
            {metric.label}
          </p>

          <h3 className="mt-3 text-[28px] font-bold tracking-tight text-white">
            {metric.value}
          </h3>

        </div>

        <div className={`rounded-xl p-3 ${metric.background} ${metric.color}`}>
          <Icon size={21} />
        </div>

      </div>

      <p className="relative mt-3 text-xs text-slate-500">
        {metric.description}
      </p>

    </motion.div>
  );
}


// ============================================================
// 7. SECTION CARD
// ============================================================

function SectionCard({
  title,
  subtitle,
  children,
  action
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101A2A]/80 shadow-xl shadow-black/10">

      <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">

        <div>

          <h3 className="text-sm font-semibold text-white">
            {title}
          </h3>

          {subtitle && (
            <p className="mt-1 text-[11px] text-slate-500">
              {subtitle}
            </p>
          )}

        </div>

        {action}

      </div>

      <div className="p-5">
        {children}
      </div>

    </section>
  );
}


// ============================================================
// 8. CUSTOM CHART TOOLTIP
// ============================================================

function PerformanceTooltip({
  active,
  payload,
  label
}) {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div className="rounded-xl border border-white/10 bg-[#111D30] px-4 py-3 shadow-xl">

      <p className="text-xs text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-lg font-bold text-cyan-400">
        {payload[0].value.toFixed(2)}%
      </p>

    </div>
  );
}


// ============================================================
// 9. DASHBOARD OVERVIEW
// ============================================================

function Overview() {
  return (
    <div className="space-y-6">

      {/* PAGE TITLE */}

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end"
      >

        <div>

          <div className="mb-3 flex items-center gap-2">

            <Sparkles size={15} className="text-cyan-400" />

            <span className="text-[10px] font-bold tracking-[0.22em] text-cyan-400">
              INTELLIGENT PREDICTIVE MAINTENANCE
            </span>

          </div>

          <h2 className="text-3xl font-bold tracking-tight text-white md:text-[34px]">
            System Overview
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Predictive maintenance intelligence at a glance.
          </p>

        </div>

        <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-[#101A2A] px-4 py-3">

          <CircleDot size={14} className="text-cyan-400" />

          <span className="text-xs text-slate-300">
            AI4I 2020 · Cleaned Dataset
          </span>

        </div>

      </motion.div>


      {/* METRIC CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {modelMetrics.map((metric, index) => (
          <MetricCard
            key={metric.label}
            metric={metric}
            index={index}
          />
        ))}

      </div>


      {/* MACHINE + MODEL INFORMATION */}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.55fr_0.85fr]">

        {/* 3D MACHINE */}

        <SectionCard
          title="Industrial Digital Twin"
          subtitle="Interactive 3D motor visualization"
          action={
            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-[10px] font-bold tracking-wider text-cyan-400">
              3D VIEW
            </span>
          }
        >

          <div className="relative h-[330px] overflow-hidden rounded-xl bg-gradient-to-br from-[#0B1929] via-[#0A1422] to-[#07101C]">

            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.09),transparent_65%)]" />

            <div className="absolute left-4 top-4 z-10">

              <div className="flex items-center gap-2">

                <span className="h-2 w-2 rounded-full bg-cyan-400" />

                <span className="text-[9px] font-bold tracking-[0.18em] text-cyan-300">
                  DIGITAL TWIN PREVIEW
                </span>

              </div>

              <p className="mt-2 text-xs text-slate-500">
                Industrial electric motor
              </p>

            </div>

            <div className="absolute bottom-4 left-4 z-10 rounded-lg border border-white/[0.08] bg-black/30 px-3 py-2 backdrop-blur">

              <p className="text-[9px] tracking-widest text-slate-500">
                INTERACTION
              </p>

              <p className="mt-1 text-[10px] text-slate-300">
                Drag to rotate · Scroll to zoom
              </p>

            </div>

            <MachineScene />

          </div>

        </SectionCard>


        {/* MODEL SNAPSHOT */}

        <SectionCard
          title="Model Configuration"
          subtitle="Current machine learning model"
        >

          <div className="flex items-center gap-4 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.06] p-4">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
              <BrainCircuit size={25} />
            </div>

            <div className="min-w-0">

              <p className="text-sm font-bold text-white">
                Random Forest
              </p>

              <p className="mt-1 text-[11px] text-emerald-400">
                Trained model · Loaded
              </p>

            </div>

            <CheckCircle2 size={19} className="ml-auto shrink-0 text-emerald-400" />

          </div>


          <div className="mt-5 space-y-4">

            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">

              <span className="text-xs text-slate-500">
                Decision threshold
              </span>

              <span className="font-mono text-sm font-semibold text-cyan-400">
                0.20
              </span>

            </div>

            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">

              <span className="text-xs text-slate-500">
                Number of estimators
              </span>

              <span className="text-sm font-semibold text-white">
                200
              </span>

            </div>

            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">

              <span className="text-xs text-slate-500">
                Input features
              </span>

              <span className="text-sm font-semibold text-white">
                6
              </span>

            </div>

            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">

              <span className="text-xs text-slate-500">
                Positive class
              </span>

              <span className="text-sm font-semibold text-white">
                Machine Failure
              </span>

            </div>

            <div className="flex items-center justify-between">

              <span className="text-xs text-slate-500">
                Evaluation dataset
              </span>

              <span className="text-sm font-semibold text-white">
                2,020 samples
              </span>

            </div>

          </div>


          <div className="mt-6 rounded-xl border border-cyan-400/10 bg-cyan-400/[0.05] p-4">

            <div className="flex items-center gap-2 text-cyan-400">

              <Zap size={15} />

              <span className="text-[10px] font-bold tracking-widest">
                DETECTION STRATEGY
              </span>

            </div>

            <p className="mt-2 text-xs leading-6 text-slate-400">
              The model uses a 0.20 decision threshold to prioritize failure detection.
            </p>

          </div>

        </SectionCard>

      </div>


      {/* ANALYTICS */}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        {/* PERFORMANCE CHART */}

        <SectionCard
          title="Model Performance"
          subtitle="Final evaluation metrics on the test split"
          action={
            <span className="text-[10px] text-slate-500">
              X_TEST
            </span>
          }
        >

          <div className="h-[270px] w-full">

            <ResponsiveContainer width="100%" height="100%">

              <BarChart
                data={performanceData}
                layout="vertical"
                margin={{
                  top: 5,
                  right: 20,
                  bottom: 5,
                  left: 10
                }}
              >

                <CartesianGrid
                  stroke="#263447"
                  strokeDasharray="3 4"
                  horizontal={false}
                />

                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fill: "#64748b", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `${value}%`}
                />

                <YAxis
                  dataKey="name"
                  type="category"
                  width={105}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  content={<PerformanceTooltip />}
                  cursor={{ fill: "rgba(255,255,255,0.035)" }}
                />

                <Bar
                  dataKey="value"
                  fill="#22D3EE"
                  radius={[0, 6, 6, 0]}
                  barSize={18}
                  animationDuration={1100}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

          <p className="mt-2 text-[10px] text-slate-600">
            Metrics are based on the previously evaluated Random Forest model.
          </p>

        </SectionCard>


        {/* FEATURE IMPORTANCE */}

        <SectionCard
          title="Feature Importance"
          subtitle="Contribution measured by Random Forest impurity-based importance"
          action={
            <span className="text-[10px] font-bold tracking-wider text-cyan-400">
              6 FEATURES
            </span>
          }
        >

          <div className="space-y-5">

            {featureImportance.map((feature, index) => (
              <div key={feature.name}>

                <div className="mb-2 flex items-center justify-between">

                  <div className="flex items-center gap-2">

                    <span className="font-mono text-[10px] text-slate-600">
                      0{index + 1}
                    </span>

                    <span className="text-xs font-medium text-slate-300">
                      {feature.name}
                    </span>

                  </div>

                  <span className="font-mono text-xs font-semibold text-cyan-400">
                    {feature.value.toFixed(2)}%
                  </span>

                </div>

                <div className="h-[7px] overflow-hidden rounded-full bg-white/[0.06]">

                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(feature.value / 29.37) * 100}%` }}
                    transition={{
                      duration: 1,
                      delay: index * 0.1
                    }}
                    className="h-full rounded-full bg-gradient-to-r from-cyan-600 to-cyan-300"
                  />

                </div>

              </div>
            ))}

          </div>

          <div className="mt-6 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">

            <p className="text-xs leading-5 text-slate-400">
              Torque, rotational speed and tool wear account for
              <span className="font-semibold text-cyan-400"> 78.45%</span>
              of the model's total feature importance.
            </p>

          </div>

        </SectionCard>

      </div>


      {/* CONFUSION MATRIX SUMMARY */}

      <SectionCard
        title="Prediction Evaluation"
        subtitle="Random Forest confusion matrix summary on X_test"
        action={
          <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[10px] font-bold text-emerald-400">
            EVALUATED
          </span>
        }
      >

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

          {[
            {
              label: "TRUE NEGATIVES",
              value: "1,918",
              color: "text-emerald-400",
              description: "Correctly identified normal machines"
            },
            {
              label: "FALSE POSITIVES",
              value: "33",
              color: "text-amber-400",
              description: "False failure alerts"
            },
            {
              label: "FALSE NEGATIVES",
              value: "14",
              color: "text-rose-400",
              description: "Missed failures"
            },
            {
              label: "TRUE POSITIVES",
              value: "55",
              color: "text-cyan-400",
              description: "Correctly detected failures"
            }
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-4"
            >

              <p className="text-[9px] font-bold tracking-widest text-slate-500">
                {item.label}
              </p>

              <p className={`mt-3 text-2xl font-bold ${item.color}`}>
                {item.value}
              </p>

              <p className="mt-2 text-[10px] leading-4 text-slate-500">
                {item.description}
              </p>

            </div>
          ))}

        </div>

      </SectionCard>


      {/* DATASET NOTICE */}

      <div className="flex flex-col gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="flex items-center gap-2">

          <Factory size={15} className="text-slate-500" />

          <p className="text-[11px] text-slate-500">
            Dataset: AI4I 2020 · Synthetic benchmark dataset
          </p>

        </div>

        <p className="text-[10px] text-slate-600">
          Model evaluation snapshot · Not live sensor telemetry
        </p>

      </div>

    </div>
  );
}


// ============================================================
// 10. PLACEHOLDER FOR UPCOMING PAGES
// ============================================================

function UpcomingPage({
  activeItem,
  setActivePage
}) {
  const Icon = activeItem?.icon || Sparkles;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex min-h-[65vh] flex-col items-center justify-center text-center"
    >

      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-400 shadow-[0_0_50px_rgba(34,211,238,0.08)]">
        <Icon size={34} />
      </div>

      <p className="text-[10px] font-bold tracking-[0.24em] text-cyan-400">
        SENTINELAI WORKSPACE
      </p>

      <h2 className="mt-3 text-3xl font-bold text-white">
        {activeItem?.label}
      </h2>

      <p className="mt-3 max-w-md text-sm leading-6 text-slate-400">
        This workspace is part of the SentinelAI platform.
        We will implement its interactive features in the next development steps.
      </p>

      <button
        onClick={() => setActivePage("overview")}
        className="mt-7 flex items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-5 py-3 text-sm font-semibold text-cyan-300 transition hover:bg-cyan-400/20"
      >

        <ChevronLeft size={16} />

        Back to Overview

      </button>

    </motion.div>
  );
}


// ============================================================
// 11. MAIN APPLICATION
// ============================================================

export default function App() {

  // Navigation
  const [activePage, setActivePage] = useState("overview");

  const [collapsed, setCollapsed] = useState(false);

  const [showNotifications, setShowNotifications] = useState(false);


  // Charger l'historique depuis localStorage
  const [history, setHistory] = useState(() => {
    try {
      const savedHistory = localStorage.getItem(
        "sentinelai_prediction_history"
      );

      return savedHistory ? JSON.parse(savedHistory) : [];

    } catch (error) {
      console.error("History loading error:", error);
      return [];
    }
  });


  // Enregistrer automatiquement les changements
  useEffect(() => {
    try {
      localStorage.setItem(
        "sentinelai_prediction_history",
        JSON.stringify(history)
      );

    } catch (error) {
      console.error("History saving error:", error);
    }
  }, [history]);


  // Ajouter une nouvelle prédiction
  function handlePredictionSaved({ input, result }) {
    const newRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      input,
      ...result
    };

    setHistory((previous) => [
      newRecord,
      ...previous
    ]);
  }


  // Supprimer une prédiction
  function handleDeletePrediction(id) {
    setHistory((previous) =>
      previous.filter((record) => record.id !== id)
    );
  }


  // Supprimer tout l'historique
  function handleClearHistory() {
    setHistory([]);
  }


  // Récupérer les informations de la page active
  const activeItem = navigation
    .flatMap((group) => group.items)
    .find((item) => item.id === activePage);


  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070B14] text-slate-100">

      {/* BACKGROUND EFFECTS */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">

        <div className="absolute -left-40 -top-40 h-[450px] w-[450px] rounded-full bg-cyan-500/[0.035] blur-[130px]" />

        <div className="absolute -bottom-40 right-0 h-[500px] w-[500px] rounded-full bg-blue-500/[0.035] blur-[150px]" />

      </div>


      <div className="relative flex min-h-screen">

        {/* SIDEBAR */}

        <Sidebar
          activePage={activePage}
          setActivePage={setActivePage}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
        />


        {/* MAIN CONTENT */}

        <main className="min-w-0 flex-1">

          {/* TOP HEADER */}

          <header className="relative z-20 flex h-[82px] items-center justify-between border-b border-white/[0.07] bg-[#070B14]/75 px-5 backdrop-blur-xl md:px-8">

            <div>

              <div className="flex items-center gap-2">

                <span className="text-xs text-slate-500">
                  SentinelAI
                </span>

                <ChevronRight size={13} className="text-slate-700" />

                <span className="text-xs font-medium text-white">
                  {activeItem?.label || "Overview"}
                </span>

              </div>

              <p className="mt-1 text-[10px] text-slate-600">
                INTELLIGENT PREDICTIVE MAINTENANCE PLATFORM
              </p>

            </div>


            {/* HEADER ACTIONS */}

            <div className="flex items-center gap-3">

              <div className="hidden items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-2 sm:flex">

                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

                <span className="text-[10px] font-semibold tracking-wider text-emerald-400">
                  API TESTED
                </span>

              </div>


              <div className="relative">

                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-400 transition hover:border-cyan-400/30 hover:text-cyan-400"
                  aria-label="Notifications"
                >

                  <Bell size={18} />

                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-cyan-400" />

                </button>


                <AnimatePresence>

                  {showNotifications && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      className="absolute right-0 top-14 z-50 w-[280px] rounded-2xl border border-white/10 bg-[#111D30] p-4 shadow-2xl"
                    >

                      <div className="flex items-center gap-2">

                        <Bell size={15} className="text-cyan-400" />

                        <p className="text-sm font-semibold text-white">
                          System notifications
                        </p>

                      </div>

                      <p className="mt-3 text-xs leading-5 text-slate-400">
                        The prediction API has been tested successfully.
                        Live sensor notifications are not connected yet.
                      </p>

                      <button
                        onClick={() => setShowNotifications(false)}
                        className="mt-4 w-full rounded-lg bg-white/[0.05] py-2 text-xs text-slate-300 hover:bg-white/[0.09]"
                      >
                        Close
                      </button>

                    </motion.div>
                  )}

                </AnimatePresence>

              </div>


              <div className="hidden h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-xs font-bold text-cyan-300 sm:flex">
                SA
              </div>

            </div>

          </header>


          {/* PAGE CONTENT */}

          <div className="mx-auto max-w-[1600px] p-5 md:p-8">

            <AnimatePresence mode="wait">

              {/* OVERVIEW */}

              {/* OVERVIEW */}

{activePage === "overview" ? (

  <motion.div
    key="overview"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
  >
    <Overview />
  </motion.div>

) : activePage === "monitor" ? (

  /* MACHINE MONITOR */

  <motion.div
    key="monitor"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
  >
    <MachineMonitor />
  </motion.div>

) : activePage === "prediction" ? (

  /* PREDICTIVE ANALYSIS */

  <motion.div
    key="prediction"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
  >
    <PredictionPage
      onPredictionSaved={handlePredictionSaved}
    />
  </motion.div>

) : activePage === "history" ? (

  /* PREDICTION HISTORY */

  <motion.div
    key="history"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
  >
    <PredictionHistory
      history={history}
      onDelete={handleDeletePrediction}
      onClear={handleClearHistory}
    />
  </motion.div>

) : activePage === "performance" ? (

  /* MODEL PERFORMANCE */

  <motion.div
    key="performance"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
  >
    <ModelPerformance />
  </motion.div>
  ) : activePage === "settings" ? (

  /* SETTINGS */

  <motion.div
    key="settings"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
  >
    <Settings />
  </motion.div>

) : (

  /* OTHER PAGES */

  <motion.div
    key={activePage}
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
  >
    <UpcomingPage
      activeItem={activeItem}
      setActivePage={setActivePage}
    />
  </motion.div>

)}

            </AnimatePresence>

          </div>

        </main>

      </div>

    </div>
  );
}
