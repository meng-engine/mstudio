// The studio over its plugins (workbench's host): a designer entered in the canvas's place and left, a service that is a
// person's to enable.
import std;
import mlibs.json;
import mlibs.quote;
import mstudio;
import workbench;
import openas;
import meng.agent.cts;
import meng.agent.control;
import mcpplibs.mtest;
import mcpplibs.os;

using namespace mcpplibs::mtest;
namespace agent = meng::agent;

namespace {

std::filesystem::path itself;

workbench::Manifest manifest(std::string name, std::vector<std::string> needs = {}, std::string base = "workbench@1") {
    workbench::Manifest out;
    out.name = std::move(name);
    out.version = {0, 1, 0};
    out.role = workbench::Role::service;
    out.tier = workbench::Tier::builtin;
    out.base = std::move(base);
    for (std::string& requirement : needs) out.requirements.push_back({.name = std::move(requirement), .range = "^0.1"});
    return out;
}

// A built-in plugin serving the suite's sample design.
struct PosterPlugin final : workbench::Plugin {
    meng::agent::cts::Poster poster;
    std::vector<agent::Subject*> subjects() override { return {&poster}; }
};

std::vector<std::string> asked(agent::Session& session, std::string_view line) {
    std::vector<std::string> out;
    session.request(line, [&](std::string_view record) { out.emplace_back(record); });
    return out;
}

}  // namespace

static UTest cases{"mstudio.plugins", [] {
    "a designer has an interface of its own: the nearest that opens a node is entered in the canvas's place, and left"_test = [] {
        workbench::PluginHost host{mstudio::host_options()};
        host.add_builtin(manifest("poster"), [](const workbench::Manifest&) { return std::make_unique<PosterPlugin>(); });
        expect(fatal(host.enable("poster").has_value()));
        auto read = mstudio::read_layout(R"({"$format":"workbench@1","workbench":{"home":"canvas","windows":[{"id":"main","title":"P","root":{"area":"canvas","editor":"canvas"}}]}})", "layout");
        expect(fatal(read.has_value()));
        mstudio::Workbench workbench{*read, host};
        for (const std::string_view editor : {"canvas", "properties", "history"}) workbench.add_editor({.id = std::string(editor), .opens = {"design"}, .plugin = {}, .follows = false});
        workbench.add_editor({.id = "pen", .opens = {"shape"}, .plugin = {}, .follows = false});  // a tool of the canvas
        workbench.add_editor({.id = "layers", .opens = {"layer"}, .plugin = {}, .follows = false,
                              .layout = R"({"split":"row","sizes":[3,1],"children":[{"area":"layers","editor":"layers","of":"@"},{"area":"properties","editor":"properties"}]})"});
        const auto found = workbench.designer_of("poster", "sky/sun");
        expect(fatal(found.has_value())) << (found ? "" : found.error());
        expect(eq(found->editor, std::string("layers")) && eq(found->of, std::string("sky"))) << found->editor << found->of;
        expect(!workbench.designer_of("poster", "sky/none").has_value() && !workbench.designer_of("nobody", "sky").has_value());
        agent::SubjectSession session({&workbench});
        // What was opened beside the canvas is there again after it.
        expect(std::ranges::any_of(asked(session, R"({"op":"workbench.area.open","editor":"history","side":"right"})"), [](const std::string& record) { return record.contains("\"exitCode\":0"); }));
        const std::string before = mstudio::write_layout(workbench.layout());
        expect(before.contains("history") && !workbench.in_designer()) << before;
        const std::vector<std::string> entered = asked(session, R"({"op":"workbench.designer.enter","subject":"poster","of":"sky/sun"})");
        expect(workbench.in_designer()) << (entered.empty() ? std::string() : entered.front());
        const auto areas = mstudio::areas_of(workbench.layout());
        expect(fatal(eq(areas.size(), std::size_t{2})));
        expect(areas[0]->editor == "layers" && areas[0]->of == "sky" && areas[0]->subject == "poster" && areas[1]->editor == "properties" && areas[1]->of.empty());
        (void)asked(session, R"({"op":"workbench.designer.leave"})");
        expect(!workbench.in_designer() && mstudio::write_layout(workbench.layout()) == before);
        // A tool has no interface to enter; a layout that does not read is a problem of the manifest, at its place.
        expect(std::ranges::any_of(asked(session, R"({"op":"workbench.designer.enter","subject":"poster","of":"sky/sun","editor":"pen"})"), [](const std::string& record) { return record.contains("a tool of the canvas"); }));
        expect(!mstudio::designer_layout(R"({"split":"row","children":[]})").has_value());
    };

    "a service is a person's to enable, whoever asks: what it would run said; described, its program's state and bounds with it"_test = [] {
        // Its program is this one, answering nothing: what a service that runs does is workbench's service_test's.
        const auto directory = std::filesystem::path(temp_dir()) / "plugins" / "trouble";
        std::filesystem::create_directories(directory);
        expect(fatal(mcpplibs::os::fs::write_atomic(directory / "trouble.ops.xdef.json", R"({"$format":"ops@2","ops":{"product":"trouble","doc":"A table","operations":[{"name":"trouble.say","effect":"read","summary":"Say something","result":"json"}]}})").has_value()));
        expect(fatal(mcpplibs::os::fs::write_atomic(directory / "trouble.plugin.xdef.json",
                                                    std::format(R"({{"$format":"plugin@1","plugin":{{"name":"trouble","version":"0.1.0","role":"service","tier":"service","entry":{},"arguments":["--serve"],"catalogs":["trouble.ops.xdef.json"],"effects":["read"]}}}})",
                                                                mlibs::quote::json(mcpplibs::os::fs::utf8(itself)))).has_value()));
        workbench::PluginHost host{mstudio::host_options()};
        const auto problems = host.discover(directory.parent_path());
        expect(fatal(problems.empty())) << workbench::to_text(problems);
        mstudio::Workbench workbench(mstudio::Layout{}, host);
        std::string said;
        const auto ask = [&](openas::Actor who, std::string_view request) {
            said.clear();
            agent::SubjectSession({&workbench}, {.actor = std::move(who)}).request(request, [&](std::string_view record) { said += std::string(record) + "\n"; });
            return said.contains(R"("exitCode":0)");
        };
        expect(!ask({openas::Kind::agent, "helper", {}}, R"({"op":"workbench.plugin.enable","name":"trouble"})") && said.contains("needs-answer") && said.contains("would run on this machine") &&
               said.contains("without the network")) << said;
        expect(host.find("trouble")->state == workbench::PluginState::found);
        expect(ask({openas::Kind::person, "ana", {}}, R"({"op":"workbench.plugin.enable","name":"trouble","answer":"yes"})")) << said;
        expect(ask({openas::Kind::person, "ana", {}}, R"({"op":"workbench.plugin.describe","name":"trouble"})") && said.contains(R"("service":{"state":)") && said.contains(std::format(R"("bounds":{{"memory":"{}")", workbench::service_bounds().memory))) << said;
    };
}};

int main(int argc, char** argv) {
    if (argc > 1 && std::string_view(argv[1]) == "--serve") {
        for (std::string line; std::getline(std::cin, line);) {}
        return 0;
    }
    itself = std::filesystem::absolute(argv[0]);
    return mcpplibs::mtest::run(argc, argv);
}
