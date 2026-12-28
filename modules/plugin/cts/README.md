# mstudio.plugin.cts

The plugin suite ([workbench.cts](https://github.com/meng-engine/workbench/tree/main/modules/cts)) as Meng Studio runs it: a plugin held in a host that gives `workbench@1` and `studio@1`, beside a workbench with an empty layout.

```cpp
import mstudio.plugin.cts;
mstudio::plugin::cts::declare("plugins/notes");                          // mtest's cases: notes/plugin.manifest, …
const mlibs::cts::Tally tally = mstudio::plugin::cts::check("plugins/notes");   // the same cases, counted here
```

## Agent surface

None of its own: `mstudio plugin check DIR` answers its records, one a case, then the totals.
