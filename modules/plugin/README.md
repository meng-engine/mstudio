# Meng Studio's plugin framework

What a plugin is made and held to with (the design 2026-12-20 §16, §17's `sdk/`): the template `mstudio plugin new` writes and the suite a plugin passes are the [workbench](https://github.com/meng-engine/workbench)'s; how Meng Studio runs that suite is here.

| Package | |
|---|---|
| [cts](cts) | `mstudio.plugin.cts`: the plugin suite with Meng Studio as the program, which `mstudio plugin check` runs |
