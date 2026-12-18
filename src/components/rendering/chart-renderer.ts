import {html, nothing, render} from "lit"
import { sourceMsg } from "../../../localization/localizer";
import type { MsgFn } from "@lit/localize";
import {CategoryScale, Chart, LineController, LineElement, LinearScale, Legend, PointElement, Tooltip} from "chart.js"

Chart.register(CategoryScale, LinearScale, LineController, LineElement, PointElement, Legend, Tooltip)

export interface ChartSeries {
  label: string
  values: number[]
  color: string
  dash?: number[]
  lineWidth?: number
}

/** Expose the same days and visible curves as the plot, including after a legend toggle. */
function renderValues(chart: Chart<"line", number[], string>) {
  const target = chart.canvas.parentElement?.querySelector<HTMLElement>(".chart-values")
  if (!target) return
  const lines = chart.data.datasets.filter((_, index) => chart.isDatasetVisible(index))
  const days = chart.data.labels ?? []
  const scale = chart.options.scales?.x
  const title = scale?.title?.text
  render(!lines.length || !days.length ? nothing : html`
    <table>
      <caption>${chart.canvas.getAttribute("aria-label")}</caption>
      <thead><tr><th scope="col">${title}</th>${lines.map(line => html`<th scope="col">${line.label}</th>`)}</tr></thead>
      <tbody>${days.map((day, i) => html`<tr>
        <th scope="row">${day}</th>${lines.map(line => html`<td>${line.data[i] ?? ""}</td>`)}
      </tr>`)}</tbody>
    </table>`, target)
}

export function drawChart(
  canvas: HTMLCanvasElement,
  population: number,
  series: ChartSeries[],
  options?: {showLegend?: boolean; labels?: string[]; xAxisTitle?: string}, msg: MsgFn = sourceMsg
): void {
  const longestSeriesLength = getLongestSeriesLength(series)
  const labels = options?.labels ?? Array.from({length: longestSeriesLength}, (_, index) => String(index))
  const showLegend = options?.showLegend ?? true

  let chart = Chart.getChart(canvas) as Chart<"line", number[], string> | undefined
  if (!chart) {
    const parent = canvas.parentElement
    chart = new Chart(canvas, {
      type: "line",
      plugins: [{id: "epidemic-values", afterUpdate: chart => renderValues(chart as Chart<"line", number[], string>)}],
      data: {
        labels,
        datasets: [],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            display: true,
            grid: {
              color: "#e2e8ef",
            },
            ticks: {
              display: true,
              autoSkip: true,
              maxTicksLimit: 10,
            },
            title: {
              display: true,
              text: options?.xAxisTitle ?? msg("Time (days)"),
            },
          },
          y: {
            min: 0,
            max: Math.max(1, population),
            grid: {
              color: "#e2e8ef",
            },
            ticks: {
              precision: 0,
            },
          },
        },
        plugins: {
          legend: {
            display: showLegend,
            position: "top",
          },
          tooltip: {
            mode: "index",
            intersect: false,
          },
        },
        interaction: {
          mode: "nearest",
          intersect: false,
        },
        elements: {
          line: {
            borderWidth: 2,
            tension: 0.15,
          },
          point: {
            radius: 0,
            hitRadius: 6,
            hoverRadius: 3,
          },
        },
      },
    })
    if (parent) {
      chart.resize()
    }
  }

  chart.data.labels = labels
  chart.data.datasets = series.map((entry) => ({
    label: entry.label,
    data: [...entry.values],
    borderColor: entry.color,
    backgroundColor: entry.color,
    pointBackgroundColor: entry.color,
    pointBorderColor: entry.color,
    borderDash: entry.dash ?? [],
    borderWidth: entry.lineWidth ?? 2,
    fill: false,
    spanGaps: true,
  }))

  const yScale = chart.options.scales?.y
  if (yScale) {
    yScale.max = Math.max(1, population)
  }
  if (chart.options.plugins?.legend) {
    chart.options.plugins.legend.display = showLegend
  }
  const xScale = chart.options.scales?.x
  if (xScale?.title) {
    xScale.title.text = options?.xAxisTitle ?? msg("Time (days)")
  }

  chart.update("none")
}

export function destroyChart(canvas: HTMLCanvasElement | null): void {
  if (!canvas) {
    return
  }
  Chart.getChart(canvas)?.destroy()
}

export function resetChart(canvas: HTMLCanvasElement | null): void {
  destroyChart(canvas)
}

function getLongestSeriesLength(series: ChartSeries[]): number {
  let maxLength = 0
  for (let i = 0; i < series.length; i += 1) {
    maxLength = Math.max(maxLength, series[i].values.length)
  }
  return maxLength
}
