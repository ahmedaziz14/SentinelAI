
import {
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";

import {
  Activity,
  Thermometer,
  RotateCw,
  Zap,
  Wrench,
  Gauge,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Radio,
  Clock3,
  Factory,
  TriangleAlert
} from "lucide-react";
import { API_BASE_URL } from "../api";


// ============================================================
// 1. SENSOR CONFIGURATION
// ============================================================

const SENSOR_CONFIG = [
  {
    label: "Air Temperature",
    field: "Air temperature [K]",
    unit: "K",
    min: 295.3,
    max: 304.5,
    icon: Thermometer,
    decimals: 1
  },
  {
    label: "Process Temperature",
    field: "Process temperature [K]",
    unit: "K",
    min: 305.7,
    max: 313.8,
    icon: Thermometer,
    decimals: 1
  },
  {
    label: "Rotational Speed",
    field: "Rotational speed [rpm]",
    unit: "RPM",
    min: 1168,
    max: 2886,
    icon: RotateCw,
    decimals: 0
  },
  {
    label: "Torque",
    field: "Torque [Nm]",
    unit: "Nm",
    min: 3.8,
    max: 76.6,
    icon: Zap,
    decimals: 1
  },
  {
    label: "Tool Wear",
    field: "Tool wear [min]",
    unit: "min",
    min: 0,
    max: 253,
    icon: Wrench,
    decimals: 0
  }
];


// ============================================================
// 2. SCENARIOS
// ============================================================

const SCENARIOS = {
  normal: {
    id: "normal",
    label: "Normal Operation",
    shortLabel: "NORMAL",
    description: "Low tool wear and moderate operating load.",
    icon: CheckCircle2,
    color: "emerald",

    values: {
      "Air temperature [K]": 300.0,
      "Process temperature [K]": 310.0,
      "Rotational speed [rpm]": 1500,
      "Torque [Nm]": 30.0,
      "Tool wear [min]": 50
    }
  },

  warning: {
    id: "warning",
    label: "Warning Condition",
    shortLabel: "WARNING",
    description: "Elevated operating load and increased tool wear.",
    icon: TriangleAlert,
    color: "amber",

    values: {
      "Air temperature [K]": 302.4,
      "Process temperature [K]": 311.3,
      "Rotational speed [rpm]": 1300,
      "Torque [Nm]": 50.0,
      "Tool wear [min]": 190
    }
  },

  failure: {
    id: "failure",
    label: "Failure Risk",
    shortLabel: "HIGH RISK PROFILE",
    description: "High tool wear and elevated torque.",
    icon: AlertTriangle,
    color: "red",

    values: {
      "Air temperature [K]": 299.2,
      "Process temperature [K]": 310.3,
      "Rotational speed [rpm]": 1352,
      "Torque [Nm]": 48.9,
      "Tool wear [min]": 238
    }
  }
};


// ============================================================
// 3. MACHINE CONFIGURATION
// ============================================================

const MACHINES = [
  {
    id: "CNC-001",
    name: "Production Unit",
    type: "M",
    initialScenario: "normal",

    offsets: {
      air: 0,
      process: 0,
      speed: 0,
      torque: 0,
      wear: 0
    }
  },

  {
    id: "CNC-002",
    name: "Cutting Machine",
    type: "L",
    initialScenario: "warning",

    offsets: {
      air: 0.4,
      process: 0.3,
      speed: -40,
      torque: 2,
      wear: 8
    }
  },

  {
    id: "CNC-003",
    name: "Assembly Unit",
    type: "H",
    initialScenario: "normal",

    offsets: {
      air: -0.3,
      process: -0.2,
      speed: 120,
      torque: -3,
      wear: 20
    }
  },

  {
    id: "CNC-004",
    name: "Processing Unit",
    type: "L",
    initialScenario: "failure",

    offsets: {
      air: 0,
      process: 0,
      speed: 0,
      torque: 0,
      wear: 0
    }
  }
];


// ============================================================
// 4. BUILD MACHINE MEASUREMENTS
// ============================================================


function buildMachineTelemetry(machine, scenarioId) {

  const scenario = SCENARIOS[scenarioId];
  const values = scenario.values;

  // For Failure Risk, use the validated reference measurements.
  const offsets = scenarioId === "failure"
    ? {
        air: 0,
        process: 0,
        speed: 0,
        torque: 0,
        wear: 0
      }
    : machine.offsets;

  return {
    Type: machine.type,

    "Air temperature [K]": Number(
      (values["Air temperature [K]"] + offsets.air).toFixed(1)
    ),

    "Process temperature [K]": Number(
      (values["Process temperature [K]"] + offsets.process).toFixed(1)
    ),

    "Rotational speed [rpm]": Math.round(
      values["Rotational speed [rpm]"] + offsets.speed
    ),

    "Torque [Nm]": Number(
      (values["Torque [Nm]"] + offsets.torque).toFixed(1)
    ),

    "Tool wear [min]": Math.min(
      253,
      values["Tool wear [min]"] + offsets.wear
    )
  };
}



// ============================================================
// 5. UTILITY FUNCTIONS
// ============================================================

function getSensorPercentage(value, min, max) {

  return Math.min(
    100,
    Math.max(0, ((value - min) / (max - min)) * 100)
  );

}


function formatValue(value, decimals = 1) {

  return Number(value).toFixed(decimals);

}


function formatTime(date) {

  if (!date) return "--:--:--";

  return date.toLocaleTimeString("en-GB");

}


// ============================================================
// 6. MACHINE SELECTOR CARD
// ============================================================

function MachineCard({
  machine,
  selected,
  diagnosis,
  onClick
}) {

  const hasDiagnosis = Boolean(diagnosis);

  const failureDetected = diagnosis?.prediction === 1;

  let statusLabel = "NOT ANALYZED";
  let statusStyle = "bg-slate-700/40 text-slate-400";

  if (hasDiagnosis && failureDetected) {

    statusLabel = "FAILURE DETECTED";
    statusStyle = "bg-red-500/10 text-red-400";

  } else if (hasDiagnosis) {

    statusLabel = "NORMAL";
    statusStyle = "bg-emerald-500/10 text-emerald-400";

  }

  return (

    <button
      type="button"
      onClick={onClick}
      className={`
        rounded-xl border p-4 text-left transition-all duration-200
        ${
          selected
            ? "border-cyan-400/40 bg-cyan-400/[0.08] shadow-[0_0_25px_rgba(34,211,238,0.06)]"
            : "border-slate-800 bg-[#0b1220] hover:border-slate-600"
        }
      `}
    >

      <div className="flex items-center justify-between">

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
          <Factory size={20} />
        </div>

        {selected && (
          <span className="h-2 w-2 rounded-full bg-cyan-400" />
        )}

      </div>


      <h3 className="mt-4 text-sm font-bold text-white">
        {machine.id}
      </h3>

      <p className="mt-1 text-xs text-slate-500">
        {machine.name}
      </p>


      <div className="mt-3 flex items-center justify-between gap-2">

        <span className="text-[10px] text-slate-500">
          Type {machine.type}
        </span>

        <span className={`rounded-md px-2 py-1 text-[9px] font-bold ${statusStyle}`}>
          {statusLabel}
        </span>

      </div>

    </button>

  );

}


// ============================================================
// 7. SCENARIO BUTTON
// ============================================================

function ScenarioButton({
  scenario,
  selected,
  disabled,
  onClick
}) {

  const Icon = scenario.icon;

  const styles = {

    normal: {
      active: "border-emerald-400/40 bg-emerald-400/10",
      icon: "text-emerald-400",
      badge: "bg-emerald-400/10 text-emerald-400"
    },

    warning: {
      active: "border-amber-400/40 bg-amber-400/10",
      icon: "text-amber-400",
      badge: "bg-amber-400/10 text-amber-400"
    },

    failure: {
      active: "border-red-400/40 bg-red-400/10",
      icon: "text-red-400",
      badge: "bg-red-400/10 text-red-400"
    }

  };

  const style = styles[scenario.id];

  return (

    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`
        rounded-xl border p-4 text-left transition-all duration-200
        disabled:cursor-not-allowed disabled:opacity-50
        ${
          selected
            ? style.active
            : "border-slate-800 bg-[#0b1220] hover:border-slate-600"
        }
      `}
    >

      <div className="flex items-center justify-between">

        <Icon size={21} className={style.icon} />

        {selected && (
          <CheckCircle2 size={16} className={style.icon} />
        )}

      </div>


      <h3 className="mt-4 text-sm font-semibold text-white">
        {scenario.label}
      </h3>

      <p className="mt-2 min-h-[36px] text-xs leading-5 text-slate-500">
        {scenario.description}
      </p>

      <span className={`mt-3 inline-flex rounded-md px-2 py-1 text-[9px] font-bold tracking-wider ${style.badge}`}>
        {scenario.shortLabel}
      </span>

    </button>

  );

}


// ============================================================
// 8. MAIN MACHINE MONITOR
// ============================================================

export default function MachineMonitor() {


  // ==========================================================
  // 8.1 MACHINE STATES
  // ==========================================================

  const [selectedMachineId, setSelectedMachineId] = useState("CNC-001");

  const [scenarioByMachine, setScenarioByMachine] = useState(() =>
    Object.fromEntries(
      MACHINES.map((machine) => [
        machine.id,
        machine.initialScenario
      ])
    )
  );


  // ==========================================================
  // 8.2 DIAGNOSIS STATES
  // ==========================================================

  const [diagnoses, setDiagnoses] = useState({});

  const [loadingByMachine, setLoadingByMachine] = useState({});

  const [errorsByMachine, setErrorsByMachine] = useState({});

  const [lastUpdateByMachine, setLastUpdateByMachine] = useState({});


  // ==========================================================
  // 8.3 CURRENT MACHINE DATA
  // ==========================================================

  const activeMachine = MACHINES.find(
    (machine) => machine.id === selectedMachineId
  ) || MACHINES[0];

  const selectedScenario = scenarioByMachine[activeMachine.id];

  const currentScenario = SCENARIOS[selectedScenario];

  const telemetry = useMemo(
    () => buildMachineTelemetry(activeMachine, selectedScenario),
    [activeMachine, selectedScenario]
  );


  // ==========================================================
  // 9. SEND DATA TO FASTAPI
  // ==========================================================

  const runDiagnosis = useCallback(async (machineId, machineData) => {

    setLoadingByMachine((previous) => ({
      ...previous,
      [machineId]: true
    }));

    setErrorsByMachine((previous) => ({
      ...previous,
      [machineId]: ""
    }));

    try {

      const response = await fetch(`${API_BASE_URL}/predict`, {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify(machineData)
        }
      );


      if (!response.ok) {

        throw new Error(
          `API Error: ${response.status}`
        );

      }

      const data = await response.json();


      setDiagnoses((previous) => ({
        ...previous,
        [machineId]: data
      }));


      setLastUpdateByMachine((previous) => ({
        ...previous,
        [machineId]: new Date()
      }));

    } catch (error) {

      console.error(
        `Machine ${machineId} diagnosis error:`,
        error
      );

      setErrorsByMachine((previous) => ({
        ...previous,
        [machineId]:
          "Connection impossible with SentinelAI API. Verify that FastAPI is running."
      }));

    } finally {

      setLoadingByMachine((previous) => ({
        ...previous,
        [machineId]: false
      }));

    }

  }, []);


  // ============================================================
  // 10. AUTOMATIC DIAGNOSIS ON MACHINE OR SCENARIO CHANGE
  // ============================================================

  useEffect(() => {

    runDiagnosis(
      activeMachine.id,
      telemetry
    );

  }, [activeMachine.id, telemetry, runDiagnosis]);


  // ============================================================
  // 11. ACTIVE MACHINE RESULT
  // ============================================================

  const diagnosis = diagnoses[activeMachine.id];

  const loading = loadingByMachine[activeMachine.id] || false;

  const apiError = errorsByMachine[activeMachine.id] || "";

  const lastUpdate = lastUpdateByMachine[activeMachine.id];

  const probability = diagnosis
    ? Number(diagnosis.failure_probability) * 100
    : null;

  const failureDetected = diagnosis?.prediction === 1;


  // ============================================================
  // 12. MACHINE SELECTION
  // ============================================================

  function selectMachine(machineId) {

    setSelectedMachineId(machineId);

  }


  // ============================================================
  // 13. SCENARIO SELECTION
  // ============================================================

  function selectScenario(scenarioId) {

    setScenarioByMachine((previous) => ({
      ...previous,
      [activeMachine.id]: scenarioId
    }));

  }


  // ============================================================
  // 14. INTERFACE
  // ============================================================

  return (

    <div className="space-y-6 text-slate-100">


      {/* HEADER */}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

        <div>

          <div className="mb-2 flex items-center gap-2 text-sm text-cyan-400">

            <Activity size={16} />

            MACHINE OPERATIONS

          </div>

          <h1 className="text-2xl font-bold text-white">
            Machine Monitor
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Monitor and analyze multiple industrial machines.
          </p>

        </div>


        <div className="flex flex-wrap items-center gap-3">

          <span className="flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-400">

            <Radio size={15} />

            DEMO MODE

          </span>


          <button
            type="button"
            onClick={() => runDiagnosis(activeMachine.id, telemetry)}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-2.5 text-sm font-semibold text-cyan-300 transition hover:bg-cyan-400/20 disabled:opacity-50"
          >

            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />

            Refresh Diagnosis

          </button>

        </div>

      </div>


      {/* MACHINE FLEET */}

      <section className="rounded-2xl border border-slate-800 bg-[#101827] p-5">

        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

          <div>

            <h2 className="font-semibold text-white">
              Machine Fleet
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Select a machine to view its measurements and AI diagnosis.
            </p>

          </div>

          <span className="rounded-md bg-cyan-400/10 px-3 py-1.5 text-[10px] font-bold tracking-wider text-cyan-400">
            {MACHINES.length} REGISTERED MACHINES
          </span>

        </div>


        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {MACHINES.map((machine) => (

            <MachineCard
              key={machine.id}
              machine={machine}
              selected={selectedMachineId === machine.id}
              diagnosis={diagnoses[machine.id]}
              onClick={() => selectMachine(machine.id)}
            />

          ))}

        </div>

      </section>


      {/* ACTIVE MACHINE INFORMATION */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-slate-800 bg-[#101827] p-5">

          <div className="flex items-center justify-between">

            <p className="text-sm text-slate-400">
              Selected Machine
            </p>

            <Cpu size={19} className="text-cyan-400" />

          </div>

          <h2 className="mt-3 text-2xl font-bold text-white">
            {activeMachine.id}
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {activeMachine.name}
          </p>

        </div>


        <div className="rounded-2xl border border-slate-800 bg-[#101827] p-5">

          <div className="flex items-center justify-between">

            <p className="text-sm text-slate-400">
              Machine Type
            </p>

            <Gauge size={19} className="text-violet-400" />

          </div>

          <h2 className="mt-3 text-2xl font-bold text-white">
            Type {activeMachine.type}
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            AI4I machine classification
          </p>

        </div>


        <div className="rounded-2xl border border-slate-800 bg-[#101827] p-5">

          <div className="flex items-center justify-between">

            <p className="text-sm text-slate-400">
              Last Analysis
            </p>

            <Clock3 size={19} className="text-emerald-400" />

          </div>

          <h2 className="mt-3 text-2xl font-bold text-white">
            {formatTime(lastUpdate)}
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {activeMachine.id} latest diagnosis
          </p>

        </div>

      </div>


      {/* SCENARIO SELECTOR */}

      <section className="rounded-2xl border border-slate-800 bg-[#101827] p-5">

        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

          <div>

            <h2 className="font-semibold text-white">
              Operating Scenarios
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Choose a test condition for {activeMachine.id}.
            </p>

          </div>

          <span className="text-[10px] font-semibold tracking-wider text-amber-400">
            SIMULATED INPUT DATA
          </span>

        </div>


        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

          {Object.values(SCENARIOS).map((scenario) => (

            <ScenarioButton
              key={scenario.id}
              scenario={scenario}
              selected={selectedScenario === scenario.id}
              disabled={loading}
              onClick={() => selectScenario(scenario.id)}
            />

          ))}

        </div>


        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-4">

          <p className="text-xs text-slate-500">

            Selected machine:
            <span className="ml-2 font-semibold text-white">
              {activeMachine.id}
            </span>

            <span className="mx-2 text-slate-700">|</span>

            Scenario:
            <span className="ml-2 font-semibold text-white">
              {currentScenario.label}
            </span>

          </p>

          <span className="text-[10px] text-slate-500">
            Each selection triggers a model prediction.
          </span>

        </div>

      </section>


      {/* SENSOR MEASUREMENTS + AI DIAGNOSIS */}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">


        {/* SENSOR PANEL */}

        <section className="rounded-2xl border border-slate-800 bg-[#101827] p-5 xl:col-span-2">

          <div className="mb-6 flex items-center justify-between">

            <div>

              <h2 className="font-semibold text-white">
                Sensor Measurements
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Current operating parameters · {activeMachine.id}
              </p>

            </div>

            <Activity size={20} className="text-cyan-400" />

          </div>


          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

            {SENSOR_CONFIG.map((sensor) => {

              const Icon = sensor.icon;

              const value = telemetry[sensor.field];

              const percentage = getSensorPercentage(
                value,
                sensor.min,
                sensor.max
              );

              const inRange =
                value >= sensor.min && value <= sensor.max;

              return (

                <div
                  key={sensor.field}
                  className="rounded-xl border border-slate-800 bg-[#0b1220] p-4"
                >

                  <div className="flex items-center justify-between">

                    <div className="flex items-center gap-2">

                      <div className="rounded-lg bg-cyan-500/10 p-2">

                        <Icon
                          size={17}
                          className="text-cyan-400"
                        />

                      </div>

                      <span className="text-sm text-slate-400">
                        {sensor.label}
                      </span>

                    </div>


                    <span className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
                      inRange
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-red-500/10 text-red-400"
                    }`}>
                      {inRange ? "IN RANGE" : "OUT OF RANGE"}
                    </span>

                  </div>


                  <div className="mt-4 flex items-baseline gap-2">

                    <span className="text-2xl font-bold text-white">
                      {formatValue(value, sensor.decimals)}
                    </span>

                    <span className="text-xs text-slate-500">
                      {sensor.unit}
                    </span>

                  </div>


                  <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-800">

                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        inRange ? "bg-cyan-400" : "bg-red-400"
                      }`}
                      style={{
                        width: `${percentage}%`
                      }}
                    />

                  </div>


                  <div className="mt-2 flex justify-between text-[10px] text-slate-500">

                    <span>
                      Min: {sensor.min}
                    </span>

                    <span>
                      Max: {sensor.max}
                    </span>

                  </div>

                </div>

              );

            })}

          </div>

        </section>


        {/* AI DIAGNOSIS */}

        <section className="rounded-2xl border border-slate-800 bg-[#101827] p-5">

          <div className="flex items-center justify-between">

            <div>

              <h2 className="font-semibold text-white">
                AI Machine Diagnosis
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Random Forest · {activeMachine.id}
              </p>

            </div>

            <div className="rounded-lg bg-violet-500/10 p-2">
              <Cpu size={20} className="text-violet-400" />
            </div>

          </div>


          {/* LOADING */}

          {loading && (

            <div className="mt-8 flex flex-col items-center py-8 text-center">

              <RefreshCw
                size={28}
                className="animate-spin text-cyan-400"
              />

              <p className="mt-3 text-sm text-slate-400">
                Analyzing {activeMachine.id} measurements...
              </p>

            </div>

          )}


          {/* API ERROR */}

          {!loading && apiError && (

            <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4">

              <AlertTriangle
                size={24}
                className="text-red-400"
              />

              <p className="mt-3 text-sm text-red-300">
                {apiError}
              </p>

            </div>

          )}


          {/* DIAGNOSIS RESULT */}

          {!loading && !apiError && diagnosis && (

            <div className="mt-6">

              <div className={`rounded-xl border p-4 ${
                failureDetected
                  ? "border-red-500/20 bg-red-500/10"
                  : "border-emerald-500/20 bg-emerald-500/10"
              }`}>

                <div className="flex items-center gap-3">

                  {failureDetected ? (

                    <AlertTriangle
                      size={25}
                      className="text-red-400"
                    />

                  ) : (

                    <CheckCircle2
                      size={25}
                      className="text-emerald-400"
                    />

                  )}

                  <div>

                    <p className="text-xs text-slate-400">
                      Machine Risk Status
                    </p>

                    <h3 className={`mt-1 font-bold ${
                      failureDetected
                        ? "text-red-400"
                        : "text-emerald-400"
                    }`}>

                      {failureDetected
                        ? "Failure Risk Detected"
                        : "Normal Condition"}

                    </h3>

                  </div>

                </div>

              </div>


              <div className="mt-6 text-center">

                <p className="text-sm text-slate-400">
                  Failure Probability
                </p>

                <div className="mt-3 flex items-center justify-center">

                  <span className="text-5xl font-bold text-white">
                    {probability.toFixed(1)}%
                  </span>

                </div>


                <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-800">

                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      failureDetected
                        ? "bg-red-400"
                        : "bg-emerald-400"
                    }`}
                    style={{
                      width: `${probability}%`
                    }}
                  />

                </div>


                <div className="mt-2 flex justify-between text-xs text-slate-500">

                  <span>0%</span>

                  <span>100%</span>

                </div>

              </div>


              <div className="mt-6 space-y-3 border-t border-slate-800 pt-5">

                <div className="flex justify-between text-sm">

                  <span className="text-slate-400">
                    Model
                  </span>

                  <span className="font-medium text-white">
                    {diagnosis.model}
                  </span>

                </div>


                <div className="flex justify-between text-sm">

                  <span className="text-slate-400">
                    Decision Threshold
                  </span>

                  <span className="font-medium text-white">
                    {(diagnosis.threshold * 100).toFixed(0)}%
                  </span>

                </div>


                <div className="flex justify-between text-sm">

                  <span className="text-slate-400">
                    Prediction
                  </span>

                  <span className="font-medium text-white">
                    {diagnosis.prediction_label}
                  </span>

                </div>

              </div>

            </div>

          )}

        </section>

      </div>


      {/* SIMULATION NOTICE */}

      <div className="flex flex-col gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 sm:flex-row sm:items-center">

        <Radio
          size={19}
          className="shrink-0 text-amber-400"
        />

        <p className="text-xs leading-relaxed text-slate-400">

          <span className="font-semibold text-amber-400">
            Simulation Mode:
          </span>{" "}

          All four machines and their sensor measurements are simulated.
          Each machine has its own configuration and selected scenario.
          No physical machine or IoT sensor is currently connected.
          AI predictions are generated by the trained SentinelAI model.

        </p>

      </div>

    </div>

  );

}
