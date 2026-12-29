// The animation designer's view, beside the timeline's clips: every clip's keys on a dope sheet (a box chooses keys across
// clips, a drag moves them together, Alt scales their times), and the chosen clip's keyed properties as curves of value
// over time. The clip is the one the person has chosen, on the timeline or anywhere else. Every node has an explicit id;
// each edit is sent as the person's request, held from agents while the hand is down.
import { call, column, curveEditor, dopeSheet, event, expr, given, model, run, select, text, tr, view } from "openmui";
import type { Operand } from "openmui";

// Not used by the tree: declared, it has the window ask the models with what the person has chosen.
const selection = given("selection", []);
const keyed = model("keyed"), curves = model("curves"), fit = model("view");

const hold = (places: Operand) => run("studio.hold", { subject: "timeline", places });
const write = (rows: Operand, places: Operand) => run("studio.keys", { subject: "timeline", rows, places });
const first = call("lookup", fit, 0);
const fitted = (member: string, fallback: number) => call("lookup", first, member, fallback);

export default view("Animation", column({ id: "timeline", grow: 1, minWidth: 0, minHeight: 0 }, [
  dopeSheet({ id: "keys", rows: keyed, end: fitted("end", 4), rate: fitted("rate", 30), label: tr("animation.timeline.keys"), grow: 1, basis: 0, minHeight: 72, onChanging: hold(keyed), onEdited: write(event.rows, keyed) }),
  text({
    id: "curves.title",
    text: select(call("size", curves).gt(0), tr("animation.timeline.curves", { clip: call("lookup", first, "clip", "") }), tr("animation.timeline.choose")),
    style: "caption", color: "text_muted", paddingX: 12, paddingY: 6,
  }),
  curveEditor({
    id: "curves", curves, xMin: fitted("from", 0), xMax: fitted("to", 1), yMin: fitted("low", 0), yMax: fitted("high", 1), snapX: expr("1 / lookup(lookup(view, 0), 'rate', 30)"),
    label: tr("animation.timeline.values"), grow: 1, basis: 0, minHeight: 96, onChanging: hold(curves), onEdited: write(event.curves, curves),
  }),
]));
