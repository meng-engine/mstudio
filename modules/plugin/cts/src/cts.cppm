// mstudio.plugin.cts — the plugin suite (workbench.cts) as Meng Studio runs it: a plugin held in a host that gives Meng
// Studio's interfaces, beside a workbench with an empty layout.
//
//     import mstudio.plugin.cts;
//     mstudio::plugin::cts::declare("plugins/notes");                  // mtest's cases: notes/plugin.manifest, …
//     const auto tally = mstudio::plugin::cts::check("plugins/notes");  // the same cases, counted here
export module mstudio.plugin.cts;

import std;
export import mstudio;
export import workbench.cts;

export namespace mstudio::plugin::cts {

using workbench::cts::Provided;
using workbench::cts::case_ids;
using workbench::cts::passed;
using workbench::cts::report;

// Meng Studio, as the program a plugin is checked for.
[[nodiscard]] workbench::cts::Room room();
void declare(const std::filesystem::path& directory, std::vector<Provided> provided = {}, std::source_location at = std::source_location::current());
[[nodiscard]] mlibs::cts::Tally check(const std::filesystem::path& directory, std::vector<Provided> provided = {});

}  // namespace mstudio::plugin::cts
