// mstudio — Meng Studio's core (the design 2026-12-20, D-329–D-351): the foundation every editor is a plugin of and
// the generic editor itself, over workbench's plugins. Its parts, each a partition:
//
//   :layout    the workbench's layout, `workbench@1`: windows of areas, the canvas and its cards
//   :records   where a project keeps the records of its making
//   :declared  the kinds' define module (`mstudio/define`) and their declarations evaluated to snapshots
//   :workbench the workbench as a subject: its layout, selections, plugins and settings, changed by `workbench.*`
//   :plugin_files  the files of a project's own plugins among its sources (`project.edit`)
//   :plugin_design a plugin as a designed subject: its files its sources, edited and kept in a history (`plugin.*`)
//   :project_history a project as one design: every domain's sources put in together and kept in a history (`project.*`)
//   :replay_design a replay (replay@1) as a designed subject: its steps cut, put back, reordered, captioned, paced (`replay.*`)
//   :status    the workbench at a glance: what the window's bar shows and `workbench.status` answers
//   :catalog   the workbench's catalog (workbench.ops.xdef.ts, generated); :plugin_catalog the plugin's (plugin.ops.xdef.ts);
//              :project_catalog the project's (project.ops.xdef.ts); :replay_catalog the replay's (replay.ops.xdef.ts)
export module mstudio;

export import workbench;
export import :layout;
export import :records;
export import :declared;
export import :plugin_files;
export import :plugin_design;
export import :plugin_catalog;
export import :project_history;
export import :project_catalog;
export import :replay_design;
export import :replay_catalog;
export import :workbench;
export import :status;
export import :catalog;
