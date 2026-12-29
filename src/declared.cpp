// mstudio:declared (declared.cppm): Meng Studio's own kinds, declared in TypeScript, evaluated to their snapshots.
module mstudio;

import std;
import mlibs.json;
import mlibs.ts;
import workbench;

namespace mstudio {

std::string define_module() {
    constexpr std::array kinds{mlibs::ts::DefinedKind{"workbench", 1}, mlibs::ts::DefinedKind{"requests", 1}};
    return mlibs::ts::define_module(kinds);
}

std::expected<std::string, std::vector<mlibs::json::Problem>> declared_snapshot(const std::filesystem::path& file, std::string_view kind, mlibs::ts::DataOptions beside) {
    beside.modules.push_back({std::string(define_name), define_module()});
    return workbench::declared_snapshot(file, kind, std::move(beside));
}

}  // namespace mstudio
