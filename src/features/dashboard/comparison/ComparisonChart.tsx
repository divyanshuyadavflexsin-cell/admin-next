"use client";

import { Download } from "lucide-react";
import { useMemo, useState } from "react";
import { ApexChart, useChartColors } from "@/shared/charts/ApexChart";
import { exportChart, type ChartFormat } from "@/shared/charts/exportChart";
import { Field } from "@/shared/forms/Field";
import { notify } from "@/shared/notify/notifier";
import { Button } from "@/shared/ui/Button";
import { NativeSelect } from "@/shared/ui/NativeSelect";
import { comparisonChart, comparisonCsvRows, formatMetric, isMoney } from "./chartData";
import type { ComparisonResult, MetricKey } from "./types";

const CHART_ID = "salesComparisonChart";
const FORMATS: ChartFormat[] = ["svg", "png", "pdf", "csv"];
const TYPES = [
  { value: "line", label: "Line Chart" },
  { value: "bar", label: "Bar Chart" },
  { value: "area", label: "Area Chart" },
  { value: "scatter", label: "Scatter Chart" },
] as const;
type ChartType = (typeof TYPES)[number]["value"];

/** The result of a comparison: pick the metric and the kind of chart, see the totals, and download it. */
export function ComparisonChart({ result }: { result: ComparisonResult }) {
  const colors = useChartColors();
  const [metric, setMetric] = useState<MetricKey>("total_sales");
  const [type, setType] = useState<ChartType>("line");
  const data = useMemo(() => comparisonChart(result, metric), [result, metric]);
  const label = result.metrics.find((m) => m.value === metric)?.label ?? metric;
  const byMonth = result.granularity === "month";
  // A scatter chart needs a number for each point on the horizontal axis (its position).
  const series =
    type === "scatter"
      ? data.series.map((s) => ({ ...s, data: s.data.map((v, i) => [i + 1, v]) }))
      : data.series;
  const download = (format: ChartFormat) =>
    exportChart(CHART_ID, format, "sales-comparison", comparisonCsvRows(result)).catch((e: Error) =>
      notify.error(e.message),
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Select Metric">
            <NativeSelect
              value={metric}
              onChange={(e) => setMetric(e.target.value as MetricKey)}
              className="w-60"
            >
              {result.metrics.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field label="Chart Type">
            <NativeSelect
              value={type}
              onChange={(e) => setType(e.target.value as ChartType)}
              className="w-48"
            >
              {TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </div>
        <div className="flex flex-wrap gap-2">
          {FORMATS.map((format) => (
            <Button key={format} size="sm" variant="outline" onClick={() => download(format)}>
              <Download className="size-4" aria-hidden /> {format.toUpperCase()}
            </Button>
          ))}
        </div>
      </div>

      <ul className="flex flex-wrap gap-x-8 gap-y-1 text-sm" aria-label={`${label} totals`}>
        {result.periods.map((p) => (
          <li key={p.index}>
            <span className="text-muted">
              Period {p.index} ({p.from} to {p.to}):
            </span>{" "}
            <strong>{formatMetric(metric, p.totals[metric])}</strong>
          </li>
        ))}
      </ul>

      <ApexChart
        id={CHART_ID}
        key={type}
        type={type}
        label={`${label}: ${result.periods.length === 1 ? "one period" : "two periods compared"}`}
        series={series}
        options={{
          colors: [colors.primary, colors.warning],
          stroke: { curve: "smooth", width: type === "bar" || type === "scatter" ? 0 : 3 },
          dataLabels: { enabled: false },
          legend: { position: "bottom" },
          plotOptions: { bar: { columnWidth: "55%", borderRadius: 3 } },
          xaxis:
            type === "scatter"
              ? {
                  type: "numeric",
                  tickAmount: Math.min(data.categories.length, 12),
                  title: { text: byMonth ? "Month" : "Day" },
                }
              : { categories: data.categories, title: { text: byMonth ? "Month" : "Day" } },
          yaxis: {
            title: { text: label },
            labels: {
              formatter: (v: number) =>
                isMoney(metric)
                  ? `$${Math.round(v).toLocaleString("en-US")}`
                  : String(Math.round(v)),
            },
          },
          tooltip: { y: { formatter: (v: number) => formatMetric(metric, v) } },
        }}
      />
    </div>
  );
}
