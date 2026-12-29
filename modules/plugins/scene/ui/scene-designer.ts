// The 3D designer's view: the world an area opens (`of`, hanim: `<doc>/world`) over the whole of it in omui.ui.viewport's
// `scene_viewport`, a handle's edit written by the plugin (the kernel's `place`, one transaction). Over it while it is
// worked on (`entered`): what a handle does, the forms that can be put in; and of the node chosen, quickly, its colour,
// how rough it is and the camera aimed at it — all its properties show beside it. Every node has an explicit id; each
// edit is the plugin's request, sent as the person's, and is taken back by the session's undo.
import { box, card, column, each, event, given, icon, row, run, sceneViewport, segmented, signal, slider, stack, text, toolButton, tr, view, when } from "openmui";
import type { Row } from "openmui";

const of = given("of", "");
// Not used by the tree: declared, it has the window ask the models with what the person has chosen.
const selection = given("selection", []);
const entered = given("entered", false);
const tool = signal("translate", "tool");

const bar = { padding: 4, gap: 4 };
const line = { wrap: false, maxLines: 1 };
const glyph = (id: string, name: string) => icon({ id: `${id}.icon`, name, size: 16, color: "text" });
const adds = (shape: string) =>
  toolButton({ id: `add.${shape}`, label: tr(`scene.designer.${shape}`), onActivated: run("scene.designer.add", { of, shape }) }, [glyph(`add.${shape}`, shape)]);
const swatch = (node: Row, name: string, colour: string) =>
  toolButton({ id: `paint.${name}`, label: tr(`scene.designer.${name}`), selected: node.colour.eq(colour), onActivated: run("scene.designer.paint", { at: node.address, colour }) }, [
    box({ id: `paint.${name}.colour`, width: 16, height: 16, radius: 8, background: colour, borderColor: "border_strong", borderWidth: 1 }),
  ]);

export default view("3D", stack({ id: "scene", grow: 1, minWidth: 0, minHeight: 0 }, [
  each("world", (shown) => stack({ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }, [
    sceneViewport({
      id: "view", scene: shown.scene, selected: shown.selected, tool: tool.expr, x: shown.x, y: shown.y, z: shown.z, distance: shown.distance, radius: 0, grow: 1,
      label: tr("scene.designer.world", { of }),
      onEdited: run("scene.designer.edited", { of, item: event.item, scene: event.scene }),
      onPicked: run("scene.designer.choose", { of, item: event.item }),
    }),
  ])),
  when(entered, column({ id: "panels", position: "absolute", left: 12, top: 12, gap: 8, align: "start", pointerEvents: "children" }, [
    card({ id: "tools", ...bar }, [
      row({ id: "tools.row", gap: 4, align: "center" }, [
        segmented({
          id: "handles", value: tool, options: ["translate", "rotate", "scale"],
          labels: [tr("scene.designer.translate"), tr("scene.designer.rotate"), tr("scene.designer.scale")], label: tr("scene.designer.handles"),
        }),
        box({ id: "tools.line", width: 1, height: 20, background: "border" }),
        adds("box"),
        adds("sphere"),
        adds("cylinder"),
      ]),
    ]),
    each("nodes", (node) => card({ ...bar }, [
      row({ id: "chosen.row", gap: 4, height: 28, paddingX: 6, align: "center" }, [
        text({ id: "name", text: node.name, style: "label", maxWidth: 140, ...line }),
        box({ id: "chosen.room", width: 8 }),
        when(node.painted, [swatch(node, "warm", "#ff6a3d"), swatch(node, "cool", "#3db8ff"), swatch(node, "light", "#f2f2f2"), swatch(node, "dark", "#2a2d34")]),
        when(node.roughness.ne(null), slider({
          id: "roughness", value: node.roughness, min: 0, max: 1, step: 0.05, width: 96, label: tr("scene.designer.roughness"),
          onChanged: run("scene.designer.paint", { at: node.address, roughness: event.value }),
        })),
        toolButton({ id: "look", label: tr("scene.designer.look"), onActivated: run("scene.designer.look", { of, at: node.address }) }, [glyph("look", "camera")]),
      ]),
    ])),
  ])),
]));
