// The audit's view: a document's findings a row each, pressed to select its node. Every node has an explicit id.
import { button, column, each, fmt, given, run, text, view } from "openmui";

const of = given("of", "");

export default view("Audit", column({ id: "audit", gap: 6, padding: 12, grow: 1 }, [
  text({ id: "title", text: fmt("Findings in {}", of), style: "label" }),
  each("run", (finding) => button({ text: finding.shown, variant: "ghost", onActivated: run("audit.show", { at: finding.field("at") }) })),
]));
