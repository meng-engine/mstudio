// The skeleton designer's view: what it works on over the whole of it — of a character its joints in the 3D viewport,
// turned or placed by their handles; of a rig in the plane a mesh and its bones, the chosen bone's weight painted there.
// Over it while it is worked on (`entered`): the bones as a tree, what is done to the chosen one, and under the tree what
// holds the bones and what moves them (constraints, clips, their keys). Every node has an explicit id; each edit is the
// plugin's request, sent as the person's.
import { button, call, card, column, each, event, fmt, given, icon, model, pointBrush, row, run, sceneViewport, segmented, select, slider, stack, text, toolButton, tr, treeView, box, view, when } from "openmui";
import type { Children, Operand, Row } from "openmui";

const of = given("of", "");
const moment = given("moment", 0, "double");
const entered = given("entered", false);

const line = { wrap: false, maxLines: 1 };
const quiet = { style: "caption", color: "text_muted", ...line };
const whole = { position: "absolute", left: 0, top: 0, right: 0, bottom: 0 } as const;
// `says`: a word of the plugin's own (`skeleton.designer.<says>`).
const said = (says: string) => tr(`skeleton.designer.${says}`);
type Args = { [name: string]: Operand };
const act = (id: string, says: string, verb: string, args: Args) => button({ id, text: said(says), variant: "ghost", onActivated: run(verb, args) });
const small = (id: string, name: string, says: string, verb: string, args: Args) =>
  toolButton({ id, label: said(says), onActivated: run(verb, args) }, [icon({ id: `${id}.icon`, name, size: 14, color: "text_muted" })]);
const between = (id: string) => box({ id, width: 1, height: 20, background: "border" });
// A row's name, which chooses it: filled while it is the one the view works on.
const choice = (chosen: Row, what: string, value: Operand) =>
  button({ id: `${what}.name`, text: chosen.shown, variant: select(chosen.chosen, "primary", "ghost"), onActivated: run("skeleton.designer.choose", { [what]: value }) });
const strip = (children: Children[], id?: string) => row({ id, gap: 4, align: "center" }, children);
const caption = (id: string, shown: Operand<string>) => text({ id, text: shown, style: "caption", grow: 1, minWidth: 0 });
const bone = (now: Row) => ({ of, bone: now.bone });
const at_moment = (now: Row) => ({ ...bone(now), time: moment });

const figure = each("figure", (drawn) => stack({ ...whole }, [
  sceneViewport({
    id: "view", scene: drawn.scene, selected: drawn.selected, tool: drawn.tool, space: "local", x: drawn.x, y: drawn.y, z: drawn.z, distance: drawn.distance,
    snap: 0, snapAngle: 0, radius: 0, label: tr("skeleton.designer.joints", { of }), grow: 1,
    onEdited: run("skeleton.designer.posed", { of, item: event.item, scene: event.scene, time: moment }),
    onPicked: run("skeleton.designer.pick", { of, item: event.item }),
  }),
]));
const weights = each("weights", (shown) => stack({ ...whole }, [
  pointBrush({
    id: "weights", points: shown.points, triangles: shown.triangles, lines: shown.lines, view: shown.view, erase: shown.erase,
    label: tr("skeleton.designer.weights", { mesh: shown.mesh, bone: shown.bone }), grow: 1,
    onPainted: run("skeleton.designer.brushed", { of, stroke: event.stroke, radius: event.radius, strength: event.strength, erase: event.erase }),
  }),
]));

// What is done to the chosen bone: of a rig its setup, then its keys at the area's moment; of a character what its joint
// looks at and reaches for, and its keys (it is turned by the viewport's handles).
const flat = (now: Row) => when(now.flat, [
  act("child", "child", "skeleton.designer.add", { of, parent: now.bone }),
  act("reach", "reach", "skeleton.designer.reach", bone(now)),
  small("remove", "minus", "remove", "skeleton.designer.remove", bone(now)),
  between("setup.line"),
  act("back", "key_left", "skeleton.designer.key", { ...at_moment(now), degrees: -15 }),
  act("on", "key_right", "skeleton.designer.key", { ...at_moment(now), degrees: 15 }),
  act("unkey", "unkey", "skeleton.designer.unkey", at_moment(now)),
]);
const solid = (now: Row) => when(now.flat.not(), [
  each("figure", (drawn) => row({}, [
    segmented({
      id: "tool", value: drawn.tool, options: ["rotate", "translate"], labels: [said("tool.rotate"), said("tool.translate")], label: said("handles"),
      onChanged: run("skeleton.designer.choose", { tool: event.value }),
    }),
  ])),
  between("tool.line"),
  act("solid.look", "look", "skeleton.designer.look", at_moment(now)),
  act("solid.reach", "reach", "skeleton.designer.reach", at_moment(now)),
  act("solid.key", "key", "skeleton.designer.key", at_moment(now)),
  act("solid.unkey", "unkey", "skeleton.designer.unkey", at_moment(now)),
]);
// What the brush paints: which mesh, and whether it adds or takes.
const brush = each("weights", (shown) => card({ padding: 4, gap: 0 }, [
  strip([
    each("meshes", (mesh) => strip([choice(mesh, "mesh", mesh.node)])),
    between("brush.line"),
    segmented({
      id: "way", value: select(shown.erase, "takes", "adds"), options: ["adds", "takes"], labels: [said("adds"), said("takes")],
      label: tr("skeleton.designer.weights", { mesh: shown.mesh, bone: shown.bone }),
      onChanged: run("skeleton.designer.choose", { erase: event.value.eq("takes") }),
    }),
  ], "brush"),
]));

const constraints = each("constraints", (constraint) => column({ gap: 4 }, [
  caption("constraint.name", tr(fmt("skeleton.designer.says.{}", constraint.says), constraint)),
  strip([
    slider({
      id: "mix", value: constraint.mix, min: 0, max: 1, step: 0.05, grow: 1, label: said("mix"),
      onCommitted: run("skeleton.designer.mix", { node: constraint.node, mix: event.value }),
    }),
    when(constraint.bends, small("bend", "loop", "bend", "skeleton.designer.bend", { node: constraint.node })),
    small("release", "close", "remove", "skeleton.designer.release", { node: constraint.node }),
  ], "constraint.row"),
]));
const clips = (now: Row) => [
  each("clips", (clip) => strip([
    when(now.flat, choice(clip, "clip", clip.node)),
    when(now.flat.not(), [caption("clip.shown", clip.shown), small("clip.play", "play", "play", "skeleton.designer.play", { of, clip: clip.name, time: moment })]),
  ])),
  each("tracks", (track) => strip([
    caption("track.name", select(track.count.lt(0), track.name, tr("skeleton.designer.track", track))),
    small("track.remove", "close", "remove", "skeleton.designer.release", { node: track.node }),
  ])),
];
const panel = (id: string, children: Children[], props = {}) => card({ id, padding: 12, gap: 8, ...props }, children);

export default view("Skeleton", stack({ id: "skeleton", grow: 1, minWidth: 0, minHeight: 0 }, [
  figure,
  weights,
  when(entered, stack({ id: "over", ...whole, pointerEvents: "children" }, [
    each("working", (now) => stack({ ...whole, pointerEvents: "children" }, [
      column({ id: "panels", position: "absolute", left: 12, top: 12, bottom: 60, width: 260, gap: 8, pointerEvents: "children" }, [
        panel("bones.card", [
          treeView({
            id: "bones", model: model("bones"), value: now.bone, expanded: now.open, label: tr("skeleton.designer.bones", { of }), height: 260,
            onChanged: run("skeleton.designer.choose", { of, bone: event.value }),
          }),
        ], { padding: 6 }),
        panel("held", [text({ id: "constraints.title", text: said("constraints"), ...quiet }), constraints]),
        panel("moved", [
          strip([text({ id: "clips.title", text: said("clips"), grow: 1, ...quiet }), when(now.flat, small("clip.add", "plus", "clip_add", "skeleton.designer.clip", { of }))], "clips"),
          ...clips(now),
        ]),
      ]),
      column({ id: "tools", position: "absolute", left: 284, top: 12, gap: 8, align: "start", pointerEvents: "children" }, [
        panel("does", [strip([flat(now), solid(now)], "does.row")], { padding: 4, gap: 0 }),
        brush,
      ]),
    ])),
  ])),
]));
