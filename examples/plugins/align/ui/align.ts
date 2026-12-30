// The align view: the selected nodes a row each, a button a gesture. Every node has an explicit id; each button is the
// plugin's request, sent as the person's.
import { button, column, each, given, row, run, text, view } from "openmui";

const selection = given("selection", []);
const gesture = (id: string, label: string, verb: string, args: object) => button({ id, text: label, variant: "ghost", onActivated: run(verb, { ...args, nodes: selection }) });

export default view("Align", column({ id: "align", gap: 6, padding: 12, grow: 1 }, [
  text({ id: "title", text: "Line up", style: "label" }),
  row({ id: "across", gap: 8 }, [
    gesture("left", "Left", "align.to", { edge: "left" }), gesture("center", "Centre", "align.to", { edge: "center" }), gesture("right", "Right", "align.to", { edge: "right" }),
  ]),
  row({ id: "down", gap: 8 }, [
    gesture("top", "Top", "align.to", { edge: "top" }), gesture("middle", "Middle", "align.to", { edge: "middle" }), gesture("bottom", "Bottom", "align.to", { edge: "bottom" }),
  ]),
  text({ id: "spread.title", text: "Spread", style: "label" }),
  row({ id: "spread", gap: 8 }, [gesture("spread-x", "Across", "align.spread", { along: "x" }), gesture("spread-y", "Down", "align.spread", { along: "y" })]),
  text({ id: "nodes.title", text: "Selected", style: "label" }),
  each("boxes", (box) => text({ text: box.shown, style: "caption" })),
]));
