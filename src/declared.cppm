// mstudio:declared — the kinds Meng Studio owns (xdef, D-209), declared in TypeScript: `workbench@1` (a workbench's
// layout) and `requests@1` (requests at their seconds, which `mstudio work film` plays), each defined by `mstudio/define`
// (`defineWorkbench`, `defineRequests`) and evaluated deterministically to its snapshot. A plugin's kinds are workbench's.
export module mstudio:declared;

import std;
import mlibs.json;
import mlibs.ts;

export namespace mstudio {

inline constexpr std::string_view define_name = "mstudio/define";
// The define module's JavaScript: `defineWorkbench`, `defineRequests`.
[[nodiscard]] std::string define_module();

// A declaration's snapshot (workbench::declared_snapshot), Meng Studio's define module beside those given.
[[nodiscard]] std::expected<std::string, std::vector<mlibs::json::Problem>> declared_snapshot(const std::filesystem::path& file, std::string_view kind, mlibs::ts::DataOptions beside = {});

}  // namespace mstudio
