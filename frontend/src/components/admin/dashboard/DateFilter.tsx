"use client";

import { useEffect, useMemo, useState } from "react";

export type DateFilterMode = "DAY" | "MONTH" | "YEAR" | "RANGE" | "ALL_TIME";

export type DateFilterValue =
  | { mode: "DAY"; day: string } // YYYY-MM-DD
  | { mode: "MONTH"; month: number; year: number } // month: 1-12
  | { mode: "YEAR"; year: number }
  | { mode: "RANGE"; from: string; to: string }
  | { mode: "ALL_TIME" };

type Props = {
  value?: DateFilterValue;
  onChange: (val: DateFilterValue) => void;
  className?: string;
};

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function getTodayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = pad2(d.getMonth() + 1);
  const day = pad2(d.getDate());
  return `${y}-${m}-${day}`;
}

function getCurrentMonthYear() {
  const d = new Date();
  return { month: d.getMonth() + 1, year: d.getFullYear() };
}

export default function DateFilter({ value, onChange, className }: Props) {
  const today = useMemo(() => getTodayISO(), []);
  const current = useMemo(() => getCurrentMonthYear(), []);

  const [mode, setMode] = useState<DateFilterMode>(value?.mode || "RANGE");

  // Day
  const [day, setDay] = useState(
    value?.mode === "DAY" ? value.day : today
  );

  // Month + year
  const [month, setMonth] = useState(
    value?.mode === "MONTH" ? value.month : current.month
  );
  const [monthYear, setMonthYear] = useState(
    value?.mode === "MONTH" ? value.year : current.year
  );

  // Year only
  const [year, setYear] = useState(
    value?.mode === "YEAR" ? value.year : current.year
  );

  // Range
  const [from, setFrom] = useState(
    value?.mode === "RANGE" ? value.from : today
  );
  const [to, setTo] = useState(
    value?.mode === "RANGE" ? value.to : today
  );

  // Keep UI in sync if parent passes new value
  useEffect(() => {
    if (!value) return;

    if (value.mode) {
        setMode(value.mode);
    }

    if (value.mode === "DAY") setDay(value.day);

    if (value.mode === "MONTH") {
      setMonth(value.month);
      setMonthYear(value.year);
    }

    if (value.mode === "YEAR") setYear(value.year);

    if (value.mode === "RANGE") {
      setFrom(value.from);
      setTo(value.to);
    }
  }, [value]);

  function apply() {
    if (mode === "ALL_TIME") {
        onChange({ mode: "ALL_TIME" });
        return;
    }
    if (mode === "DAY") {
      onChange({ mode: "DAY", day });
      return;
    }
    if (mode === "MONTH") {
      onChange({ mode: "MONTH", month, year: monthYear });
      return;
    }
    if (mode === "YEAR") {
      onChange({ mode: "YEAR", year });
      return;
    }

    // RANGE validation
    if (from > to) {
      alert("From date cannot be greater than To date");
      return;
    }
    onChange({ mode: "RANGE", from, to });
  }

  function setQuickRange(days: number) {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);

    const toISO = (d: Date) => {
      const y = d.getFullYear();
      const m = pad2(d.getMonth() + 1);
      const dd = pad2(d.getDate());
      return `${y}-${m}-${dd}`;
    };

    const f = toISO(start);
    const t = toISO(end);

    setMode("RANGE");
    setFrom(f);
    setTo(t);
    onChange({ mode: "RANGE", from: f, to: t });
  }

  return (
    <div
      className={`w-full flex flex-col gap-3 p-4 ${className || ""}`}
    >
      {/* Top Row */}
      <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm font-semibold text-foreground">
            Filter by:
          </span>

          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as DateFilterMode)}
            className="border bg-background rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="RANGE">From → To</option>
            <option value="ALL_TIME">All time</option>
            <option value="DAY">Specific Day</option>
            <option value="MONTH">Month + Year</option>
            <option value="YEAR">Year</option>
          </select>

          {/* Quick Buttons */}
          <button
            type="button"
            onClick={() => {
              setMode("ALL_TIME");
              onChange({ mode: "ALL_TIME" });
            }}
            className="px-3 py-2 text-sm rounded-lg border hover:bg-accent"
          >
            All time
          </button>
          <button
            type="button"
            onClick={() => setQuickRange(7)}
            className="px-3 py-2 text-sm rounded-lg border hover:bg-accent"
          >
            Last 7 days
          </button>

          <button
            type="button"
            onClick={() => setQuickRange(30)}
            className="px-3 py-2 text-sm rounded-lg border hover:bg-accent"
          >
            Last 30 days
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("RANGE");
              setFrom(today);
              setTo(today);
              onChange({ mode: "RANGE", from: today, to: today });
            }}
            className="px-3 py-2 text-sm rounded-lg border hover:bg-accent"
          >
            Today
          </button>
        </div>

        <button
          type="button"
          onClick={apply}
          className="bg-primary text-primary-foreground px-5 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90 transition"
        >
          Apply Filter
        </button>
      </div>

      {/* Mode Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {mode === "DAY" && (
          <div className="flex flex-col gap-1">
            <label className="text-xs text-muted-foreground">Select Day</label>
            <input
              type="date"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="border bg-background rounded-lg px-3 py-2 text-sm"
            />
          </div>
        )}

        {mode === "MONTH" && (
          <>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-muted-foreground">Month</label>
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="border bg-background rounded-lg px-3 py-2 text-sm"
              >
                {Array.from({ length: 12 }).map((_, i) => (
                  <option key={i} value={i + 1}>
                    {new Date(2000, i, 1).toLocaleString("en-IN", {
                      month: "long",
                    })}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-muted-foreground">Year</label>
              <input
                type="number"
                value={monthYear}
                onChange={(e) => setMonthYear(Number(e.target.value))}
                className="border bg-background rounded-lg px-3 py-2 text-sm"
                min={2000}
                max={2100}
              />
            </div>
          </>
        )}

        {mode === "YEAR" && (
          <div className="flex flex-col gap-1">
            <label className="text-xs text-muted-foreground">Year</label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="border bg-background rounded-lg px-3 py-2 text-sm"
              min={2000}
              max={2100}
            />
          </div>
        )}

        {mode === "RANGE" && (
          <>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-muted-foreground">From</label>
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="border bg-background rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-muted-foreground">To</label>
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="border bg-background rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
