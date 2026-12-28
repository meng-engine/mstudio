// The suite as Meng Studio runs it (cts.cppm).
module mstudio.plugin.cts;

import std;
import meng.agent;
import meng.agent.control;

namespace mstudio::plugin::cts {

namespace {

struct Studio final : workbench::cts::Beside {
    Workbench workbench;
    Studio(workbench::PluginHost& host, std::shared_ptr<meng::agent::control::Levels> levels) : workbench(Layout{}, host) {
        workbench.govern({.access = {}, .levels = std::move(levels), .approvals = {}, .claims = {}, .facts = {}, .changes = {}, .clock = {}});
    }
    std::vector<meng::agent::Subject*> subjects() override { return {&workbench}; }
};

}  // namespace

workbench::cts::Room room() {
    return {.options = &host_options, .beside = [](workbench::PluginHost& host, std::shared_ptr<meng::agent::control::Levels> levels) -> std::unique_ptr<workbench::cts::Beside> {
                return std::make_unique<Studio>(host, std::move(levels));
            }, .files = [](workbench::PluginHost& host, std::string name) -> std::unique_ptr<meng::agent::DesignSubject> { return std::make_unique<PluginDesign>(host, std::move(name)); }};
}

void declare(const std::filesystem::path& directory, std::vector<Provided> provided, std::source_location at) {
    workbench::cts::declare({.directory = directory, .provided = std::move(provided), .room = room()}, {}, at);
}

mlibs::cts::Tally check(const std::filesystem::path& directory, std::vector<Provided> provided) {
    return workbench::cts::check({.directory = directory, .provided = std::move(provided), .room = room()});
}

}  // namespace mstudio::plugin::cts
