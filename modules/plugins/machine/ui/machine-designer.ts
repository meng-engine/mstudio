// The state machine designer's view: the machine or the canvas's behaviour the area names as a graph over the whole of it
// (omui.ui.graph's `graph_editor`: its states, a machine's active ones marked at the area's moment, its transitions with
// what takes them and their fades). What is chosen there is chosen in the machine, so its properties show beside it. Over
// the graph while it is worked on (`entered`): a machine's inputs at that moment, each by what it is — a boolean turned
// over, a trigger fired, a number — written into the trial there, and what each layer plays then by its weight; a
// behaviour's variables, and what it does without leaving a state. A compound state opened (a double click, Enter) shows
// its children, and the way back to the top. Every node has an explicit id; each edit is the plugin's request, sent as
// the person's, which makes it the machine's or the behaviour's own.
import { button, card, column, each, event, fmt, given, graphEditor, numberInput, progress, row, run, select, stack, text, toggle, tr, view, when } from "openmui";
import type { Row } from "openmui";

const of = given("of", "");
const moment = given("moment", 0, "double");
const entered = given("entered", false);

const line = { wrap: false, maxLines: 1 };
const quiet = { style: "caption", color: "text_muted", ...line };
// An input tried: written into the trial at the moment.
const tries = (input: Row, args = {}) => run("machine.designer.input", { of, time: moment, name: input.name, ...args });

export default view("State machine", stack({ id: "designer", grow: 1, minWidth: 0, minHeight: 0 }, [
  each("machine", (shown) => stack({ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }, [
    graphEditor({
      id: "states", graph: shown.graph, flow: "right", label: tr("machine.designer.states", { of }), radius: 0, grow: 1,
      onEdited: run("machine.designer.edited", { of, what: event.what, item: event.item, graph: event.graph }),
      onChosen: run("machine.designer.choose", { of, item: event.item }),
      onOpened: run("machine.designer.scope", { state: event.item }),
    }),
  ])),
  when(entered, column({ id: "panels", position: "absolute", left: 12, top: 12, width: 240, pointerEvents: "children" }, [
    each("machine", (shown) => column({ gap: 8, pointerEvents: "children" }, [
      when(shown.scope.ne(""), row({ id: "way", gap: 4, align: "center" }, [
        button({ id: "top", text: tr("machine.designer.top"), icon: "chevron_left", onActivated: run("machine.designer.scope", { state: "" }) }),
        text({ id: "scope", text: shown.scope, style: "label", ...line }),
      ])),
      when(shown.inputs.gt(0), card({ id: "inputs.card", padding: 12, gap: 8 }, [
        text({ id: "inputs.title", text: tr(select(shown.machine, "machine.designer.inputs", "machine.designer.variables")), ...quiet }),
        each("inputs", (input) => row({ gap: 8, height: 28, align: "center" }, [
          when(input.write.ne("turn"), text({ id: "name", text: input.name, grow: 1, minWidth: 0, ...line })),
          when(input.write.eq("turn"), toggle({ id: "turn", checked: input.value.ne(0), label: input.name, onChanged: tries(input) })),
          when(input.write.eq("fire"), button({
            id: "fire",
            text: tr(select(input.fired, "machine.designer.fired", "machine.designer.fire")),
            variant: select(input.fired, "primary", "secondary"),
            onActivated: tries(input),
          })),
          when(input.write.eq("set"), numberInput({
            id: "set", value: input.value, digits: 2, zeros: false, step: 0.1, buttons: false, width: 88, label: input.name,
            onCommitted: tries(input, { value: event.value }),
          })),
          when(input.write.eq(""), text({ id: "value", text: input.shown, ...quiet })),
        ])),
      ])),
      when(shown.plays.gt(0), card({ id: "sources.card", padding: 12, gap: 8 }, [
        text({ id: "sources.title", text: tr(select(shown.machine, "machine.designer.sources", "machine.designer.stays")), ...quiet }),
        each("sources", (source) => column({ gap: 4 }, [
          text({ id: "playing", text: select(source.source.eq(""), source.shown, fmt("{} · {}", source.source, source.state)) }),
          when(source.source.ne(""), progress({ id: "weight", value: source.weight, label: source.source })),
        ])),
      ])),
    ])),
  ])),
]));
