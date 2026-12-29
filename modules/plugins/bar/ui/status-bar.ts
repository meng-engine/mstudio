// The bar over the window: a view document (openmui's), forty points tall. It is given what there is to show (signals the
// window provides) and has the window's own items to place (slots); the room at its ends is the window's buttons' and Mui's.
// A row that folds shows what has room for it, whole: the lowest `priority` leaves first, 0 never; `more` lists what left.
import {
  add, avatar, box, call, column, each, fmt, given, hoverCard, icon, more, path, row, run, select, separator, set, signal, slot, spacer, stack, text, toolButton, tr, view, when,
} from "openmui";
import type { Children, Does, Operand, Signal } from "openmui";

const room = given("room", {});
const project = given("project", {});
const now = given("now", {});
const steps = given("steps", {});
const keys = given("keys", {});
const status = given("status", {});
const project_open = signal(false, "project_open");
const plugins_open = signal(false, "plugins_open");
const frames_open = signal(false, "frames_open");
const jobs_open = signal(false, "jobs_open");

// ── Its parts: each element by a name of its own, its words by their key ──

const at = (name: string) => `status-bar.${name}`;
const say = (key: string, args = {}) => tr(`status.bar.${key}`, args);
const one = { wrap: false, maxLines: 1 }; // words on one line, cut where there is no room

const words = (id: string, said: Operand<string>, props = {}) => text({ id: at(id), text: said, style: "caption", color: "text_muted", ...one, ...props });
// Its digits are as wide as one another and have the room of its longest: nothing beside it moves as it changes.
const number = (id: string, said: Operand<string>, digits: number, props = {}) => words(id, said, { style: "figures", align: "end", minWidth: 8 * digits, ...props });
const glyph = (id: string, name: string, props = {}) => icon({ id: at(id), name, color: "text_muted", size: 16, ...props });
const push = (id: string) => spacer({ id: at(id) });
const tool = (id: string, label: Operand<string>, press: Does, children: Children[], props = {}) => toolButton({ id: at(id), label, ...props, onActivated: press }, children);

// The window's own item, in its place; the room its buttons and Mui take; what was left out.
const place = (name: string, priority = 0) => row({ id: at(name), align: "center", shrink: 0, overflow: "fold", priority }, [slot(name)]);
const margin = (end: "start" | "end") => box({ id: at(`room_${end}`), width: room.field(end), shrink: 0 });
const left_out = (end: "start" | "end") => more({ id: at(`${end}.more`), label: say("more") });
// Half of what the middle leaves; what its end takes stands outside of what folds: nothing is ever under it.
const half = (children: Children[]) => row({ height: "100%", grow: 1, basis: 0, minWidth: 0, align: "center" }, children);
const side = { height: "100%", grow: 1, basis: 0, minWidth: 0, align: "center", gap: 2, overflow: "fold" } as const;

// A card: a title with a word beside it, then its rows; open while the item is pointed at, or by a press.
const card = (id: string, open: Signal<boolean>, title: Operand<string>, note: Operand<string>, rows: Children[]) => hoverCard({ id: at(`${id}.card`), open, delay: 0.25, label: title }, [
  when(open, column({ id: at(`${id}.facts`), width: 264, gap: 6 }, [
    row({ id: at(`${id}.head`), align: "center", height: 22 }, [words(`${id}.title`, title, { style: "label", color: "text" }), push(`${id}.push`), words(`${id}.note`, note)]),
    separator({ id: at(`${id}.line`) }),
    ...rows,
  ])),
]);
const fact = (id: string, key: string, value: Operand<string>) =>
  row({ id: at(id), gap: 16, height: 20, align: "center" }, [words(`${id}.what`, say(key)), push(`${id}.push`), words(`${id}.is`, value, { color: "text" })]);
// A list's rows: a name, and how it stands (the row itself is the list's, named by its item).
const listed = (kind: string, name: Operand<string>, stands: Operand<string>, color: Operand<string>, before: Children[] = []) =>
  row({ gap: 8, height: 22, align: "center" }, [...before, words(`${kind}.name`, name, { color: "text" }), push(`${kind}.push`), words(`${kind}.stands`, stands, { color })]);

const title = project.title, kept = project.kept, tone = project.tone;
const branch = status.branch;
const back = steps.back, again = steps.again;
const who = now.who, seconds = now.seconds;
const frames = status.window.frames, nodes = status.window.nodes;
const moving = frames.moving, rate = frames.rate;
const rated = select(moving, say("rate", { rate }), say("still"));
const jobs = status.jobs, last_job = jobs.at(call("size", jobs).sub(1));
const active = status.plugins.active, failing = status.plugins.failed.gt(0);
const plugins_color = select(failing, "danger", "text_muted");

export default view("status.bar", row({ id: "status-bar", height: 40, grow: 1, align: "center" }, [
  // What this is: the project — a dot at its name's corner while something of it is not on disk —, its branch, and
  // the person's last step, back and again.
  half([
    margin("start"),
    row({ id: at("start"), ...side }, [
      tool("project", select(kept.eq(""), title, add(add(title, " · "), kept)), run("studio.save"), [
        stack({ id: at("name"), minWidth: 0, shrink: 1 }, [
          words("title", title, { style: "label", color: "text", minWidth: 0 }),
          when(tone.ne(""), box({ id: at("unsaved"), position: "absolute", right: -6, top: -1, width: 6, height: 6, radius: 3, background: tone })),
        ]),
      ], { shrink: 1, minWidth: 48 }),
      card("project", project_open, title, branch, [fact("kept", "kept", kept), fact("save", "save", keys.save)]),
      tool("branch", say("branch", { name: branch }), run("studio.open", { editor: "commits" }), [
        glyph("branch.icon", "branch", { size: 15 }), words("branch.name", branch, { priority: 1 }),
      ], { priority: 3 }),
      tool("undo", select(back.eq(""), say("undo_none"), say("undo", { what: back })), run("studio.undo"), [
        glyph("undo.icon", "undo", { color: select(back.eq(""), "text_disabled", "text_muted") }),
      ], { priority: 5, disabled: back.eq("") }),
      tool("redo", select(again.eq(""), say("redo_none"), say("redo", { what: again })), run("studio.redo"), [
        glyph("redo.icon", "redo", { color: select(again.eq(""), "text_disabled", "text_muted") }),
      ], { priority: 4, disabled: again.eq("") }),
      left_out("start"),
    ]),
  ]),
  // What goes on, and the way to everything: as wide whatever it says.
  row({
    id: at("field"), width: "28%", minWidth: 120, maxWidth: 420, shrink: 1, height: 26, paddingX: 10, gap: 8, align: "center",
    background: "surface", borderColor: "border", borderWidth: 1, radius: 8, clip: true, label: say("find"), onPress: run("studio.find"),
  }, [
    when(who.ne("").and(now.mine.not()), avatar({ id: at("who"), name: now.name, participant: now.number, size: 16 }), glyph("search", "search", { size: 14 })),
    words("words", select(who.eq(""), say("find"), now.words), { color: select(who.eq(""), "text_muted", "text"), grow: 1, minWidth: 0 }),
    words("keys", select(seconds.gt(0), say("seconds", { seconds }), keys.find), { color: "text_disabled", priority: 1 }),
  ]),
  // Who is here and what they may — the window's own —, then what runs: jobs, plugins, frames.
  half([
    row({ id: at("end"), ...side, justify: "end" }, [
      place("people", 40),
      place("waiting"),
      place("level", 21),
      place("review", 20),
      place("stop"),
      box({ id: at("line"), width: 1, height: 16, shrink: 0, background: "border_strong" }),
      when(call("size", jobs).gt(0).and(last_job.state.eq("running")), [
        tool("jobs", say("jobs_title"), set(jobs_open, jobs_open.not()), [
          glyph("jobs.icon", "clock", { color: "accent" }),
          number("jobs.seconds", say("seconds", { seconds: last_job.seconds }), 5, { color: "text", priority: 3 }),
        ], { priority: 7, selected: jobs_open }),
        card("jobs", jobs_open, say("jobs_title"), "", [
          each("jobs", (job) => listed("job", job.name,
            select(job.state.eq("running"), say("seconds", { seconds: job.seconds }), tr(add("status.bar.job_", job.state))),
            select(job.state.eq("failed"), "danger", "text_muted"))),
        ]),
      ]),
      tool("plugins", say("plugins", { count: active }), set(plugins_open, plugins_open.not()), [
        glyph("plugins.icon", "plug", { color: plugins_color }),
        number("plugins.count", fmt("{}", active), 2, { color: plugins_color, priority: 2 }),
      ], { priority: 6, selected: plugins_open }),
      card("plugins", plugins_open, say("plugins_title"), say("on", { count: active }), [
        each("plugins", (plugin) => listed("plugin", plugin.name,
          select(plugin.state.eq("active").and(call("has", plugin.longest_ms)), say("ms", { ms: plugin.longest_ms }), tr(add("status.bar.", plugin.state))),
          select(plugin.state.eq("failed"), "danger", "text_muted"),
          [box({
            id: at("plugin.lamp"), width: 6, height: 6, radius: 3,
            background: select(plugin.state.eq("failed"), "danger", select(plugin.state.eq("active"), "success", "text_disabled")),
          })])),
      ]),
      // The last frames as a line, level at rest: as wide as while something moves.
      tool("frames", rated, set(frames_open, frames_open.not()), [
        path({
          id: at("frames.trace"), d: select(moving, frames.line, "M0 20L100 20"), stroke: select(moving, "accent", "text_disabled"),
          strokeWidth: 4, viewBox: "0 0 100 40", width: 34, height: 14,
        }),
        number("frames.rate", select(moving, fmt("{}", rate), "–"), 3, { color: select(moving, "text_muted", "text_disabled"), priority: 1 }),
      ], { priority: 5, selected: frames_open }),
      card("frames", frames_open, say("runs"), rated, [
        when(moving, [
          path({ id: at("frames.last"), d: frames.line, stroke: "accent", strokeWidth: 2, viewBox: "0 0 100 40", width: 264, height: 48 }),
          fact("slowest", "slowest", say("rate", { rate: frames.low })),
          fact("work", "work", say("ms", { ms: frames.work_ms })),
          fact("missed", "missed", fmt("{}", frames.missed)),
        ]),
        fact("nodes", "nodes", say("drawn", { all: nodes.all, drawn: nodes.painted })),
        fact("drawn_by", "drawn_by", status.window.drawn_by),
      ]),
      left_out("end"),
    ]),
    margin("end"),
  ]),
]));
