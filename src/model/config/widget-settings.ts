import type {MsgFn} from "@lit/localize"
import type {OptionDeclaration, Options} from "@webwriter/lit"

// What a label function needs of the widget: its catalog.
type Host = {msg: MsgFn}

const LABELS = {
  modelType: (widget: Host) => widget.msg("Model type"),
  incubationDuration: (widget: Host) => widget.msg("Incubation duration"),
  immunityDuration: (widget: Host) => widget.msg("Immunity duration"),
  mortalityProbability: (widget: Host) => widget.msg("Mortality probability"),
  population: (widget: Host) => widget.msg("Population"),
  speed: (widget: Host) => widget.msg("Speed"),
  infectionRadius: (widget: Host) => widget.msg("Infection radius"),
  infectionProbability: (widget: Host) => widget.msg("Infection probability"),
  recoveryDuration: (widget: Host) => widget.msg("Recovery duration"),
  simulationDuration: (widget: Host) => widget.msg("Simulation duration"),
  quarantineEnabled: (widget: Host) => widget.msg("Enable quarantine"),
  quarantineProbability: (widget: Host) => widget.msg("Quarantine probability"),
  quarantineDuration: (widget: Host) => widget.msg("Quarantine duration"),
  hotspotsEnabled: (widget: Host) => widget.msg("Enable hotspots"),
  hotspotVisitProbability: (widget: Host) => widget.msg("Hotspot visit probability"),
  hotspotStayDuration: (widget: Host) => widget.msg("Hotspot stay duration"),
  hotspotMaxAgents: (widget: Host) => widget.msg("Maximum agents in a hotspot"),
  hotspotSize: (widget: Host) => widget.msg("Hotspot size"),
  communitiesEnabled: (widget: Host) => widget.msg("Enable communities"),
  communityLeaveProbability: (widget: Host) => widget.msg("Probability of leaving the community"),
} as const

export const MODEL_TYPE_LABELS = {
  sir: (widget: Host) => widget.msg("SIR"),
  sirs: (widget: Host) => widget.msg("SIRS"),
  seir: (widget: Host) => widget.msg("SEIR"),
  sird: (widget: Host) => widget.msg("SIRD"),
  seird: (widget: Host) => widget.msg("SEIRD"),
} as const

/**
 * The author's settings of the widget, one declaration each. The attribute of a setting is its name in kebab case
 * (`model-type`, `allow-model-type-control`), as it always was. The defaults and limits are those of `CONFIG_SCHEMA`
 * (tests/settings.test.ts checks this). Their visibility depends on the model and is added in `options`.
 */
export const SETTINGS = {
  /**
   * Compartment model: `sir`; `sirs` (immunity wears off, so waves recur); `seir` (a non-infectious exposed phase
   * comes first); `sird` (some infected die); `seird` (both). Unknown values give `sir`. Changing it restarts the run.
   */
  modelType: {
    type: "select",
    default: "sir",
    options: [
      {value: "sir", label: MODEL_TYPE_LABELS.sir},
      {value: "sirs", label: MODEL_TYPE_LABELS.sirs},
      {value: "seir", label: MODEL_TYPE_LABELS.seir},
      {value: "sird", label: MODEL_TYPE_LABELS.sird},
      {value: "seird", label: MODEL_TYPE_LABELS.seird},
    ],
    label: LABELS.modelType,
  },
  /** Only `seir` and `seird`: frames (24 = 1 day) that an exposed person stays non-infectious before turning infected. Learners' slider moves in 1.25-day steps. */
  incubationDuration: {type: "range", default: 120, min: 30, max: 1200, step: 30, label: LABELS.incubationDuration},
  /** Only `sirs`: frames (24 = 1 day) that a recovered person stays immune before becoming susceptible again. Learners' slider moves in 2.5-day steps. */
  immunityDuration: {type: "range", default: 1200, min: 120, max: 4800, step: 60, label: LABELS.immunityDuration},
  /** Only `sird` and `seird`: chance (decimal) that an infected person dies instead of recovering when the infectious period ends. */
  mortalityProbability: {type: "range", default: 0.02, min: 0.001, max: 0.5, step: 0.001, label: LABELS.mortalityProbability},
  /** Number of people (dots) on the map; 1 % of them, at least 1 and at most 3 (3 from 300 people up), start infected. Changing it restarts the run. */
  population: {type: "range", default: 240, min: 50, max: 800, step: 10, label: LABELS.population},
  /** How far each person moves per frame, in map units (the map is 600 × 360). Lower values mean fewer contacts. */
  speed: {type: "range", default: 1.6, min: 0.2, max: 4, step: 0.1, label: LABELS.speed},
  /** Distance in map units within which an infected person can infect a susceptible one; closer contacts are likelier. */
  infectionRadius: {type: "range", default: 10, min: 4, max: 40, step: 1, label: LABELS.infectionRadius},
  /**
   * Chance per frame that an infected person infects a susceptible one within `infection-radius`, falling with distance
   * to 15 % of this value at the edge; not a daily rate. At most 2 new infections per person and frame.
   */
  infectionProbability: {type: "range", default: 0.2, min: 0.01, max: 1, step: 0.01, label: LABELS.infectionProbability},
  /** Frames (24 = 1 day) that a person stays infectious before recovering, or in `sird` and `seird` possibly dying. Learners' slider moves in 1.25-day steps. */
  recoveryDuration: {type: "range", default: 600, min: 60, max: 2400, step: 30, label: LABELS.recoveryDuration},
  /**
   * Frames (24 = 1 day) after which the run stops at the latest; it stops earlier once the infection has died out.
   * Interventions make waves last longer than the default 60 days, so set the maximum `8544` when the task compares them.
   */
  simulationDuration: {type: "range", default: 1440, min: 24, max: 8544, step: 24, label: LABELS.simulationDuration},
  /**
   * Turns quarantine on: an orange box at the top right of the map. Newly infected people (in `seir` and `seird`: newly
   * exposed) go there with `quarantine-probability` and infect nobody while inside. The others then move in 436 × 360
   * map units instead of 600 × 360, about 1.4 times as crowded, which speeds up the spread.
   */
  quarantineEnabled: {type: "checkbox", default: false, label: LABELS.quarantineEnabled},
  /** Chance that a newly infected (or exposed) person goes to quarantine. Only with `quarantine-enabled`. */
  quarantineProbability: {type: "range", default: 0.7, min: 0.01, max: 1, step: 0.01, label: LABELS.quarantineProbability},
  /**
   * Frames (24 = 1 day) that a person stays in quarantine, counted from infection (in `seir` and `seird` from exposure).
   * Shorter than incubation plus recovery, people come back still infectious. Only with `quarantine-enabled`. Learners'
   * slider moves in 1.25-day steps, so of whole days only 5, 10, 15 … can be set.
   */
  quarantineDuration: {type: "range", default: 450, min: 30, max: 2400, step: 30, label: LABELS.quarantineDuration},
  /** Turns hotspots on: places such as shops or schools where people gather. They act only once hotspots exist, placed on the map or listed in the data block. */
  hotspotsEnabled: {type: "checkbox", default: false, label: LABELS.hotspotsEnabled},
  /** Chance per frame that a person starts a visit to a hotspot; nearer hotspots are likelier and full ones are skipped. */
  hotspotVisitProbability: {type: "range", default: 0.02, min: 0.001, max: 0.2, step: 0.001, label: LABELS.hotspotVisitProbability},
  /** Frames (24 = 1 day) that a person stays inside a hotspot once there. Learners' slider moves in 1.25-day steps. */
  hotspotStayDuration: {type: "range", default: 240, min: 30, max: 1800, step: 30, label: LABELS.hotspotStayDuration},
  /** Most people one hotspot holds at a time. */
  hotspotMaxAgents: {type: "range", default: 30, min: 1, max: 120, step: 1, label: LABELS.hotspotMaxAgents},
  /** Side in map units of newly placed square hotspots; hotspots already on the map keep their size. */
  hotspotSize: {type: "range", default: 56, min: 30, max: 130, step: 2, label: LABELS.hotspotSize},
  /**
   * Splits the map into 3 × 3 communities: people stay in their cell, infect only people there and visit only its
   * hotspots; they move to another cell with `community-leave-probability`.
   */
  communitiesEnabled: {type: "checkbox", default: false, label: LABELS.communitiesEnabled},
  /** Chance per frame that a person moves to another community. Only with `communities-enabled`. */
  communityLeaveProbability: {type: "range", default: 0.0004, min: 0.0001, max: 0.01, step: 0.0001, label: LABELS.communityLeaveProbability},
  /** Learners get a menu to switch `model-type`; switching restarts the run. */
  allowModelTypeControl: {type: "checkbox", label: LABELS.modelType},
  /** Learners get a slider for `incubation-duration`, shown only with model `seir` or `seird`. */
  allowIncubationDurationControl: {type: "checkbox", label: LABELS.incubationDuration},
  /** Learners get a slider for `immunity-duration`, shown only with model `sirs`. */
  allowImmunityDurationControl: {type: "checkbox", label: LABELS.immunityDuration},
  /** Learners get a slider for `mortality-probability`, shown only with model `sird` or `seird`. */
  allowMortalityProbabilityControl: {type: "checkbox", label: LABELS.mortalityProbability},
  /** Learners get a slider for `population`; changing it restarts the run. */
  allowPopulationControl: {type: "checkbox", label: LABELS.population},
  /** Learners get a slider for `speed`. */
  allowSpeedControl: {type: "checkbox", label: LABELS.speed},
  /** Learners get a slider for `infection-radius`. */
  allowInfectionRadiusControl: {type: "checkbox", label: LABELS.infectionRadius},
  /** Learners get a slider for `infection-probability`. */
  allowInfectionProbabilityControl: {type: "checkbox", label: LABELS.infectionProbability},
  /** Learners get a slider for `recovery-duration`. */
  allowRecoveryDurationControl: {type: "checkbox", label: LABELS.recoveryDuration},
  /** Learners get a slider for `simulation-duration`. */
  allowSimulationDurationControl: {type: "checkbox", label: LABELS.simulationDuration},
  /** Learners get a switch that turns quarantine on and off; the allowed quarantine sliders appear while it is on. */
  allowQuarantineEnabledControl: {type: "checkbox", label: LABELS.quarantineEnabled},
  /** Learners get a hotspots switch and can place, move, resize and delete hotspots on the map. */
  allowHotspotsEnabledControl: {type: "checkbox", label: LABELS.hotspotsEnabled},
  /** Learners get a switch that turns communities on and off. */
  allowCommunitiesEnabledControl: {type: "checkbox", label: LABELS.communitiesEnabled},
  /** Learners get a slider for `quarantine-probability`, shown only while quarantine is on. */
  allowQuarantineProbabilityControl: {type: "checkbox", label: LABELS.quarantineProbability},
  /** Learners get a slider for `quarantine-duration`, shown only while quarantine is on. */
  allowQuarantineDurationControl: {type: "checkbox", label: LABELS.quarantineDuration},
  /** Learners get a slider for `hotspot-visit-probability`, shown only while hotspots are on. */
  allowHotspotVisitProbabilityControl: {type: "checkbox", label: LABELS.hotspotVisitProbability},
  /** Learners get a slider for `hotspot-stay-duration`, shown only while hotspots are on. */
  allowHotspotStayDurationControl: {type: "checkbox", label: LABELS.hotspotStayDuration},
  /** Learners get a slider for `hotspot-max-agents`, shown only while hotspots are on. */
  allowHotspotMaxAgentsControl: {type: "checkbox", label: LABELS.hotspotMaxAgents},
  /** Learners get a slider for `hotspot-size`, shown only while hotspots are on. */
  allowHotspotSizeControl: {type: "checkbox", label: LABELS.hotspotSize},
  /** Learners get a slider for `community-leave-probability`, shown only while communities are on. */
  allowCommunityLeaveProbabilityControl: {type: "checkbox", label: LABELS.communityLeaveProbability},
} as const

export function modelOptions(widget: Host, settings: Record<string, OptionDeclaration>): Options {
  return {
    model: {
      label: widget.msg("Model"),
      open: true,
      controls: {
        modelType: settings.modelType,
        incubationDuration: settings.incubationDuration,
        immunityDuration: settings.immunityDuration,
        mortalityProbability: settings.mortalityProbability,
      },
    },
    general: {
      label: widget.msg("General"),
      open: true,
      controls: {
        population: settings.population,
        speed: settings.speed,
        infectionRadius: settings.infectionRadius,
        infectionProbability: settings.infectionProbability,
        recoveryDuration: settings.recoveryDuration,
        simulationDuration: settings.simulationDuration,
      },
    },
    quarantine: {
      label: widget.msg("Quarantine"),
      open: false,
      controls: {
        quarantineEnabled: settings.quarantineEnabled,
        quarantineProbability: settings.quarantineProbability,
        quarantineDuration: settings.quarantineDuration,
      },
    },
    hotspots: {
      label: widget.msg("Hotspots"),
      open: false,
      controls: {
        hotspotsEnabled: settings.hotspotsEnabled,
        hotspotVisitProbability: settings.hotspotVisitProbability,
        hotspotStayDuration: settings.hotspotStayDuration,
        hotspotMaxAgents: settings.hotspotMaxAgents,
        hotspotSize: settings.hotspotSize,
      },
    },
    communities: {
      label: widget.msg("Communities"),
      open: false,
      controls: {
        communitiesEnabled: settings.communitiesEnabled,
        communityLeaveProbability: settings.communityLeaveProbability,
      },
    },
    controls: {
      label: widget.msg("Learner controls"),
      open: false,
      controls: {
        allowModelTypeControl: settings.allowModelTypeControl,
        allowIncubationDurationControl: settings.allowIncubationDurationControl,
        allowImmunityDurationControl: settings.allowImmunityDurationControl,
        allowMortalityProbabilityControl: settings.allowMortalityProbabilityControl,
        allowPopulationControl: settings.allowPopulationControl,
        allowSpeedControl: settings.allowSpeedControl,
        allowInfectionRadiusControl: settings.allowInfectionRadiusControl,
        allowInfectionProbabilityControl: settings.allowInfectionProbabilityControl,
        allowRecoveryDurationControl: settings.allowRecoveryDurationControl,
        allowSimulationDurationControl: settings.allowSimulationDurationControl,
        allowQuarantineEnabledControl: settings.allowQuarantineEnabledControl,
        allowHotspotsEnabledControl: settings.allowHotspotsEnabledControl,
        allowCommunitiesEnabledControl: settings.allowCommunitiesEnabledControl,
        allowQuarantineProbabilityControl: settings.allowQuarantineProbabilityControl,
        allowQuarantineDurationControl: settings.allowQuarantineDurationControl,
        allowHotspotVisitProbabilityControl: settings.allowHotspotVisitProbabilityControl,
        allowHotspotStayDurationControl: settings.allowHotspotStayDurationControl,
        allowHotspotMaxAgentsControl: settings.allowHotspotMaxAgentsControl,
        allowHotspotSizeControl: settings.allowHotspotSizeControl,
        allowCommunityLeaveProbabilityControl: settings.allowCommunityLeaveProbabilityControl,
      },
    },
    data: {
      label: widget.msg("Saved data"),
      open: false,
      controls: {
        clearSnapshots: {
          type: "button",
          label: widget.msg("Delete all snapshots"),
          intent: "danger" as const,
          confirm: widget.msg("Delete all saved snapshots from this document?"),
        },
        removeHotspots: {
          type: "button",
          label: widget.msg("Remove all hotspots"),
          intent: "danger" as const,
          confirm: widget.msg("Remove all hotspots from the map?"),
        },
      },
    },
  }
}

/** Hides the settings that the model does not use, together with their learner controls. */
export function withModelVisibility<T extends Record<string, object>>(options: T, model: string): T {
  const result: Record<string, object> = {...options}
  const visible: Record<string, boolean> = {
    incubationDuration: model === "seir" || model === "seird",
    immunityDuration: model === "sirs",
    mortalityProbability: model === "sird" || model === "seird",
  }
  for (const [key, shown] of Object.entries(visible)) {
    const control = `allow${key[0].toUpperCase()}${key.slice(1)}Control`
    result[key] = {...result[key], hidden: !shown}
    result[control] = {...result[control], hidden: !shown}
  }
  return result as T
}
