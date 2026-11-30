<!-- webwriter:metadata:start -->
# Epidemic Sim (`@webwriter/epidemic-sim@2.1.2`)
[License: MIT](LICENSE) · Version 2.1.2 · `npm install @webwriter/epidemic-sim`

Model how diseases spread through populations and explore intervention effects.
<!-- webwriter:metadata:end -->

<!-- webwriter:manual:start -->
## Authoring

For a comparison task, either let learners change settings themselves (`allow-…-control`) or place several widgets with different fixed settings.

**Values.** Write durations as days × 24 (5 days = `120`, 2 weeks = `336`) and probabilities as decimals (`0.06` is 6 %). Values outside a setting's range are clamped; values between its steps are kept (`incubation-duration="48"` is 2 days). Booleans are on when present, whatever their value (even `"false"`); leave them out for off.

**Learner controls.** The quarantine, hotspot and community sliders appear only while their feature is on, so also allow its switch (`allow-quarantine-enabled-control` …) or turn the feature on. Give a learner-controlled value as a multiple of its step (e.g. `recovery-duration="240"`, not `250`), or the slider snaps it. Task texts may ask only for values the sliders reach: the incubation, recovery, quarantine and hotspot-stay sliders move in 1.25-day steps (shown as e.g. "6.25 d"), so of whole days only 5, 10, 15 … can be set (immunity: 2.5-day steps, simulation duration: whole days); probability sliders stop at their minimum (1 % for `quarantine-probability`), so "no quarantine" means the switch off.

**Disease course.** In `seir` and `seird` a person who catches the disease is exposed (not contagious) for `incubation-duration`, then contagious for `recovery-duration`, so the illness lasts their sum. Quarantine begins at exposure, before the person is contagious, and `quarantine-duration` counts from exposure, not from the start of the contagious phase; describe it that way on the page.

**What learners see.** People are dots colored by state (susceptible light blue, exposed orange, infected red orange, recovered green, dead grey); the quarantine is an orange box labelled "Quarantine", hotspots are squares outlined in the accent color. The chart has one line per compartment of the model over days (Susceptible, Exposed, Infected, Recovered, Dead); people in quarantine stay counted in their compartment. The insights panel lists R0 (approx), the current counts, peak infected and peak time. The sidebar groups the allowed controls under Model, General, Quarantine, Hotspots and Communities, with a feature's switch in its heading and each slider named after its setting ("Quarantine probability"), its value in % or days. Changed settings act on the running simulation at once; only `population` and `model-type` restart it. For a fair comparison, tell learners to press "Reset simulation" after a change and to save each run as a snapshot (chart context menu) to compare in the snapshots gallery. Everything works with mouse, touch and keyboard; below 640 px the controls move under the map, and curves and map print as pictures.

**Predefined hotspots.** Set `hotspots-enabled` and add the data block, for example `<script type="application/json" slot="data">{"version": 1, "hotspots": [{"id": 0, "rect": {"x": 60, "y": 60, "width": 60, "height": 60}}]}</script>`. Task texts can name hotspots by their map labels (H1, H2 …), e.g. "H1 is the market".

**Calibration.** Turn the real incubation and infectious periods into frames and use the infection fatality rate as `mortality-probability`. `infection-probability`, `infection-radius`, `speed` and `population` set how fast it spreads; the Corona Verlauf snippet's values (`0.06`, `11`, `1.6`, `800`, 10 infectious days) give an R0 of about 3. The defaults (`0.2`, `10`) spread much faster: with 240 to 400 people and 7 to 10 infectious days nearly everyone is infected within 5 weeks, so measures show less (turning three hotspots off lowered the peak only from about 210 to 180 of 240 people, against 170 to 100 with `0.06` and `11`). Start from the snippet's values unless the task wants a very contagious disease. Model contact reduction with a lower `speed` or `infection-radius`. Interventions stretch a wave: with the snippet's values, the baseline ends after about 50 days, single measures after 60 to 120 and strong ones (`quarantine-probability` 1, `speed` 0.2) after up to about 300. So when learners compare measures, set `simulation-duration` to its maximum `8544` (356 days), as the snippet does; runs stop by themselves when the infection dies out.

**Comparing runs.** Compare peak infected, peak time and deaths rather than R0: the insights' R0 is estimated from the rising days of the infected curve and changes little between measures (with the snippet's values, about 3.1 without measures and still 2.5 to 3 for strongly flattened runs). Quarantine also crowds the others into 436 of the 600 map units: with 1 % isolated the snippet peaks at about 590 of 800 people instead of 520 without quarantine, and below about 40 % isolated, quarantine can look worse than none. For a fair baseline, keep `quarantine-enabled` on and compare `quarantine-probability` from `0.01` up, or tell learners about this effect.

**Linking.** Give the widget an `id` to connect other widgets to its signals, for example a chart to `#sim[history]`. The curves export as CSV or a table. Parameter files (`.json`) use the property names, e.g. `{"modelType": "seir", "incubationDuration": 120}`; an import checks every value first and changes nothing when one is invalid.

**Limitations.** Runs are random; small populations give noisy curves. 1 % of the people (1 to 3) start infected; this cannot be set. Time is coarse: the shortest hotspot stay is 30 frames (1.25 days). No vaccination, age groups, custom compartments or hotspot names.
<!-- webwriter:manual:end -->

<!-- webwriter:reference:start -->
## Usage
Each widget is a custom element with a script. From a CDN:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@webwriter/epidemic-sim/dist/widgets/webwriter-epidemic-sim.js"></script>
<webwriter-epidemic-sim></webwriter-epidemic-sim>
```

With a bundler, run `npm install @webwriter/epidemic-sim` and import `@webwriter/epidemic-sim/widgets/webwriter-epidemic-sim.js`.

## `WebwriterEpidemicSim` (`<webwriter-epidemic-sim>`)

Agent-based epidemic simulation: people are dots that move on a 600 × 360 map and infect each other within a
radius, while a live chart plots the compartments of the chosen model (SIR, SIRS, SEIR, SIRD or SEIRD). Use it to
explore how a disease spreads and what quarantine, hotspots (places where people gather) or communities change.
Configure it with attributes; its only, optional child is the data block with predefined hotspots. Durations are
in frames (24 frames = 1 day), probabilities are decimals. Learners see the map, the chart and their buttons (run,
reset, snapshots, insights, fullscreen), and a sidebar control only for each setting that an `allow-…-control`
attribute gives them. The run starts by itself and is random, so curves differ between runs.

| Name (Attribute Name) | Type | Description | Default |
| :-- | :-- | :-- | :-- |
| `modelType` (`model-type`) | `"sir" \| "sirs" \| "seir" \| "sird" \| "seird"` | Compartment model: `sir`; `sirs` (immunity wears off, so waves recur); `seir` (a non-infectious exposed phase comes first); `sird` (some infected die); `seird` (both). Unknown values give `sir`. Changing it restarts the run. | `"sir"` |
| `incubationDuration` (`incubation-duration`) | `number` | Only `seir` and `seird`: frames (24 = 1 day) that an exposed person stays non-infectious before turning infected. Learners' slider moves in 1.25-day steps. From 30 to 1200. Steps of 30. | `120` |
| `immunityDuration` (`immunity-duration`) | `number` | Only `sirs`: frames (24 = 1 day) that a recovered person stays immune before becoming susceptible again. Learners' slider moves in 2.5-day steps. From 120 to 4800. Steps of 60. | `1200` |
| `mortalityProbability` (`mortality-probability`) | `number` | Only `sird` and `seird`: chance (decimal) that an infected person dies instead of recovering when the infectious period ends. From 0.001 to 0.5. Steps of 0.001. | `0.02` |
| `population` | `number` | Number of people (dots) on the map; 1 % of them, at least 1 and at most 3 (3 from 300 people up), start infected. Changing it restarts the run. From 50 to 800. Steps of 10. | `240` |
| `speed` | `number` | How far each person moves per frame, in map units (the map is 600 × 360). Lower values mean fewer contacts. From 0.2 to 4. Steps of 0.1. | `1.6` |
| `infectionRadius` (`infection-radius`) | `number` | Distance in map units within which an infected person can infect a susceptible one; closer contacts are likelier. From 4 to 40. Steps of 1. | `10` |
| `infectionProbability` (`infection-probability`) | `number` | Chance per frame that an infected person infects a susceptible one within `infection-radius`, falling with distance to 15 % of this value at the edge; not a daily rate. At most 2 new infections per person and frame. From 0.01 to 1. Steps of 0.01. | `0.2` |
| `recoveryDuration` (`recovery-duration`) | `number` | Frames (24 = 1 day) that a person stays infectious before recovering, or in `sird` and `seird` possibly dying. Learners' slider moves in 1.25-day steps. From 60 to 2400. Steps of 30. | `600` |
| `simulationDuration` (`simulation-duration`) | `number` | Frames (24 = 1 day) after which the run stops at the latest; it stops earlier once the infection has died out. Interventions make waves last longer than the default 60 days, so set the maximum `8544` when the task compares them. From 24 to 8544. Steps of 24. | `1440` |
| `quarantineEnabled` (`quarantine-enabled`) | `boolean` | Turns quarantine on: an orange box at the top right of the map. Newly infected people (in `seir` and `seird`: newly exposed) go there with `quarantine-probability` and infect nobody while inside. The others then move in 436 × 360 map units instead of 600 × 360, about 1.4 times as crowded, which speeds up the spread. | - |
| `quarantineProbability` (`quarantine-probability`) | `number` | Chance that a newly infected (or exposed) person goes to quarantine. Only with `quarantine-enabled`. From 0.01 to 1. Steps of 0.01. | `0.7` |
| `quarantineDuration` (`quarantine-duration`) | `number` | Frames (24 = 1 day) that a person stays in quarantine, counted from infection (in `seir` and `seird` from exposure). Shorter than incubation plus recovery, people come back still infectious. Only with `quarantine-enabled`. Learners' slider moves in 1.25-day steps, so of whole days only 5, 10, 15 … can be set. From 30 to 2400. Steps of 30. | `450` |
| `hotspotsEnabled` (`hotspots-enabled`) | `boolean` | Turns hotspots on: places such as shops or schools where people gather. They act only once hotspots exist, placed on the map or listed in the data block. | - |
| `hotspotVisitProbability` (`hotspot-visit-probability`) | `number` | Chance per frame that a person starts a visit to a hotspot; nearer hotspots are likelier and full ones are skipped. From 0.001 to 0.2. Steps of 0.001. | `0.02` |
| `hotspotStayDuration` (`hotspot-stay-duration`) | `number` | Frames (24 = 1 day) that a person stays inside a hotspot once there. Learners' slider moves in 1.25-day steps. From 30 to 1800. Steps of 30. | `240` |
| `hotspotMaxAgents` (`hotspot-max-agents`) | `number` | Most people one hotspot holds at a time. From 1 to 120. Steps of 1. | `30` |
| `hotspotSize` (`hotspot-size`) | `number` | Side in map units of newly placed square hotspots; hotspots already on the map keep their size. From 30 to 130. Steps of 2. | `56` |
| `communitiesEnabled` (`communities-enabled`) | `boolean` | Splits the map into 3 × 3 communities: people stay in their cell, infect only people there and visit only its hotspots; they move to another cell with `community-leave-probability`. | - |
| `communityLeaveProbability` (`community-leave-probability`) | `number` | Chance per frame that a person moves to another community. Only with `communities-enabled`. From 0.0001 to 0.01. Steps of 0.0001. | `0.0004` |
| `allowModelTypeControl` (`allow-model-type-control`) | `boolean` | Learners get a menu to switch `model-type`; switching restarts the run. | - |
| `allowIncubationDurationControl` (`allow-incubation-duration-control`) | `boolean` | Learners get a slider for `incubation-duration`, shown only with model `seir` or `seird`. | - |
| `allowImmunityDurationControl` (`allow-immunity-duration-control`) | `boolean` | Learners get a slider for `immunity-duration`, shown only with model `sirs`. | - |
| `allowMortalityProbabilityControl` (`allow-mortality-probability-control`) | `boolean` | Learners get a slider for `mortality-probability`, shown only with model `sird` or `seird`. | - |
| `allowPopulationControl` (`allow-population-control`) | `boolean` | Learners get a slider for `population`; changing it restarts the run. | - |
| `allowSpeedControl` (`allow-speed-control`) | `boolean` | Learners get a slider for `speed`. | - |
| `allowInfectionRadiusControl` (`allow-infection-radius-control`) | `boolean` | Learners get a slider for `infection-radius`. | - |
| `allowInfectionProbabilityControl` (`allow-infection-probability-control`) | `boolean` | Learners get a slider for `infection-probability`. | - |
| `allowRecoveryDurationControl` (`allow-recovery-duration-control`) | `boolean` | Learners get a slider for `recovery-duration`. | - |
| `allowSimulationDurationControl` (`allow-simulation-duration-control`) | `boolean` | Learners get a slider for `simulation-duration`. | - |
| `allowQuarantineEnabledControl` (`allow-quarantine-enabled-control`) | `boolean` | Learners get a switch that turns quarantine on and off; the allowed quarantine sliders appear while it is on. | - |
| `allowHotspotsEnabledControl` (`allow-hotspots-enabled-control`) | `boolean` | Learners get a hotspots switch and can place, move, resize and delete hotspots on the map. | - |
| `allowCommunitiesEnabledControl` (`allow-communities-enabled-control`) | `boolean` | Learners get a switch that turns communities on and off. | - |
| `allowQuarantineProbabilityControl` (`allow-quarantine-probability-control`) | `boolean` | Learners get a slider for `quarantine-probability`, shown only while quarantine is on. | - |
| `allowQuarantineDurationControl` (`allow-quarantine-duration-control`) | `boolean` | Learners get a slider for `quarantine-duration`, shown only while quarantine is on. | - |
| `allowHotspotVisitProbabilityControl` (`allow-hotspot-visit-probability-control`) | `boolean` | Learners get a slider for `hotspot-visit-probability`, shown only while hotspots are on. | - |
| `allowHotspotStayDurationControl` (`allow-hotspot-stay-duration-control`) | `boolean` | Learners get a slider for `hotspot-stay-duration`, shown only while hotspots are on. | - |
| `allowHotspotMaxAgentsControl` (`allow-hotspot-max-agents-control`) | `boolean` | Learners get a slider for `hotspot-max-agents`, shown only while hotspots are on. | - |
| `allowHotspotSizeControl` (`allow-hotspot-size-control`) | `boolean` | Learners get a slider for `hotspot-size`, shown only while hotspots are on. | - |
| `allowCommunityLeaveProbabilityControl` (`allow-community-leave-probability-control`) | `boolean` | Learners get a slider for `community-leave-probability`, shown only while communities are on. | - |

**Data block:** Predefined hotspots, and the snapshots that learners save, which the widget writes.

<details>
<summary>JSON Schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://cdn.jsdelivr.net/npm/@webwriter/epidemic-sim@2/schemas/state.schema.json",
  "title": "Epidemic simulation data",
  "description": "The widget's data block, `<script type=\"application/json\" slot=\"data\">`: predefined hotspots and the snapshots that learners save. A block without `version` 1 or a `hotspots` array is ignored as a whole, and entries that lack a required field are skipped. The widget rewrites the block when hotspots or snapshots change, keeping only the keys below. Authors write `version` and `hotspots`; the widget writes the rest.",
  "type": "object",
  "required": [
    "version",
    "hotspots"
  ],
  "properties": {
    "version": {
      "description": "Format version; always 1.",
      "const": 1
    },
    "hotspots": {
      "description": "The hotspots on the map, places where people gather. They act only with `hotspots-enabled`. The map labels them H1, H2 … in array order (with `communities-enabled`, C1 … by community), so task texts can name them.",
      "type": "array",
      "items": {
        "$ref": "#/$defs/hotspot"
      }
    },
    "nextHotspotId": {
      "description": "Id for the next hotspot placed on the map. Written by the widget; it is raised to at least the largest hotspot id plus 1.",
      "type": "number"
    },
    "snapshots": {
      "description": "Runs that learners saved for the snapshot gallery. Written by the widget; leave it out when authoring.",
      "type": "array",
      "items": {
        "$ref": "#/$defs/snapshot"
      }
    },
    "nextSnapshotId": {
      "description": "Number of the next snapshot (`snapshot-<n>`). Written by the widget; it is raised above the largest number in use.",
      "type": "number"
    }
  },
  "$defs": {
    "hotspot": {
      "description": "A square or rectangular place where people gather.",
      "type": "object",
      "required": [
        "id",
        "rect"
      ],
      "properties": {
        "id": {
          "description": "Identifies the hotspot; unique among the hotspots. The widget numbers new ones 0, 1, 2 …",
          "type": "number"
        },
        "rect": {
          "description": "Position and size in map units (the map is 600 × 360). When used, the sides are clamped to 30–130 and the rectangle is moved inside the map; with `quarantine-enabled` the people's area ends at x = 436, so keep `x + width` at most 436.",
          "type": "object",
          "required": [
            "x",
            "y",
            "width",
            "height"
          ],
          "properties": {
            "x": {
              "description": "Left edge in map units, from 0.",
              "type": "number"
            },
            "y": {
              "description": "Top edge in map units, from 0.",
              "type": "number"
            },
            "width": {
              "description": "Width in map units.",
              "type": "number"
            },
            "height": {
              "description": "Height in map units.",
              "type": "number"
            }
          }
        },
        "communityId": {
          "description": "Community cell (0–8, row by row) of the hotspot, or null. Written by the widget; it always follows from the position when used.",
          "type": [
            "number",
            "null"
          ]
        }
      },
      "examples": [
        {
          "id": 0,
          "rect": {
            "x": 270,
            "y": 150,
            "width": 60,
            "height": 60
          }
        }
      ]
    },
    "snapshot": {
      "description": "A saved run: its settings, final counts and curves (one value per day).",
      "type": "object",
      "required": [
        "id",
        "label",
        "createdAt",
        "config",
        "frameIndex",
        "susceptibleHistory",
        "infectedHistory"
      ],
      "properties": {
        "id": {
          "description": "Identifier, `snapshot-<n>`.",
          "type": "string"
        },
        "label": {
          "description": "Name shown in the gallery and used for downloads.",
          "type": "string"
        },
        "createdAt": {
          "description": "When it was saved, in milliseconds since 1970 (UTC).",
          "type": "number"
        },
        "estimatedR0": {
          "description": "R0 estimated from the curves, or null.",
          "type": [
            "number",
            "null"
          ]
        },
        "config": {
          "description": "The settings of the run by property name, as in a parameter file (`modelType`, `population` …, plus `hotspotCount`). The gallery shows the required ones.",
          "type": "object",
          "required": [
            "modelType",
            "population",
            "speed",
            "infectionProbability",
            "recoveryDuration"
          ],
          "properties": {
            "modelType": {
              "description": "Compartment model; picks the curves.",
              "enum": [
                "sir",
                "sirs",
                "seir",
                "sird",
                "seird"
              ]
            },
            "population": {
              "description": "Number of people; the chart's y-axis maximum.",
              "type": "number"
            },
            "speed": {
              "description": "Movement per frame in map units.",
              "type": "number"
            },
            "infectionProbability": {
              "description": "Chance of infection per frame and contact.",
              "type": "number"
            },
            "recoveryDuration": {
              "description": "Infectious period in frames (24 = 1 day).",
              "type": "number"
            }
          }
        },
        "frameIndex": {
          "description": "Frames run when it was saved (24 = 1 day).",
          "type": "number"
        },
        "epidemicEnded": {
          "description": "Whether the run was over.",
          "type": "boolean"
        },
        "susceptibleCount": {
          "description": "Susceptible people when saved; default 0.",
          "type": "number"
        },
        "exposedCount": {
          "description": "Exposed people when saved; default 0.",
          "type": "number"
        },
        "infectedCount": {
          "description": "Infected people when saved; default 0.",
          "type": "number"
        },
        "recoveredCount": {
          "description": "Recovered people when saved; default 0.",
          "type": "number"
        },
        "deadCount": {
          "description": "Dead people when saved; default 0.",
          "type": "number"
        },
        "susceptibleHistory": {
          "description": "Susceptible people per day, from day 0.",
          "type": "array",
          "items": {
            "type": "number"
          }
        },
        "exposedHistory": {
          "description": "Exposed people per day; used by `seir` and `seird`.",
          "type": "array",
          "items": {
            "type": "number"
          }
        },
        "infectedHistory": {
          "description": "Infected people per day.",
          "type": "array",
          "items": {
            "type": "number"
          }
        },
        "recoveredHistory": {
          "description": "Recovered people per day.",
          "type": "array",
          "items": {
            "type": "number"
          }
        },
        "deadHistory": {
          "description": "Dead people per day; used by `sird` and `seird`.",
          "type": "array",
          "items": {
            "type": "number"
          }
        },
        "userHotspots": {
          "description": "The hotspots of the run.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/hotspot"
          }
        }
      }
    }
  },
  "examples": [
    {
      "version": 1,
      "hotspots": [
        {
          "id": 0,
          "rect": {
            "x": 60,
            "y": 60,
            "width": 60,
            "height": 60
          }
        },
        {
          "id": 1,
          "rect": {
            "x": 300,
            "y": 220,
            "width": 80,
            "height": 80
          }
        }
      ]
    }
  ]
}
```

</details>

**Signals:**
- `infected` (number): Number of people infected right now; in `seir` and `seird` the exposed are not counted.
- `history` (table): The curves of the current run: a day column (0, 1, 2 …) and one column per compartment of the model, headed in the widget's language, one row per day; the last row holds the final counts. It starts again when the run restarts.
- `ended` (boolean): True once the run is over: no one is exposed or infected any more (in `sirs`, no one is immune either) or `simulation-duration` is reached.

**Properties:**
- `signals`: The published signals, as `static signals` declares them.

**Events:**
- `optionschange`: Bubbles when `model-type` changes, so that the editor shows the settings of the new model.

**CSS parts:**
- `chart`: The card around the curves.
- `map`: The card around the simulation map.

**CSS properties:**
- `--ww-theme-accent-1`: Color of the hotspots, the placing tool and the map's focus ring; default `#7c3aed`.
- `--ww-text-color`: Text color; default `#1a1a1a`.
- `--ww-font-family`: Font of the texts; default the system UI font.

**Methods:**
- `historyTable()`: The curves of the current run as `{columns, rows}`: a day column and one column per compartment, one row per day.
- `clearSnapshots()`: Deletes all saved snapshots from the data block; authors find it as an action in the options panel.
- `removeHotspots()`: Removes all hotspots from the map and the data block; authors find it as an action in the options panel.
- `parameterValues()`: The current settings by property name (`modelType`, `population` …), the values that the `.json` export holds.

**Editing config:** `label: Epidemic Sim` · `importFormats: .json` · `exportFormats: text/csv, .json`

## Examples
Markup from the package's snippets: the most complete example of each widget variant, and one from each snippet. `…` marks a data URL shortened to its media type. Copy the structure and attribute encoding, then replace the content.

<details>
<summary>Corona Verlauf: <code>&lt;webwriter-epidemic-sim&gt;</code></summary>

```html
<webwriter-epidemic-sim model-type="seird" incubation-duration="120" recovery-duration="240" mortality-probability="0.01" population="800" speed="1.6" infection-radius="11" infection-probability="0.06" simulation-duration="8544" quarantine-probability="0.7" quarantine-duration="240" allow-speed-control="" allow-infection-probability-control="" allow-quarantine-enabled-control="" allow-quarantine-probability-control="" allow-quarantine-duration-control="" allow-hotspots-enabled-control="" allow-communities-enabled-control=""></webwriter-epidemic-sim>
```

</details>

## Snippets
Examples and templates that WebWriter inserts as they are: Corona Verlauf (`@webwriter/epidemic-sim/snippets/corona-verlauf.html`).

*Attributes configure a widget in HTML; properties, methods and events are its JavaScript API. Signals are values a widget publishes; a widget with an id publishes them as `#id[signal]`, which another widget's effect attribute reads. Editing config describes how [WebWriter](https://webwriter.app) treats the widget.*
<!-- webwriter:reference:end -->

---
*Generated with @webwriter/build@1.16.0*
