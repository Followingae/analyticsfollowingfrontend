export const KNOBS = [
    { key: "name", group: "Content", type: "text", def: "Lina\nVoss", label: "Name (two lines)" },
    { key: "role", group: "Content", type: "text", def: "Motion Designer", label: "Role" },
    { key: "selvedge", group: "Content", type: "text", def: "METALFORGE — STUDIO PASS — SS 27", label: "Selvedge mark" },
    { key: "season", group: "Content", type: "text", def: "SS 27", label: "Event · season" },
    { key: "lanyardWord", group: "Content", type: "text", def: "METALFORGE", label: "Event · lanyard word" },
    { key: "label", group: "Content", type: "text", def: "PASS", label: "Number label" },
    { key: "number", group: "Content", type: "text", def: "No. 118", label: "Number" },
    { key: "stamp", group: "Content", type: "text", def: "WOVEN, NOT PRINTED", label: "Back stamp" },
    { key: "ground", group: "Colours", type: "color", def: "#0b0a0c", light: "#e9e6e1", label: "Ground" },
    { key: "cloth", group: "Colours", type: "color", def: "#1f2c4e", light: "#d6c6a3", label: "Cloth" },
    { key: "warp", group: "Colours", type: "color", def: "#131c37", light: "#b9a684", label: "Warp yarn" },
    { key: "band", group: "Colours", type: "color", def: "#ebe2ce", light: "#f8f4ea", label: "Selvedge band" },
    { key: "line", group: "Colours", type: "color", def: "#cf3b2e", light: "#bf3a2c", label: "Selvedge line" },
    { key: "stripe", group: "Colours", type: "color", def: "#d8a03c", light: "#c68c2b", label: "Ribbon stripe" },
    { key: "glowA", group: "Colours", type: "color", def: "#3a56b8", light: "#8fa5e6", label: "Glow · blue" },
    { key: "glowB", group: "Colours", type: "color", def: "#7b4cc4", light: "#b597ea", label: "Glow · violet" },
    { key: "glowC", group: "Colours", type: "color", def: "#cf5aa6", light: "#eea2d0", label: "Glow · pink" },
    { key: "ink", group: "Colours", type: "color", def: "#ece2cc", light: "#16224a", label: "Ink (woven type)" },
    { key: "edge", group: "Colours", type: "color", def: "#c48a42", light: "#a9692e", label: "Overlock thread" },
    { key: "reverse", group: "Colours", type: "color", def: "#42527a", light: "#cdbf9f", label: "Reverse side" },
    { key: "stampInk", group: "Colours", type: "color", def: "#d0402f", light: "#b8322a", label: "Stamp ink" },
    { key: "cord", group: "Colours", type: "color", def: "#d6caae", light: "#22325c", label: "Cord" },
    { key: "tracer", group: "Colours", type: "color", def: "#c8372d", light: "#c0392b", label: "Cord tracer" },
    { key: "pvc", group: "Colours", type: "color", def: "#f6f5f2", light: "#f8f7f4", label: "Event · card" },
    { key: "pvcInk", group: "Colours", type: "color", def: "#1d1d1f", light: "#1d1d1f", label: "Event · ink" },
    { key: "lanyard", group: "Colours", type: "color", def: "#6a4bd6", light: "#6a4bd6", label: "Event · lanyard" },
    { key: "lanyardText", group: "Colours", type: "color", def: "#ffffff", light: "#ffffff", label: "Event · lanyard words" },
    { key: "reel", group: "Colours", type: "color", def: "#1b1b1d", light: "#1b1b1d", label: "Event · badge reel" },
    { key: "metal", group: "Colours", type: "color", def: "#9a9ca2", light: "#a9abb1", label: "Eyelet metal" },
    { key: "threads", group: "Fabric", type: "float", def: 132, min: 60, max: 260, step: 1, label: "Threads across" },
    { key: "weaveDepth", group: "Fabric", type: "float", def: 0.85, min: 0, max: 2, step: 0.01, label: "Weave depth" },
    { key: "warpMix", group: "Fabric", type: "float", def: 0.28, min: 0, max: 1, step: 0.01, label: "Warp tint" },
    { key: "sheen", group: "Fabric", type: "float", def: 0.75, min: 0, max: 1, step: 0.01, label: "Sheen" },
    { key: "shine", group: "Fabric", type: "float", def: 0.45, min: 0, max: 1, step: 0.01, label: "Thread shine" },
    { key: "slubs", group: "Fabric", type: "float", def: 0.55, min: 0, max: 1, step: 0.01, label: "Slubs" },
    { key: "stiffness", group: "Fabric", type: "float", def: 0.62, min: 0.1, max: 1, step: 0.01, label: "Stiffness" },
    { key: "gravity", group: "Motion", type: "float", def: 22, min: 4, max: 60, step: 0.5, label: "Gravity" },
    { key: "damping", group: "Motion", type: "float", def: 0.4, min: 0, max: 1, step: 0.01, label: "Air drag" },
    { key: "air", group: "Motion", type: "float", def: 1, min: 0, max: 3, step: 0.01, label: "Hand wind" },
    { key: "breeze", group: "Motion", type: "float", def: 0, min: 0, max: 1, step: 0.01, label: "Idle breeze" },
    { key: "pinch", group: "Motion", type: "float", def: 0.6, min: 0, max: 1, step: 0.01, label: "Pinch gather" },
    { key: "cordGive", group: "Cord", type: "float", def: 0.5, min: 0.1, max: 1.5, step: 0.01, label: "Give (elastic)" },
    { key: "cordStretch", group: "Cord", type: "float", def: 0.12, min: 0.01, max: 0.3, step: 0.01, label: "Stretch at the stop" },
    { key: "cordDamp", group: "Cord", type: "float", def: 0.6, min: 0, max: 2, step: 0.01, label: "Bounce damping" },
    { key: "reelSpeed", group: "Cord", type: "float", def: 4.5, min: 0.5, max: 10, step: 0.1, label: "Reel winds back at" },
    { key: "reelBrake", group: "Cord", type: "float", def: 9, min: 1, max: 40, step: 0.5, label: "Reel slows down by" },
    { key: "folds", group: "Fabric", type: "float", def: 1, min: 0, max: 2, step: 0.01, label: "Tension folds" },
    { key: "card", group: "Card", type: "select", options: ["fabric", "event"], def: "fabric", label: "Card" },
    { key: "reveal", group: "Reveal", type: "select", options: ["drop", "crumple", "gather"], def: "drop", label: "Reveal" },
    { key: "landingGlow", group: "Reveal", type: "float", def: 0.9, min: 0, max: 2, step: 0.01, label: "Gather · landing glow" },
    { key: "weaveTime", group: "Reveal", type: "float", def: 2.2, min: 0.6, max: 6, step: 0.1, label: "Reveal time (s)" },
    { key: "flipTime", group: "Motion", type: "float", def: 1.1, min: 0.4, max: 3, step: 0.05, label: "Turn time (s)" },
    { key: "facing", group: "Motion", type: "float", def: 5, min: 0, max: 20, step: 0.1, label: "Face-forward pull" },
    { key: "appearance", group: "Appearance", type: "select", options: ["auto", "dark", "light"], def: "auto", label: "Appearance" },
];
export function defaults() {
    const o = {};
    for (const k of KNOBS) {
        o[k.key] = k.def;
        if (k.type === "color")
            o[k.key + "Light"] = k.light;
    }
    return o;
}
export function palette(s, mode) {
    const p = {};
    for (const k of KNOBS)
        if (k.type === "color")
            p[k.key] = mode === "light" ? s[k.key + "Light"] : s[k.key];
    return p;
}
