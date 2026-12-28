// ============================================================
// SENTINELAI - PREDICTION HISTORY
// ============================================================

import { useMemo, useState } from "react";

import { motion, AnimatePresence } from "motion/react";

import {
  Activity,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Eye,
  Filter,
  History,
  Search,
  ShieldCheck,
  Trash2,
  X,
  Zap
} from "lucide-react";


// ============================================================
// 1. DATE FORMATTER
// ============================================================

function formatDate(date) {

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Unknown date";
  }

  return parsedDate.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

}


// ============================================================
// 2. STAT CARD
// ============================================================

function HistoryStat({ label, value, icon: Icon, color }) {

  return (

    <div className="rounded-2xl border border-white/[0.07] bg-[#101A2A]/80 p-5">

      <div className="flex items-center justify-between">

        <p className="text-[10px] font-bold tracking-[0.16em] text-slate-500">
          {label}
        </p>

        <div className={`rounded-xl bg-white/[0.04] p-2 ${color}`}>
          <Icon size={19} />
        </div>

      </div>

      <h3 className="mt-4 text-3xl font-bold text-white">
        {value}
      </h3>

    </div>

  );

}


// ============================================================
// 3. PREDICTION DETAILS MODAL
// ============================================================

function PredictionDetails({ record, onClose }) {

  if (!record) return null;

  const isFailure = record.prediction === 1;

  const probability = record.failure_probability * 100;

  const sensorDetails = [
    {
      label: "Machine Type",
      value: record.input?.Type ?? "N/A"
    },
    {
      label: "Air Temperature",
      value: `${record.input?.["Air temperature [K]"] ?? "N/A"} K`
    },
    {
      label: "Process Temperature",
      value: `${record.input?.["Process temperature [K]"] ?? "N/A"} K`
    },
    {
      label: "Rotational Speed",
      value: `${record.input?.["Rotational speed [rpm]"] ?? "N/A"} RPM`
    },
    {
      label: "Torque",
      value: `${record.input?.["Torque [Nm]"] ?? "N/A"} Nm`
    },
    {
      label: "Tool Wear",
      value: `${record.input?.["Tool wear [min]"] ?? "N/A"} min`
    }
  ];

  return (

    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >

      <motion.div
        initial={{ opacity: 0, y: 25, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 15, scale: 0.96 }}
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#101A2A] shadow-2xl"
      >

        {/* HEADER */}

        <div className="flex items-center justify-between border-b border-white/[0.07] p-5">

          <div>

            <p className="text-[10px] font-bold tracking-[0.18em] text-cyan-400">
              PREDICTION DETAILS
            </p>

            <h3 className="mt-2 text-lg font-bold text-white">
              Machine Analysis
            </h3>

          </div>

          <button
            onClick={onClose}
            className="rounded-lg bg-white/[0.05] p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Close details"
          >
            <X size={18} />
          </button>

        </div>


        <div className="space-y-5 p-5">

          {/* RESULT */}

          <div className={`rounded-xl border p-4 ${
            isFailure
              ? "border-rose-400/20 bg-rose-400/[0.06]"
              : "border-emerald-400/20 bg-emerald-400/[0.06]"
          }`}>

            <div className="flex items-center gap-3">

              {isFailure
                ? <AlertTriangle size={25} className="text-rose-400" />
                : <ShieldCheck size={25} className="text-emerald-400" />
              }

              <div>

                <p className="text-xs text-slate-400">
                  Prediction Status
                </p>

                <p className={`mt-1 text-lg font-bold ${
                  isFailure ? "text-rose-400" : "text-emerald-400"
                }`}>
                  {record.prediction_label}
                </p>

              </div>

              <div className="ml-auto text-right">

                <p className="text-2xl font-bold text-white">
                  {probability.toFixed(2)}%
                </p>

                <p className="text-[10px] text-slate-500">
                  Failure probability
                </p>

              </div>

            </div>

          </div>


          {/* METADATA */}

          <div className="grid grid-cols-2 gap-3">

            <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">

              <p className="text-[10px] text-slate-500">
                Analysis Date
              </p>

              <p className="mt-2 text-xs font-medium text-white">
                {formatDate(record.createdAt)}
              </p>

            </div>

            <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">

              <p className="text-[10px] text-slate-500">
                Model
              </p>

              <p className="mt-2 text-xs font-medium text-white">
                {record.model}
              </p>

            </div>

          </div>


          {/* SENSOR DETAILS */}

          <div>

            <div className="mb-3 flex items-center gap-2">

              <Activity size={15} className="text-cyan-400" />

              <p className="text-[10px] font-bold tracking-widest text-slate-400">
                SENSOR MEASUREMENTS
              </p>

            </div>

            <div className="grid grid-cols-2 gap-2">

              {sensorDetails.map((sensor) => (

                <div
                  key={sensor.label}
                  className="rounded-lg border border-white/[0.05] bg-white/[0.02] p-3"
                >

                  <p className="text-[10px] text-slate-500">
                    {sensor.label}
                  </p>

                  <p className="mt-2 text-sm font-semibold text-slate-200">
                    {sensor.value}
                  </p>

                </div>

              ))}

            </div>

          </div>


          {/* THRESHOLD */}

          <div className="flex items-center justify-between rounded-xl border border-cyan-400/10 bg-cyan-400/[0.04] p-4">

            <div className="flex items-center gap-2">

              <Zap size={16} className="text-cyan-400" />

              <span className="text-xs text-slate-300">
                Decision Threshold
              </span>

            </div>

            <span className="font-mono text-sm font-bold text-cyan-400">
              {(record.threshold * 100).toFixed(0)}%
            </span>

          </div>

        </div>

      </motion.div>

    </motion.div>

  );

}


// ============================================================
// 4. MAIN HISTORY PAGE
// ============================================================

export default function PredictionHistory({
  history = [],
  onDelete,
  onClear
}) {

  const [search, setSearch] = useState("");

  const [filter, setFilter] = useState("all");

  const [selectedRecord, setSelectedRecord] = useState(null);


  // ----------------------------------------------------------
  // FILTER HISTORY
  // ----------------------------------------------------------

  const filteredHistory = useMemo(() => {

    return history.filter((record) => {

      const matchesFilter =
        filter === "all" ||
        (filter === "failure" && record.prediction === 1) ||
        (filter === "normal" && record.prediction === 0);

      const searchText = search.toLowerCase();

      const matchesSearch = [

        record.id,
        record.model,
        record.prediction_label,
        record.input?.Type

      ].some((value) =>
        String(value ?? "").toLowerCase().includes(searchText)
      );

      return matchesFilter && matchesSearch;

    });

  }, [history, filter, search]);


  // ----------------------------------------------------------
  // HISTORY STATISTICS
  // ----------------------------------------------------------

  const failureCount = history.filter(
    (record) => record.prediction === 1
  ).length;

  const normalCount = history.filter(
    (record) => record.prediction === 0
  ).length;


  // ----------------------------------------------------------
  // CONFIRM CLEAR HISTORY
  // ----------------------------------------------------------

  function handleClear() {

    if (history.length === 0) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete all prediction history?"
    );

    if (confirmed) {
      onClear?.();
      setSelectedRecord(null);
      setSearch("");
      setFilter("all");
    }

  }


  return (

    <div className="space-y-6">

      {/* PAGE HEADER */}

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
      >

        <div>

          <div className="mb-3 flex items-center gap-2">

            <History size={15} className="text-cyan-400" />

            <span className="text-[10px] font-bold tracking-[0.22em] text-cyan-400">
              PREDICTION RECORDS
            </span>

          </div>

          <h2 className="text-3xl font-bold tracking-tight text-white">
            Prediction History
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Review, search and manage previous machine analyses.
          </p>

        </div>


        <button
          onClick={handleClear}
          disabled={history.length === 0}
          className="flex items-center justify-center gap-2 rounded-xl border border-rose-400/15 bg-rose-400/[0.05] px-4 py-3 text-xs font-semibold text-rose-400 transition hover:bg-rose-400/10 disabled:cursor-not-allowed disabled:opacity-40"
        >

          <Trash2 size={15} />

          Clear History

        </button>

      </motion.div>


      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <HistoryStat
          label="TOTAL ANALYSES"
          value={history.length}
          icon={Activity}
          color="text-cyan-400"
        />

        <HistoryStat
          label="FAILURE DETECTED"
          value={failureCount}
          icon={AlertTriangle}
          color="text-rose-400"
        />

        <HistoryStat
          label="NORMAL PREDICTIONS"
          value={normalCount}
          icon={CheckCircle2}
          color="text-emerald-400"
        />

      </div>


      {/* HISTORY TABLE */}

      <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101A2A]/80">

        {/* TABLE HEADER */}

        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.06] p-5 lg:flex-row lg:items-center">

          <div>

            <h3 className="text-sm font-semibold text-white">
              Analysis Records
            </h3>

            <p className="mt-1 text-[11px] text-slate-500">
              {filteredHistory.length} of {history.length} records displayed
            </p>

          </div>


          <div className="flex flex-col gap-3 sm:flex-row">

            {/* SEARCH */}

            <div className="relative">

              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                type="text"
                placeholder="Search predictions..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-xl border border-white/[0.08] bg-[#091321] py-2.5 pl-10 pr-4 text-xs text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/40 sm:w-[220px]"
              />

            </div>


            {/* FILTER */}

            <div className="relative">

              <Filter
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="w-full appearance-none rounded-xl border border-white/[0.08] bg-[#091321] py-2.5 pl-9 pr-9 text-xs text-slate-300 outline-none focus:border-cyan-400/40 sm:w-[165px]"
              >

                <option value="all">All predictions</option>

                <option value="failure">Failure detected</option>

                <option value="normal">No failure</option>

              </select>

              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

            </div>

          </div>

        </div>


        {/* TABLE CONTENT */}

        {filteredHistory.length > 0 ? (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[760px] text-left">

              <thead>

                <tr className="border-b border-white/[0.06] bg-white/[0.015]">

                  <th className="px-5 py-4 text-[10px] font-bold tracking-wider text-slate-500">
                    ANALYSIS
                  </th>

                  <th className="px-5 py-4 text-[10px] font-bold tracking-wider text-slate-500">
                    MACHINE TYPE
                  </th>

                  <th className="px-5 py-4 text-[10px] font-bold tracking-wider text-slate-500">
                    PROBABILITY
                  </th>

                  <th className="px-5 py-4 text-[10px] font-bold tracking-wider text-slate-500">
                    STATUS
                  </th>

                  <th className="px-5 py-4 text-[10px] font-bold tracking-wider text-slate-500">
                    DATE
                  </th>

                  <th className="px-5 py-4 text-right text-[10px] font-bold tracking-wider text-slate-500">
                    ACTIONS
                  </th>

                </tr>

              </thead>


              <tbody>

                {filteredHistory.map((record, index) => {

                  const isFailure = record.prediction === 1;

                  return (

                    <motion.tr
                      layout
                      key={record.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.025 }}
                      className="border-b border-white/[0.045] transition hover:bg-white/[0.025]"
                    >

                      {/* ID */}

                      <td className="px-5 py-4">

                        <div className="flex items-center gap-3">

                          <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                            isFailure
                              ? "bg-rose-400/10 text-rose-400"
                              : "bg-emerald-400/10 text-emerald-400"
                          }`}>

                            {isFailure
                              ? <AlertTriangle size={17} />
                              : <CheckCircle2 size={17} />
                            }

                          </div>

                          <div>

                            <p className="text-xs font-semibold text-white">
                              Analysis #{String(index + 1).padStart(3, "0")}
                            </p>

                            <p className="mt-1 text-[10px] text-slate-600">
                              Random Forest
                            </p>

                          </div>

                        </div>

                      </td>


                      {/* TYPE */}

                      <td className="px-5 py-4">

                        <span className="rounded-md border border-white/[0.07] bg-white/[0.04] px-2.5 py-1 text-xs font-semibold text-slate-300">
                          {record.input?.Type ?? "N/A"}
                        </span>

                      </td>


                      {/* PROBABILITY */}

                      <td className="px-5 py-4">

                        <span className={`font-mono text-sm font-bold ${
                          isFailure ? "text-rose-400" : "text-emerald-400"
                        }`}>

                          {(record.failure_probability * 100).toFixed(2)}%

                        </span>

                      </td>


                      {/* STATUS */}

                      <td className="px-5 py-4">

                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          isFailure
                            ? "bg-rose-400/10 text-rose-400"
                            : "bg-emerald-400/10 text-emerald-400"
                        }`}>

                          <span className="h-1.5 w-1.5 rounded-full bg-current" />

                          {record.prediction_label}

                        </span>

                      </td>


                      {/* DATE */}

                      <td className="px-5 py-4">

                        <span className="flex items-center gap-2 text-[11px] text-slate-400">

                          <Clock3 size={13} className="text-slate-600" />

                          {formatDate(record.createdAt)}

                        </span>

                      </td>


                      {/* ACTIONS */}

                      <td className="px-5 py-4">

                        <div className="flex justify-end gap-2">

                          <button
                            onClick={() => setSelectedRecord(record)}
                            title="View details"
                            className="rounded-lg border border-white/[0.07] bg-white/[0.03] p-2 text-slate-400 transition hover:border-cyan-400/30 hover:text-cyan-400"
                          >

                            <Eye size={15} />

                          </button>


                          <button
                            onClick={() => onDelete?.(record.id)}
                            title="Delete record"
                            className="rounded-lg border border-white/[0.07] bg-white/[0.03] p-2 text-slate-500 transition hover:border-rose-400/30 hover:text-rose-400"
                          >

                            <Trash2 size={15} />

                          </button>

                        </div>

                      </td>

                    </motion.tr>

                  );

                })}

              </tbody>

            </table>

          </div>

        ) : (

          /* EMPTY STATE */

          <div className="flex flex-col items-center justify-center px-5 py-20 text-center">

            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.05] text-cyan-400">

              <History size={29} />

            </div>

            <h3 className="text-lg font-semibold text-white">

              {history.length === 0
                ? "No predictions yet"
                : "No matching records"
              }

            </h3>

            <p className="mt-2 max-w-sm text-xs leading-6 text-slate-500">

              {history.length === 0
                ? "Predictions performed through Predictive Analysis will appear here automatically."
                : "Try changing your search or selecting another filter."
              }

            </p>

          </div>

        )}

      </section>


      {/* FOOTER */}

      <div className="flex flex-col gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="flex items-center gap-2">

          <Calendar size={14} className="text-cyan-400" />

          <p className="text-[11px] text-slate-500">
            Prediction records stored locally in this browser.
          </p>

        </div>

        <p className="text-[10px] text-slate-600">
          SentinelAI · Random Forest · Threshold 0.20
        </p>

      </div>


      {/* DETAILS MODAL */}

      <AnimatePresence>

        {selectedRecord && (

          <PredictionDetails
            record={selectedRecord}
            onClose={() => setSelectedRecord(null)}
          />

        )}

      </AnimatePresence>

    </div>

  );

}