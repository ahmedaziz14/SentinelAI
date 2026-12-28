
import { useCallback, useEffect, useState } from "react";

import {
  Settings2,
  Server,
  BrainCircuit,
  Database,
  ShieldCheck,
  Activity,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Cpu,
  Layers3,
  Clock3,
  Radio,
  Info,
  Gauge,
  Target
} from "lucide-react";


// ============================================================
// 1. API CONFIGURATION
// ============================================================

const API_BASE_URL = "http://127.0.0.1:8000";


// ============================================================
// 2. SECTION CARD
// ============================================================

function SettingsSection({
  title,
  subtitle,
  icon: Icon,
  children
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101A2A]/80 shadow-xl shadow-black/10">

      <div className="flex items-center gap-3 border-b border-white/[0.06] px-5 py-4">

        <div className="rounded-xl bg-cyan-400/10 p-2 text-cyan-400">
          <Icon size={19} />
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">
            {title}
          </h3>

          <p className="mt-1 text-[11px] text-slate-500">
            {subtitle}
          </p>
        </div>

      </div>

      <div className="p-5">
        {children}
      </div>

    </section>
  );
}


// ============================================================
// 3. INFORMATION ROW
// ============================================================

function InformationRow({
  label,
  value
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-white/[0.05] py-3 last:border-0 sm:flex-row sm:items-center sm:justify-between">

      <span className="text-xs text-slate-400">
        {label}
      </span>

      <span className="text-sm font-medium text-white">
        {value}
      </span>

    </div>
  );
}


// ============================================================
// 4. FORMAT FUNCTIONS
// ============================================================

function formatNumber(value) {
  return Number(value).toLocaleString("en-US");
}

function formatPercentage(value) {
  return `${(Number(value) * 100).toFixed(2)}%`;
}


// ============================================================
// 5. MAIN SETTINGS PAGE
// ============================================================

export default function Settings() {

  // ==========================================================
  // 5.1 MODEL INFORMATION STATES
  // ==========================================================

  const [modelInfo, setModelInfo] = useState(null);

  const [modelLoading, setModelLoading] = useState(true);

  const [modelError, setModelError] = useState("");


  // ==========================================================
  // 5.2 API HEALTH STATES
  // ==========================================================

  const [apiStatus, setApiStatus] = useState("unknown");

  const [apiLoading, setApiLoading] = useState(false);

  const [apiMessage, setApiMessage] = useState("");

  const [apiResponse, setApiResponse] = useState("");

  const [lastChecked, setLastChecked] = useState(null);


  // ==========================================================
  // 6. FETCH MODEL INFORMATION
  // ==========================================================

  const fetchModelInfo = useCallback(async () => {

    setModelLoading(true);
    setModelError("");

    try {

      const response = await fetch(
        `${API_BASE_URL}/model-info`
      );

      if (!response.ok) {
        throw new Error(
          `API Error: ${response.status}`
        );
      }

      const data = await response.json();

      if (
        !data.model ||
        !data.metrics ||
        !data.evaluation ||
        !data.features
      ) {
        throw new Error(
          "Incomplete model information returned by the API."
        );
      }

      setModelInfo(data);

    } catch (error) {

      console.error("Model information error:", error);

      setModelError(
        error.message ||
        "Unable to retrieve model information."
      );

    } finally {

      setModelLoading(false);

    }

  }, []);


  // ==========================================================
  // 7. TEST API HEALTH
  // ==========================================================

  async function testApiConnection() {

    setApiLoading(true);
    setApiStatus("checking");
    setApiMessage("");
    setApiResponse("");

    try {

      const response = await fetch(
        `${API_BASE_URL}/health`,
        {
          method: "GET"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status}: ${data.detail || "API request failed"}`
        );
      }

      if (!data.model_loaded) {
        throw new Error(
          "The backend is running, but the model is not loaded."
        );
      }

      setApiStatus("connected");

      setApiMessage(
        "Successfully connected to SentinelAI FastAPI backend."
      );

      setApiResponse(
        JSON.stringify(data, null, 2)
      );

      setLastChecked(new Date());

    } catch (error) {

      console.error("API connection error:", error);

      setApiStatus("disconnected");

      setApiMessage(
        error.message ||
        "Unable to connect to the backend."
      );

    } finally {

      setApiLoading(false);

    }

  }


  // ==========================================================
  // 8. LOAD MODEL INFORMATION WHEN PAGE OPENS
  // ==========================================================

  useEffect(() => {

    fetchModelInfo();

  }, [fetchModelInfo]);


  // ==========================================================
  // 9. API STATUS CONFIGURATION
  // ==========================================================

  const statusConfig = {

    unknown: {
      label: "Not Checked",
      color: "text-slate-400",
      background: "bg-slate-500/10",
      border: "border-slate-500/20",
      icon: Activity
    },

    checking: {
      label: "Checking...",
      color: "text-cyan-400",
      background: "bg-cyan-400/10",
      border: "border-cyan-400/20",
      icon: RefreshCw
    },

    connected: {
      label: "Connected",
      color: "text-emerald-400",
      background: "bg-emerald-400/10",
      border: "border-emerald-400/20",
      icon: CheckCircle2
    },

    disconnected: {
      label: "Disconnected",
      color: "text-red-400",
      background: "bg-red-400/10",
      border: "border-red-400/20",
      icon: AlertTriangle
    }

  };

  const currentStatus = statusConfig[apiStatus];

  const StatusIcon = currentStatus.icon;


  // ==========================================================
  // 10. INTERFACE
  // ==========================================================

  return (

    <div className="space-y-6 text-slate-100">


      {/* PAGE HEADER */}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">

        <div>

          <div className="mb-3 flex items-center gap-2">

            <Settings2
              size={16}
              className="text-cyan-400"
            />

            <span className="text-[10px] font-bold tracking-[0.22em] text-cyan-400">
              SYSTEM CONFIGURATION
            </span>

          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white md:text-[34px]">
            Settings
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage application information, backend connectivity and model configuration.
          </p>

        </div>


        <div className="flex flex-wrap items-center gap-3">

          <div className="flex items-center gap-2 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.06] px-4 py-3">

            <ShieldCheck
              size={16}
              className="text-cyan-400"
            />

            <span className="text-xs font-semibold text-cyan-400">
              SENTINELAI WORKSPACE
            </span>

          </div>


          <button
            type="button"
            onClick={fetchModelInfo}
            disabled={modelLoading}
            className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-xs font-semibold text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-400 disabled:opacity-50"
          >

            <RefreshCw
              size={15}
              className={modelLoading ? "animate-spin" : ""}
            />

            Refresh Model Data

          </button>

        </div>

      </div>


      {/* API CONFIGURATION */}

      <SettingsSection
        title="API Configuration"
        subtitle="FastAPI backend connection and health check"
        icon={Server}
      >

        <div className="rounded-xl border border-white/[0.06] bg-[#0b1220] p-4">

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div>

              <p className="text-[10px] font-bold tracking-widest text-slate-500">
                BACKEND BASE URL
              </p>

              <p className="mt-2 break-all font-mono text-sm text-cyan-400">
                {API_BASE_URL}
              </p>

            </div>

            <span className="text-[10px] text-slate-500">
              FastAPI
            </span>

          </div>


          <div className="mt-4 border-t border-white/[0.06] pt-4">

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div className="flex items-center gap-3">

                <div className={`rounded-xl border p-2 ${currentStatus.background} ${currentStatus.border} ${currentStatus.color}`}>

                  <StatusIcon
                    size={19}
                    className={apiLoading ? "animate-spin" : ""}
                  />

                </div>

                <div>

                  <p className="text-xs font-semibold text-white">
                    Backend Status
                  </p>

                  <p className={`mt-1 text-xs font-medium ${currentStatus.color}`}>
                    {currentStatus.label}
                  </p>

                </div>

              </div>


              <button
                type="button"
                onClick={testApiConnection}
                disabled={apiLoading}
                className="flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
              >

                <RefreshCw
                  size={15}
                  className={apiLoading ? "animate-spin" : ""}
                />

                {apiLoading
                  ? "Testing..."
                  : "Test API Connection"}

              </button>

            </div>

          </div>

        </div>


        {apiMessage && (

          <div className={`mt-4 rounded-xl border p-4 ${
            apiStatus === "connected"
              ? "border-emerald-400/20 bg-emerald-400/[0.06]"
              : "border-red-400/20 bg-red-400/[0.06]"
          }`}>

            <div className="flex items-start gap-2">

              {apiStatus === "connected" ? (

                <CheckCircle2
                  size={16}
                  className="mt-0.5 text-emerald-400"
                />

              ) : (

                <AlertTriangle
                  size={16}
                  className="mt-0.5 text-red-400"
                />

              )}

              <div className="min-w-0">

                <p className={`text-xs font-semibold ${
                  apiStatus === "connected"
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}>
                  {apiMessage}
                </p>


                {apiResponse && (

                  <div className="mt-3 rounded-lg border border-white/[0.06] bg-black/20 p-3">

                    <p className="mb-2 text-[9px] font-bold tracking-widest text-slate-500">
                      API RESPONSE
                    </p>

                    <pre className="overflow-x-auto whitespace-pre-wrap break-all text-[11px] text-slate-400">
                      {apiResponse}
                    </pre>

                  </div>

                )}

              </div>

            </div>

          </div>

        )}


        {lastChecked && (

          <p className="mt-3 flex items-center gap-2 text-[10px] text-slate-500">

            <Clock3 size={13} />

            Last successful check: {lastChecked.toLocaleString("en-GB")}

          </p>

        )}

      </SettingsSection>


      {/* MODEL CONFIGURATION */}

      <SettingsSection
        title="Model Configuration"
        subtitle="Loaded machine learning model settings"
        icon={BrainCircuit}
      >

        {modelLoading && (

          <div className="flex items-center gap-3 py-6 text-sm text-slate-400">

            <RefreshCw
              size={18}
              className="animate-spin text-cyan-400"
            />

            Loading model information...

          </div>

        )}


        {!modelLoading && modelError && (

          <div className="rounded-xl border border-red-400/20 bg-red-400/[0.06] p-4">

            <div className="flex items-center gap-2 text-red-400">

              <AlertTriangle size={18} />

              <p className="text-xs font-semibold">
                Unable to load model configuration
              </p>

            </div>

            <p className="mt-2 text-xs text-slate-400">
              {modelError}
            </p>

          </div>

        )}


        {!modelLoading && modelInfo && (

          <>

            <div className="mb-5 flex items-center gap-4 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.05] p-4">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
                <Cpu size={25} />
              </div>

              <div>

                <h3 className="text-sm font-bold text-white">
                  {modelInfo.model}
                </h3>

                <p className="mt-1 text-xs text-emerald-400">
                  Trained model · Loaded in backend
                </p>

              </div>

              <CheckCircle2
                size={19}
                className="ml-auto text-emerald-400"
              />

            </div>


            <div className="divide-y divide-white/[0.05]">

              <InformationRow
                label="Algorithm"
                value={modelInfo.model}
              />

              <InformationRow
                label="Number of Estimators"
                value={modelInfo.n_estimators}
              />

              <InformationRow
                label="Decision Threshold"
                value={Number(modelInfo.threshold).toFixed(2)}
              />

              <InformationRow
                label="Input Features"
                value={modelInfo.evaluation.input_features}
              />

              <InformationRow
                label="Classification Type"
                value="Binary Classification"
              />

              <InformationRow
                label="Target Variable"
                value="Machine Failure"
              />

            </div>


            <div className="mt-5 rounded-xl border border-cyan-400/10 bg-cyan-400/[0.04] p-4">

              <div className="flex items-center gap-2 text-cyan-400">

                <Info size={16} />

                <p className="text-xs font-semibold">
                  Model Input Features
                </p>

              </div>

              <div className="mt-4 flex flex-wrap gap-2">

                {modelInfo.features.map((feature) => (

                  <span
                    key={feature}
                    className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[10px] text-slate-300"
                  >
                    {feature}
                  </span>

                ))}

              </div>

            </div>


            <p className="mt-4 text-xs leading-5 text-slate-500">
              Model parameters are displayed for information. The prediction threshold and trained model are managed by the backend.
            </p>

          </>

        )}

      </SettingsSection>


      {/* DATASET INFORMATION */}

      <SettingsSection
        title="Dataset Information"
        subtitle="Data preparation and model evaluation details"
        icon={Database}
      >

        {modelLoading && (

          <p className="py-4 text-sm text-slate-400">
            Loading evaluation information...
          </p>

        )}


        {!modelLoading && modelInfo && (

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

            <div className="rounded-xl border border-white/[0.06] bg-[#0b1220] p-4">

              <p className="text-[9px] font-bold tracking-widest text-slate-500">
                DATASET
              </p>

              <p className="mt-2 text-sm font-semibold text-white">
                AI4I 2020
              </p>

            </div>


            <div className="rounded-xl border border-white/[0.06] bg-[#0b1220] p-4">

              <p className="text-[9px] font-bold tracking-widest text-slate-500">
                TRAINING SAMPLES
              </p>

              <p className="mt-2 text-sm font-semibold text-white">
                {formatNumber(modelInfo.evaluation.training_samples)}
              </p>

            </div>


            <div className="rounded-xl border border-white/[0.06] bg-[#0b1220] p-4">

              <p className="text-[9px] font-bold tracking-widest text-slate-500">
                TESTING SAMPLES
              </p>

              <p className="mt-2 text-sm font-semibold text-white">
                {formatNumber(modelInfo.evaluation.testing_samples)}
              </p>

            </div>


            <div className="rounded-xl border border-white/[0.06] bg-[#0b1220] p-4">

              <p className="text-[9px] font-bold tracking-widest text-slate-500">
                CROSS VALIDATION
              </p>

              <p className="mt-2 text-sm font-semibold text-white">
                Stratified {modelInfo.evaluation.cross_validation_folds}-Fold
              </p>

            </div>


            <div className="rounded-xl border border-white/[0.06] bg-[#0b1220] p-4">

              <p className="text-[9px] font-bold tracking-widest text-slate-500">
                DATA PREPARATION
              </p>

              <p className="mt-2 text-sm font-semibold text-white">
                Cleaning + Imputation
              </p>

            </div>


            <div className="rounded-xl border border-white/[0.06] bg-[#0b1220] p-4">

              <p className="text-[9px] font-bold tracking-widest text-slate-500">
                DATA TYPE
              </p>

              <p className="mt-2 text-sm font-semibold text-white">
                Synthetic Benchmark
              </p>

            </div>

          </div>

        )}


        {!modelLoading && modelInfo && (

          <div className="mt-5 rounded-xl border border-amber-400/15 bg-amber-400/[0.04] p-4">

            <div className="flex items-center gap-2 text-amber-400">

              <Info size={16} />

              <p className="text-xs font-semibold">
                Evaluation Note
              </p>

            </div>

            <p className="mt-2 text-xs leading-6 text-slate-400">
              {modelInfo.evaluation.evaluation_note}
            </p>

          </div>

        )}

      </SettingsSection>


      {/* APPLICATION ENVIRONMENT */}

      <SettingsSection
        title="Application Environment"
        subtitle="Current SentinelAI application configuration"
        icon={Layers3}
      >

        <div className="space-y-1">

          <InformationRow
            label="Application"
            value="SentinelAI"
          />

          <InformationRow
            label="Environment"
            value="Development"
          />

          <InformationRow
            label="Operating Mode"
            value="Simulation / Demo"
          />

          <InformationRow
            label="Prediction Engine"
            value="FastAPI + Random Forest"
          />

          <InformationRow
            label="Frontend Framework"
            value="React + Vite"
          />

          <InformationRow
            label="Prediction History"
            value="Browser localStorage"
          />

        </div>

      </SettingsSection>


      {/* SYSTEM NOTICE */}

      <div className="flex flex-col gap-3 rounded-xl border border-amber-400/15 bg-amber-400/[0.04] p-4 sm:flex-row sm:items-start">

        <Radio
          size={19}
          className="shrink-0 text-amber-400"
        />

        <div>

          <p className="text-xs font-semibold text-amber-400">
            Development Environment
          </p>

          <p className="mt-2 text-xs leading-6 text-slate-400">
            SentinelAI currently operates in demonstration mode.
            Machine measurements are simulated, and prediction records
            are stored locally in the browser.
            No physical IoT devices or production database are connected.
          </p>

        </div>

      </div>


      {/* FOOTER */}

      <div className="flex items-center justify-between border-t border-white/[0.06] pt-4">

        <div className="flex items-center gap-2">

          <Activity
            size={14}
            className="text-cyan-400"
          />

          <span className="text-[10px] text-slate-500">
            SENTINELAI SYSTEM SETTINGS
          </span>

        </div>

        <span className="text-[10px] text-slate-600">
          Development Build
        </span>

      </div>

    </div>

  );
}
