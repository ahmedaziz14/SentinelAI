// ============================================================
// SENTINELAI - PREDICTIVE ANALYSIS
// ============================================================

import { useState } from "react";

import { motion, AnimatePresence } from "motion/react";
import { API_BASE_URL } from "../api";

import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  CircleAlert,
  Cpu,
  Gauge,
  LoaderCircle,
  RotateCcw,
  ShieldCheck,
  Thermometer,
  Waves,
  Wrench,
  Zap
} from "lucide-react";


// ============================================================
// 1. API CONFIGURATION
// ============================================================




// ============================================================
// 2. SENSOR INPUT CONFIGURATION
// ============================================================

const sensorFields = [
  {
    name: "airTemperature",
    label: "Air Temperature",
    apiName: "Air temperature [K]",
    unit: "Kelvin",
    icon: Thermometer,
    min: 295.3,
    max: 304.5,
    step: 0.1
  },
  {
    name: "processTemperature",
    label: "Process Temperature",
    apiName: "Process temperature [K]",
    unit: "Kelvin",
    icon: Thermometer,
    min: 305.7,
    max: 313.8,
    step: 0.1
  },
  {
    name: "rotationalSpeed",
    label: "Rotational Speed",
    apiName: "Rotational speed [rpm]",
    unit: "RPM",
    icon: Activity,
    min: 1168,
    max: 2886,
    step: 1
  },
  {
    name: "torque",
    label: "Torque",
    apiName: "Torque [Nm]",
    unit: "Newton meter",
    icon: Gauge,
    min: 3.8,
    max: 76.6,
    step: 0.1
  },
  {
    name: "toolWear",
    label: "Tool Wear",
    apiName: "Tool wear [min]",
    unit: "Minutes",
    icon: Wrench,
    min: 0,
    max: 253,
    step: 1
  }
];


// ============================================================
// 3. INITIAL FORM VALUES
// ============================================================

const initialValues = {
  Type: "L",
  airTemperature: "299.2",
  processTemperature: "310.3",
  rotationalSpeed: "1352",
  torque: "48.9",
  toolWear: "238"
};


// ============================================================
// 4. SENSOR INPUT COMPONENT
// ============================================================

function SensorInput({
  field,
  value,
  onChange
}) {

  const Icon = field.icon;

  return (

    <div className="space-y-2">

      <label
        htmlFor={field.name}
        className="flex items-center justify-between gap-2"
      >

        <span className="flex items-center gap-2 text-xs font-medium text-slate-300">

          <Icon size={15} className="text-cyan-400" />

          {field.label}

        </span>

        <span className="text-[10px] text-slate-500">
          {field.unit}
        </span>

      </label>


      <div className="relative">

        <input
          id={field.name}
          name={field.name}
          type="number"
          required
          min={field.min}
          max={field.max}
          step={field.step}
          value={value}
          onChange={onChange}
          className="w-full rounded-xl border border-white/[0.08] bg-[#091321] px-4 py-3 text-sm font-semibold text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/10"
        />

      </div>


      <div className="flex justify-between text-[10px] text-slate-600">

        <span>Min: {field.min}</span>

        <span>Max: {field.max}</span>

      </div>

    </div>

  );

}


// ============================================================
// 5. RESULT CARD
// ============================================================

function PredictionResult({ result }) {

  const isFailure = result.prediction === 1;

  const probability = result.failure_probability * 100;

  return (

    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5"
    >

      {/* PREDICTION STATUS */}

      <div
        className={`
          rounded-2xl border p-5
          ${
            isFailure
              ? "border-rose-400/20 bg-rose-400/[0.06]"
              : "border-emerald-400/20 bg-emerald-400/[0.06]"
          }
        `}
      >

        <div className="flex items-center gap-4">

          <div
            className={`
              flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl
              ${
                isFailure
                  ? "bg-rose-400/10 text-rose-400"
                  : "bg-emerald-400/10 text-emerald-400"
              }
            `}
          >

            {isFailure
              ? <AlertTriangle size={28} />
              : <ShieldCheck size={28} />
            }

          </div>


          <div className="min-w-0">

            <p className="text-[10px] font-bold tracking-[0.2em] text-slate-400">
              PREDICTION RESULT
            </p>

            <h3
              className={`
                mt-1 text-2xl font-bold
                ${isFailure ? "text-rose-400" : "text-emerald-400"}
              `}
            >
              {result.prediction_label}
            </h3>

            <p className="mt-1 text-xs text-slate-400">

              {isFailure
                ? "Potential machine failure detected."
                : "No failure detected by the model."
              }

            </p>

          </div>

        </div>

      </div>


      {/* PROBABILITY */}

      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">

        <div className="flex items-center justify-between">

          <div>

            <p className="text-[10px] font-bold tracking-[0.16em] text-slate-500">
              FAILURE PROBABILITY
            </p>

            <h3 className="mt-2 text-4xl font-bold tracking-tight text-white">
              {probability.toFixed(2)}%
            </h3>

          </div>


          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-cyan-400/20 bg-cyan-400/[0.06]">

            <Gauge size={29} className="text-cyan-400" />

          </div>

        </div>


        <div className="mt-5">

          <div className="mb-2 flex justify-between text-[10px]">

            <span className="text-slate-500">
              Estimated probability
            </span>

            <span className="font-semibold text-cyan-400">
              Threshold: {(result.threshold * 100).toFixed(0)}%
            </span>

          </div>


          <div className="relative h-3 overflow-hidden rounded-full bg-white/[0.06]">

            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${probability}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className={`
                h-full rounded-full
                ${isFailure
                  ? "bg-gradient-to-r from-amber-500 to-rose-400"
                  : "bg-gradient-to-r from-cyan-600 to-emerald-400"
                }
              `}
            />

          </div>

          <div className="mt-2 flex justify-between text-[10px] text-slate-600">

            <span>0%</span>

            <span>100%</span>

          </div>

        </div>

      </div>


      {/* MODEL INFORMATION */}

      <div className="grid grid-cols-2 gap-3">

        <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">

          <div className="flex items-center gap-2 text-slate-500">

            <BrainCircuit size={14} />

            <span className="text-[10px] font-bold tracking-wider">
              MODEL
            </span>

          </div>

          <p className="mt-2 text-sm font-semibold text-white">
            {result.model}
          </p>

        </div>


        <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">

          <div className="flex items-center gap-2 text-slate-500">

            <Zap size={14} />

            <span className="text-[10px] font-bold tracking-wider">
              THRESHOLD
            </span>

          </div>

          <p className="mt-2 text-sm font-semibold text-white">
            {(result.threshold * 100).toFixed(0)}%
          </p>

        </div>

      </div>


      {/* DISCLAIMER */}

      <div className="flex gap-3 rounded-xl border border-amber-400/10 bg-amber-400/[0.04] p-4">

        <CircleAlert
          size={17}
          className="mt-0.5 shrink-0 text-amber-400"
        />

        <p className="text-[11px] leading-5 text-slate-400">
          This result is a machine learning prediction based on the submitted
          sensor measurements. It is not a confirmed mechanical diagnosis.
        </p>

      </div>

    </motion.div>

  );

}


// ============================================================
// 6. MAIN PREDICTION PAGE
// ============================================================

export default function PredictionPage({ onPredictionSaved }) {

  const [form, setForm] = useState(initialValues);

  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");


  // HANDLE INPUT CHANGES

  function handleChange(event) {

    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

  }


  // RESET FORM

  function resetForm() {

    setForm(initialValues);

    setResult(null);

    setError("");

  }


  // SEND PREDICTION REQUEST

  async function handleSubmit(event) {

    event.preventDefault();

    setLoading(true);

    setError("");

    setResult(null);


    // Prepare API payload

    const payload = {
      Type: form.Type,

      "Air temperature [K]": Number(form.airTemperature),

      "Process temperature [K]": Number(form.processTemperature),

      "Rotational speed [rpm]": Number(form.rotationalSpeed),

      "Torque [Nm]": Number(form.torque),

      "Tool wear [min]": Number(form.toolWear)
    };


    try {

      const response = await fetch(`${API_BASE_URL}/predict`, {

        method: "POST",

        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },

        body: JSON.stringify(payload)

      });


      const data = await response.json();


      if (!response.ok) {

        const message = typeof data.detail === "string"
          ? data.detail
          : JSON.stringify(data.detail || data);

        throw new Error(message);

      }


      // Afficher le résultat
setResult(data);

// Enregistrer la prédiction dans l'historique
onPredictionSaved?.({
  input: payload,
  result: data
});

    } catch (err) {

      setError(
        err.message ||
        "Unable to connect to SentinelAI API."
      );

    } finally {

      setLoading(false);

    }

  }


  // MAIN PAGE

  return (

    <div className="space-y-6">

      {/* HEADER */}

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
      >

        <div>

          <div className="mb-3 flex items-center gap-2">

            <BrainCircuit size={15} className="text-cyan-400" />

            <span className="text-[10px] font-bold tracking-[0.22em] text-cyan-400">
              MACHINE LEARNING ENGINE
            </span>

          </div>

          <h2 className="text-3xl font-bold tracking-tight text-white">
            Predictive Analysis
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
            Analyze industrial sensor measurements and predict potential
            machine failures using SentinelAI.
          </p>

        </div>


        <div className="flex items-center gap-2 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.06] px-4 py-3">

          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />

          <span className="text-[10px] font-bold tracking-wider text-emerald-400">
            RANDOM FOREST READY
          </span>

        </div>

      </motion.div>


      {/* MAIN GRID */}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.2fr_0.8fr]">


        {/* INPUT FORM */}

        <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101A2A]/80">

          <div className="border-b border-white/[0.06] px-5 py-5">

            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">

                <Cpu size={21} />

              </div>

              <div>

                <h3 className="text-sm font-semibold text-white">
                  Sensor Configuration
                </h3>

                <p className="mt-1 text-[11px] text-slate-500">
                  Enter the six required machine characteristics.
                </p>

              </div>

            </div>

          </div>


          <form
            onSubmit={handleSubmit}
            className="space-y-6 p-5"
          >

            {/* MACHINE TYPE */}

            <div className="space-y-2">

              <label
                htmlFor="machineType"
                className="flex items-center gap-2 text-xs font-medium text-slate-300"
              >

                <Cpu size={15} className="text-cyan-400" />

                Machine Type

              </label>


              <select
                id="machineType"
                name="Type"
                value={form.Type}
                onChange={(event) => setForm((previous) => ({
                  ...previous,
                  Type: event.target.value
                }))}
                className="w-full rounded-xl border border-white/[0.08] bg-[#091321] px-4 py-3 text-sm font-semibold text-white outline-none transition focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/10"
              >

                <option value="L">L — Low</option>

                <option value="M">M — Medium</option>

                <option value="H">H — High</option>

              </select>

            </div>


            {/* NUMERIC SENSORS */}

            <div>

              <div className="mb-4 flex items-center justify-between">

                <p className="text-[10px] font-bold tracking-[0.18em] text-slate-500">
                  SENSOR MEASUREMENTS
                </p>

                <span className="text-[10px] text-cyan-400">
                  05 NUMERIC FEATURES
                </span>

              </div>


              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                {sensorFields.map((field) => (

                  <SensorInput
                    key={field.name}
                    field={field}
                    value={form[field.name]}
                    onChange={handleChange}
                  />

                ))}

              </div>

            </div>


            {/* INFORMATION */}

            <div className="flex gap-3 rounded-xl border border-cyan-400/10 bg-cyan-400/[0.035] p-4">

              <Waves
                size={17}
                className="mt-0.5 shrink-0 text-cyan-400"
              />

              <p className="text-[11px] leading-5 text-slate-400">
                Sensor measurements must respect the accepted ranges
                of the AI4I 2020 dataset. The model automatically
                processes the input before prediction.
              </p>

            </div>


            {/* ERROR MESSAGE */}

            <AnimatePresence>

              {error && (

                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-xl border border-rose-400/20 bg-rose-400/[0.06] p-4 text-xs leading-5 text-rose-300"
                >

                  <div className="mb-1 flex items-center gap-2 font-semibold">

                    <AlertTriangle size={15} />

                    Prediction Error

                  </div>

                  {error}

                </motion.div>

              )}

            </AnimatePresence>


            {/* BUTTONS */}

            <div className="flex flex-col gap-3 sm:flex-row">

              <button
                type="submit"
                disabled={loading}
                className="group flex flex-1 items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 px-5 py-4 text-sm font-bold text-[#06111C] shadow-lg shadow-cyan-500/10 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >

                {loading ? (

                  <>

                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />

                    Analyzing Machine...

                  </>

                ) : (

                  <>

                    <Zap size={17} />

                    Run Prediction

                    <ArrowRight
                      size={17}
                      className="transition-transform group-hover:translate-x-1"
                    />

                  </>

                )}

              </button>


              <button
                type="button"
                onClick={resetForm}
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-5 py-4 text-sm font-medium text-slate-400 transition hover:border-white/20 hover:text-white disabled:opacity-50"
              >

                <RotateCcw size={16} />

                Reset

              </button>

            </div>

          </form>

        </section>


        {/* RESULT PANEL */}

        <section className="flex min-h-[480px] flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101A2A]/80">

          <div className="border-b border-white/[0.06] px-5 py-5">

            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-400/10 text-violet-400">

                <Activity size={21} />

              </div>

              <div>

                <h3 className="text-sm font-semibold text-white">
                  Prediction Results
                </h3>

                <p className="mt-1 text-[11px] text-slate-500">
                  Machine failure risk assessment.
                </p>

              </div>

            </div>

          </div>


          <div className="flex flex-1 flex-col justify-center p-5">

            <AnimatePresence mode="wait">

              {result ? (

                <PredictionResult
                  key="result"
                  result={result}
                />

              ) : (

                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center py-12 text-center"
                >

                  <div className="relative mb-7 flex h-24 w-24 items-center justify-center rounded-full border border-cyan-400/15 bg-cyan-400/[0.04]">

                    <div className="absolute inset-2 animate-pulse rounded-full border border-cyan-400/10" />

                    <BrainCircuit
                      size={39}
                      className="text-cyan-400"
                    />

                  </div>


                  <h3 className="text-lg font-semibold text-white">
                    Awaiting Analysis
                  </h3>

                  <p className="mt-3 max-w-xs text-xs leading-6 text-slate-500">
                    Configure the machine sensor measurements
                    and run a prediction to see the failure
                    probability.
                  </p>


                  <div className="mt-7 flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.025] px-4 py-2">

                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />

                    <span className="text-[10px] font-semibold tracking-wider text-slate-400">
                      AI ENGINE STANDBY
                    </span>

                  </div>

                </motion.div>

              )}

            </AnimatePresence>

          </div>

        </section>

      </div>


      {/* FOOTNOTE */}

      <div className="flex flex-col gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="flex items-center gap-2">

          <ShieldCheck
            size={15}
            className="text-cyan-400"
          />

          <p className="text-[11px] text-slate-500">
            Powered by SentinelAI Random Forest.
          </p>

        </div>

        <p className="text-[10px] text-slate-600">
          Decision threshold: 0.20 · AI4I 2020 benchmark
        </p>

      </div>

    </div>

  );

}