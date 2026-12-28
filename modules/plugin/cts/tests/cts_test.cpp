// The plugin suite as Meng Studio runs it: the templates `mstudio plugin new` writes pass it, held beside its workbench,
// and one whose editor's place no layout of Meng Studio has does not read.
import std;
import mstudio.plugin.cts;
import mcpplibs.mtest;
import mcpplibs.os;

using namespace mcpplibs::mtest;
namespace plugin_cts = mstudio::plugin::cts;

namespace {

std::filesystem::path made(std::string name, workbench::Role role, workbench::Face face = workbench::Face::editor) {
    const auto directory = std::filesystem::temp_directory_path() / "mstudio-plugin-cts" / name;
    std::error_code error;
    std::filesystem::remove_all(directory, error);
    if (const auto written = workbench::write_plugin(directory, {.name = name, .role = role, .face = face, .tier = workbench::Tier::script, .author = {}}); !written) std::println("{}", written.error());
    return directory;
}

}  // namespace

static UTest cases{"mstudio.plugin.cts", [] {
    plugin_cts::declare(made("notes", workbench::Role::view));
    plugin_cts::declare(made("keeper", workbench::Role::domain));
    plugin_cts::declare(made("strip", workbench::Role::view, workbench::Face::bar));

    "a plugin of a desktop's is refused, saying what Meng Studio gives"_test = [] {
        const auto directory = made("finder", workbench::Role::view);
        const auto file = directory / "finder.app.xdef.ts";
        std::string text = mcpplibs::os::fs::read(file).value_or("");
        text.replace(text.find("studio: {"), 9, "desk: {");
        text.replace(text.find("  entry: "), text.find("  places: ") - text.find("  entry: "), "");
        text.replace(text.find("editors: ["), 10, "find: [");
        text.replace(text.find("opens: [\"finder\"], "), std::string_view("opens: [\"finder\"], ").size(), "");
        expect(mcpplibs::os::fs::write_atomic(file, text).has_value());
        const auto tally = plugin_cts::check(directory);
        expect(!tally.ok() && tally.text().contains("has views for a desktop, and none of its places are here")) << tally.text();
    };
}};
