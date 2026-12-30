// The part designer's view: the part over the whole of it in the 3D viewport, its faces named under the pointer and chosen
// by a click, turned and looked at nearer by hand. Over it while it is worked on (`entered`): the parameters, and of the
// chosen face its size and each dimension that holds it; and the sketch that draws it, flat, its points dragged through
// the solver. Every node has an explicit id; each edit is the plugin's request, sent as the person's.
import { box, call, card, column, each, event, fmt, given, manipulator, numberInput, path, row, run, sceneViewport, select, stack, text, tr, view, when } from "openmui";
import type { Does, Operand, Row } from "openmui";

const of = given("of", "");
const entered = given("entered", false);

const line = { wrap: false, maxLines: 1 };
const quiet = { style: "caption", color: "text_muted", ...line };
const panel = { padding: 12, gap: 8 };
const relation = (dimension: Row) =>
  call("format", select(dimension.parameter.eq(""), "{}", "{} = {}"), tr(fmt("part.designer.relation.{}", dimension.relation)), dimension.parameter);
// A number under its name, typed or dragged.
const number = (id: string, name: Operand<string>, props: object, committed: Does) =>
  row({ gap: 8, height: 28, align: "center" }, [
    text({ id: `${id}.name`, text: name, grow: 1, minWidth: 0, ...line }),
    numberInput({ id: `${id}.value`, digits: 2, zeros: false, step: 1, buttons: false, suffix: "mm", width: 96, label: name, ...props, onCommitted: committed }),
  ]);

export default view("Part", stack({ id: "part", grow: 1, minWidth: 0, minHeight: 0 }, [
  each("show", (shown) => stack({ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }, [
    sceneViewport({
      id: "view", scene: shown.scene, selected: shown.selected, picks: "parts", handles: false, grid: false, yaw: 20, pitch: 30,
      x: shown.x, y: shown.y, z: shown.z, distance: shown.distance, radius: 0, grow: 1, label: tr("part.designer.part", { of }),
      onPicked: run("part.designer.pick", { of, item: event.item }),
    }),
  ])),
  when(entered, column({ id: "panels", position: "absolute", left: 12, top: 12, width: 264, gap: 8, pointerEvents: "children" }, [
    card({ id: "parameters.card", ...panel }, [
      text({ id: "parameters.title", text: tr("part.designer.parameters"), ...quiet }),
      each("parameters", (parameter) => number("parameter", parameter.name, { value: parameter.value },
        run("part.designer.parameter", { of, parameter: parameter.name, value: event.value }))),
    ]),
    each("face", (chosen) => card({ ...panel }, [
      text({ id: "face.shown", text: tr(fmt("part.designer.face.{}", chosen.measure), chosen), ...line }),
      each("dimensions", (dimension) => number("dimension", relation(dimension), { value: dimension.value, min: 0 },
        run("part.designer.dimension", { of, step: dimension.step, constraint: dimension.constraint, value: event.value }))),
    ])),
  ])),
  when(entered, box({ id: "sketch", position: "absolute", left: 12, bottom: 12, width: 264 }, [
    each("sketch", (drawn) => card({ ...panel }, [
      text({ id: "sketch.title", text: tr(select(drawn.name.eq(""), "part.designer.sketch", "part.designer.sketch_named"), { step: drawn.step, name: drawn.name }), ...quiet }),
      stack({ id: "sketch.stack", height: 160 }, [
        path({ id: "sketch.lines", d: drawn.d, viewBox: drawn.view_box, stroke: "accent", strokeWidth: 0.75, label: tr("part.designer.lines"), height: 160 }),
        manipulator({
          id: "sketch.points", items: drawn.items, fit: drawn.fit, handles: false, snap: false, outlines: true, label: tr("part.designer.points"),
          onEdited: run("part.designer.drag", { of, step: drawn.step, changes: event.changes, view: drawn.view }),
        }),
      ]),
    ])),
  ])),
]));
