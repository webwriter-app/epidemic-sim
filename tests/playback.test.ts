/// <reference types="mocha" />
import "mocha/mocha.js"
import "mocha/mocha.css"
import {getMochaConfig} from "@webwriter/build/test"
import {assert} from "chai"
import "../src/widgets/webwriter-epidemic-sim"

import {cleanup, observeTestViewport, mount, until, frame, snippet, playButton, resetButton} from "./helpers"

mocha.setup(getMochaConfig())

describe("<webwriter-epidemic-sim> playback", function () {
  this.timeout(30000)
  observeTestViewport()
  afterEach(cleanup)

  it("starts by itself and advances its frames", async function () {
    const widget = await mount(snippet)
    await until(() => widget.isRunning, "running")
    const start = widget.run.frameIndex
    await until(() => widget.run.frameIndex > start + 3, "frames")
    assert.strictEqual(playButton(widget).getAttribute("aria-label"), widget.msg("Pause"))
  })

  it("pauses and resumes with the toggle button", async function () {
    const widget = await mount(snippet)
    await until(() => widget.isRunning && widget.run.frameIndex > 2, "running")
    playButton(widget).click()
    await widget.updateComplete
    assert.isFalse(widget.isRunning, "paused")
    assert.strictEqual(playButton(widget).getAttribute("aria-label"), widget.msg("Start"), "button says Start")
    const held = widget.run.frameIndex
    for (let i = 0; i < 6; i++) await frame()
    assert.strictEqual(widget.run.frameIndex, held, "no frames while paused")
    playButton(widget).click()
    await until(() => widget.run.frameIndex > held + 2, "frames after resume")
    assert.isTrue(widget.isRunning)
  })

  it("restarts the run on reset and keeps it running", async function () {
    const widget = await mount(snippet)
    await until(() => widget.run.frameIndex > 20, "some frames")
    resetButton(widget).click()
    assert.isBelow(widget.run.frameIndex, 20, "back near the start")
    assert.isTrue(widget.isRunning, "still running")
    await until(() => widget.run.frameIndex > 3, "frames after reset")
  })

  it("restarts a finished run with the toggle", async function () {
    const widget = await mount(`simulation-duration="24" population="60"`)
    await until(() => !widget.isRunning, "the run to end")
    assert.isAtLeast(widget.run.frameIndex, 24)
    playButton(widget).click()
    await until(() => widget.isRunning && widget.run.frameIndex > 0 && widget.run.frameIndex < 24, "a fresh run")
  })

  it("ends the curves at the final counts, also between two days", async function () {
    const widget = await mount(`simulation-duration="30" population="60"`)
    await until(() => !widget.isRunning, "the run to end")
    const chart = (widget as any).chartRuntime
    assert.strictEqual(widget.run.frameIndex, 30)
    assert.lengthOf(chart.infectedHistory, 3, "days 0 and 1 and the end at frame 30")
    const counts = (widget as any).run.counts
    assert.deepEqual(
      [chart.susceptibleHistory.at(-1), chart.infectedHistory.at(-1), chart.recoveredHistory.at(-1)],
      [counts.susceptible, counts.infected, counts.recovered],
    )
    assert.lengthOf(widget.historyTable().rows, 3, "the exported table ends there too")
    ;(widget as any).drawChart()
    const table = widget.shadowRoot!.querySelector<HTMLTableElement>(".chart-values table")!
    assert.isNotEmpty(table.caption!.textContent)
    assert.lengthOf(table.tBodies[0].rows, 3)
    assert.equal(table.tBodies[0].rows[2].cells[0].scope, "row")
    assert.equal(table.tBodies[0].rows[2].cells[2].textContent, String(counts.infected))
  })

  it("goes on recording when a run continues with a longer duration", async function () {
    const widget = await mount(`simulation-duration="30" population="60"`)
    await until(() => !widget.isRunning, "the run to end")
    const chart = (widget as any).chartRuntime
    widget.simulationDuration = 72
    await widget.updateComplete
    playButton(widget).click()
    await until(() => widget.run.frameIndex >= 50, "the run to go on")
    assert.isFalse(chart.epidemicEnded, "the run counts as running again")
    assert.lengthOf(chart.infectedHistory, 3, "the point between two days made way for day 2")
    await until(() => !widget.isRunning, "the longer run to end")
    assert.strictEqual(widget.run.frameIndex, 72)
    assert.lengthOf(chart.infectedHistory, 4, "one point per day up to day 3")
  })

  it("starts a new run when the population changes", async function () {
    const widget = await mount(`population="300"`)
    await until(() => widget.run.frameIndex > 60, "a few days")
    widget.population = 400
    await widget.updateComplete
    assert.strictEqual(widget.run.agents.length, 400)
    assert.isBelow(widget.run.frameIndex, 24, "the time starts again with the new population")
    assert.lengthOf((widget as any).chartRuntime.infectedHistory, 1, "the curves start at day 0")
  })

  it("runs nothing while the widget is off screen", async function () {
    const widget = await mount(snippet)
    await until(() => widget.run.frameIndex > 2, "running")
    widget.style.cssText = "position: fixed; left: -5000px; top: 0; width: 600px"
    for (let i = 0; i < 5; i++) await frame()
    const held = widget.run.frameIndex
    for (let i = 0; i < 8; i++) await frame()
    assert.strictEqual(widget.run.frameIndex, held, "no frames off screen")
    widget.style.cssText = ""
    await until(() => widget.run.frameIndex > held + 2, "frames when shown again")
  })

  it("stops for print and ends the loop on disconnect", async function () {
    const widget = await mount(snippet)
    await until(() => widget.run.frameIndex > 2, "running")
    const win = widget.ownerDocument.defaultView!
    win.dispatchEvent(new Event("beforeprint"))
    win.dispatchEvent(new Event("beforeprint"))
    await until(() => !widget.isRunning, "stop for print")
    win.dispatchEvent(new Event("afterprint"))
    await until(() => widget.isRunning, "running again")
    playButton(widget).click()
    await until(() => !widget.isRunning, "paused by the learner")
    win.dispatchEvent(new Event("beforeprint"))
    win.dispatchEvent(new Event("afterprint"))
    assert.isFalse(widget.isRunning, "a paused simulation stays paused")
    playButton(widget).click()
    await until(() => widget.isRunning, "resumed by the learner")
    const parent = widget.parentElement!
    widget.remove()
    const held = widget.run.frameIndex
    for (let i = 0; i < 6; i++) await frame()
    assert.strictEqual(widget.run.frameIndex, held, "no frames while disconnected")
    parent.append(widget)
    await until(() => widget.run.frameIndex > held + 2, "frames after reconnect")
  })
})

mocha.run()
