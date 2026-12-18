import type {Playback} from "@webwriter/lit/playback"
import type {ReactiveControllerHost} from "lit"

type PrintCanvases = {chart: HTMLCanvasElement | null; map: HTMLCanvasElement | null}

/**
 * Canvases can print blank, so the print view shows pictures of them. The pictures are taken when the browser
 * announces printing and dropped afterwards.
 */
export class PrintImages {
  images: {chart: string; map: string} | null = null

  private pendingSize?: MutationObserver

  constructor(
    private readonly host: HTMLElement & ReactiveControllerHost,
    private readonly callbacks: {
      playback: Playback
      getCanvases: () => PrintCanvases
      drawMap: () => void
      drawChart: () => void
    },
  ) {}

  listen(signal: AbortSignal): void {
    const win = this.host.ownerDocument.defaultView
    if (!win || signal.aborted) return
    const media = win.matchMedia("print")
    const {playback} = this.callbacks
    let announced = false
    let active = false
    let resume = false

    // A print dialog can announce printing before the media query changes.
    // Keep one snapshot and restore the original playback state when both end.
    const sync = () => {
      const printing = !signal.aborted && (announced || media.matches)
      if (active === printing) return
      active = printing
      if (printing) {
        resume = !playback.paused
        playback.pause()
        this.capture()
      } else {
        this.pendingSize?.disconnect()
        this.pendingSize = undefined
        this.images = null
        this.host.requestUpdate()
        if (resume) void playback.play()
      }
    }
    win.addEventListener("beforeprint", () => { announced = true; sync() }, {signal})
    win.addEventListener("afterprint", () => { announced = false; sync() }, {signal})
    media.addEventListener("change", sync, {signal})
    signal.addEventListener("abort", sync, {once: true})
    sync()
  }

  private capture(): void {
    const {chart, map} = this.callbacks.getCanvases()
    if (!chart || !map) {
      return
    }
    // When mounted directly in print media, Chart.js can still be waiting
    // for the panel to lay out. Leave the canvases visible until it sizes them.
    if (!chart.width || !chart.height) {
      this.pendingSize = new MutationObserver(() => {
        if (!chart.width || !chart.height) return
        this.pendingSize?.disconnect()
        this.pendingSize = undefined
        this.capture()
      })
      this.pendingSize.observe(chart, {attributeFilter: ["width", "height"]})
      return
    }
    try {
      this.callbacks.drawMap()
      this.callbacks.drawChart()
      this.images = {chart: chart.toDataURL("image/png"), map: map.toDataURL("image/png")}
    } catch {
      this.images = null
    }
    this.host.requestUpdate()
  }
}
