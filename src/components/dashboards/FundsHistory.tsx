import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DashboardSeriesLegend } from "./DashboardPrimitives";
import { dashboardSeriesStyle } from "@/lib/dashboardPresentation";
import { name, formatMetric } from "@/lib/fundsPresentation";
import { lineDomain, type MacroObservation } from "@/lib/macroDashboard";

export default function History({
  rows,
  metrics,
  title,
  zeroBase = false,
  expandable = true,
}: {
  rows: MacroObservation[];
  metrics: string[];
  title: string;
  zeroBase?: boolean;
  expandable?: boolean;
}) {
  const [active, setActive] = useState<MacroObservation | null>(null);
  const selectedRows = rows.filter((row) => metrics.includes(row.metric));
  const dates = [...new Set(selectedRows.map((row) => row.period_end))].sort();
  if (dates.length < 2)
    return (
      <p className="text-xs text-muted-foreground mt-4">
        Limited history: fewer than two comparable observations for {title}.
      </p>
    );
  const values = selectedRows.map((row) => row.value);
  const domain = lineDomain(zeroBase ? [...values, 0] : values);
  const low =
    !zeroBase && domain.low < 0 && values.every((value) => value >= 0)
      ? 0
      : domain.low;
  const high = domain.high;
  const start = Date.parse(dates[0]!);
  const end = Date.parse(dates[dates.length - 1]!);
  const x = (date: string) =>
    62 + ((Date.parse(date) - start) / (end - start || 1)) * 486;
  const y = (value: number) => 174 - ((value - low) / (high - low)) * 142;
  const axis = (value: number) =>
    Math.abs(value) >= 1000
      ? value.toLocaleString("en-IN", { maximumFractionDigits: 0 })
      : value.toFixed(1);
  return (
    <figure className="mt-5 min-w-0">
      <figcaption className="text-sm font-medium mb-2">{title}</figcaption>
      <p className="text-[11px] text-muted-foreground mb-2">
        {selectedRows[0]?.unit} · observed dates only ·{" "}
        {zeroBase ? "zero included" : "non-zero vertical scale"}
      </p>
      {expandable && (
        <Dialog>
          <DialogTrigger className="text-xs text-primary underline mb-2 min-h-8">
            Expand chart · {title}
          </DialogTrigger>
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              Dated observations · use the point controls or view the underlying
              data.
            </DialogDescription>
            <History
              rows={rows}
              metrics={metrics}
              title={`${title} · expanded`}
              zeroBase={zeroBase}
              expandable={false}
            />
          </DialogContent>
        </Dialog>
      )}
      <svg
        viewBox="0 0 580 224"
        role="img"
        aria-label={title}
        className="w-full h-auto"
      >
        <title>{title}</title>
        {[low, (low + high) / 2, high].map((value) => (
          <g key={value}>
            <line
              x1="62"
              x2="548"
              y1={y(value)}
              y2={y(value)}
              stroke="currentColor"
              className="text-border"
            />
            <text
              x="55"
              y={y(value) + 4}
              textAnchor="end"
              fill="currentColor"
              className="text-muted-foreground"
              fontSize="12"
            >
              {axis(value)}
            </text>
          </g>
        ))}
        {metrics.map((metric, index) => {
          const points = selectedRows
            .filter((row) => row.metric === metric)
            .sort((a, b) => a.period_end.localeCompare(b.period_end));
          return (
            <g key={metric}>
              <polyline
                fill="none"
                stroke={dashboardSeriesStyle(index).color}
                strokeDasharray={dashboardSeriesStyle(index).dash}
                strokeWidth="2.5"
                points={points
                  .map((row) => `${x(row.period_end)},${y(row.value)}`)
                  .join(" ")}
              />
              {points.map((row) => (
                <circle
                  key={row.period_end}
                  cx={x(row.period_end)}
                  cy={y(row.value)}
                  r="3.5"
                  fill={dashboardSeriesStyle(index).color}
                  role="button"
                  tabIndex={0}
                  aria-label={`${name(metric)} · ${row.period_label}: ${formatMetric(row)}`}
                  onClick={() => setActive(row)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setActive(row);
                    }
                  }}
                >
                  <title>{`${name(metric)} · ${row.period_label}: ${formatMetric(row)}`}</title>
                </circle>
              ))}
            </g>
          );
        })}
        <text
          x="62"
          y="207"
          fontSize="12"
          fill="currentColor"
          className="text-muted-foreground"
        >
          {dates[0]}
        </text>
        <text
          x="548"
          y="207"
          fontSize="12"
          textAnchor="end"
          fill="currentColor"
          className="text-muted-foreground"
        >
          {dates[dates.length - 1]}
        </text>
      </svg>
      <div
        className="flex gap-2 overflow-x-auto py-2"
        aria-label={`${title} observation points`}
      >
        {selectedRows.map((row) => (
          <button
            key={`${row.metric}-${row.period_end}`}
            type="button"
            onClick={() => setActive(row)}
            className="shrink-0 text-[11px] px-2 py-2 border border-border rounded-md focus-visible:outline-primary"
            aria-label={`${name(row.metric)} · ${row.period_label}`}
          >
            {name(row.metric)} · {row.period_label}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="text-xs mt-2">
        {active
          ? `${name(active.metric)} · ${active.period_label}: ${formatMetric(active)}`
          : "Select a dated observation to inspect its value."}
      </p>
      <DashboardSeriesLegend
        items={metrics.map((metric) => ({ key: metric, label: name(metric) }))}
      />
    </figure>
  );
}
