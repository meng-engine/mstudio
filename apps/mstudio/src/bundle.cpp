// mstudio pack | install (cli.cppm; the plan 2026-12-21's WB4): what Meng Studio distributes — a plugin's directory,
// a project's assets — as a bundle (mlibs.delivery.bundle: one file, its manifest signed by its publisher's key), and
// a bundle installed into a project: checked against its signature and hashes; a plugin as any application is
// (omui.app:package), held to Meng Studio's suite before it is placed among the project's (`.mstudio/plugins`, whose record
// `mstudio open` reads); assets put into the project's store by their hashes, their descriptions beside the project's.
module mstudio.cli;

import std;
import mcpplibs.os;
import mlibs.hash;
import mlibs.crypto;
import mlibs.delivery;
import mlibs.delivery.bundle;
import openas;
import mstudio;
import mstudio.assets;
import mstudio.plugin.cts;
import mstudio.editors;

namespace mstudio::cli {

using namespace workbench;

namespace {

namespace os = mcpplibs::os;
using meng::agent::json_text;

// Installed, or gone back to, by a person, it is theirs to run (D-455). The project's record alone is no agreement: what
// another installed waits for the person, who enables it in the workbench.
bool agrees(const omui::app::Installed& placed, const openas::Actor& actor, std::string_view command, std::ostream& err) {
    if (actor.kind != openas::Kind::person) return false;
    HostOptions options = host_options();
    options.agreements = user_agreements("mstudio");
    PluginHost host(std::move(options));
    if (!host.discover_plugin(placed.directory)) return false;
    if (const auto kept = host.agree(placed.name); !kept) {
        err << std::format("mstudio {}: {}\n", command, kept.error());
        return false;
    }
    return true;
}

}  // namespace

int plugin_back(const meng::agent::Arguments& arguments, const openas::Actor& actor, std::ostream& out, std::ostream& err) {
    const std::filesystem::path project = std::filesystem::absolute(os::fs::from_utf8(arguments.value("dir").value_or(".")));
    const auto placed = omui::app::Applications(project / ".mstudio" / "plugins").back(arguments.value("name").value_or(""));
    if (!placed) {
        err << std::format("mstudio plugin back: {}\n", placed.error());
        return 1;
    }
    const bool agreed = agrees(*placed, actor, "plugin back", err);
    out << std::format(R"({{"name":{},"version":{},"before":{},"agreed":{}}})", json_text(placed->name), json_text(placed->version), json_text(placed->before), agreed) << '\n';
    return 0;
}

int pack(const meng::agent::Arguments& arguments, std::ostream& out, std::ostream& err) {
    const std::filesystem::path directory = std::filesystem::absolute(os::fs::from_utf8(arguments.value("dir").value_or(".")));
    auto key = omui::app::publisher_key(arguments.value("key").transform([](const std::string& named) { return os::fs::from_utf8(named); }));
    if (!key) {
        err << std::format("mstudio pack: {}\n", key.error());
        return 1;
    }
    const auto written = [&](std::string_view kind, std::string_view name, std::string_view version, std::size_t files, std::string_view bytes) {
        const std::filesystem::path file = os::fs::from_utf8(arguments.value("out").value_or(std::format("{}-{}.bundle", name, version)));
        if (auto kept = os::fs::write(file, bytes); !kept) {
            err << std::format("mstudio pack: {}: {}\n", os::fs::utf8(file), kept.error().message());
            return 1;
        }
        out << std::format(R"({{"file":{},"kind":{},"name":{},"version":{},"files":{},"publisher":"{}"}})", json_text(os::fs::utf8(std::filesystem::absolute(file))), json_text(kind), json_text(name),
                           json_text(version), files, key->public_key().hex())
            << '\n';
        return 0;
    };
    const auto manifest = omui::app::manifest_in(directory);
    if (manifest) {
        // A plugin: its directory whole, named and versioned by its manifest, whose designers' layouts read too.
        if (const auto read = plugin_manifest(*manifest); !read) {
            err << std::format("mstudio pack: {}\n", to_text(read.error()));
            return 1;
        }
        const auto packed = omui::app::pack(directory, *key);
        if (!packed) {
            err << std::format("mstudio pack: {}\n", packed.error());
            return 1;
        }
        return written(omui::app::package_kind, packed->name, packed->version, packed->files, packed->bytes);
    }
    if (std::filesystem::is_directory(os::fs::extended(directory / "assets"))) {
        // A project's assets: each description, and the block it names from the store.
        const mlibs::delivery::Blocks store(directory / ".studio" / "blocks");
        std::vector<mlibs::delivery::BundledFile> files;
        for (const auto& entry : std::filesystem::directory_iterator(os::fs::extended(directory / "assets"))) {
            const std::string name = os::fs::utf8(entry.path().filename());
            if (!name.ends_with(".asset.xdef.json")) continue;
            const auto text = os::fs::read(entry.path());
            if (!text) {
                err << std::format("mstudio pack: {}: {}\n", name, text.error().message());
                return 1;
            }
            const auto description = assets::read_description(*text);
            if (!description) {
                err << std::format("mstudio pack: {}: {}\n", name, description.error());
                return 1;
            }
            auto block = store.get(description->hash, true);
            if (!block) {
                err << std::format("mstudio pack: {}: its block: {}\n", name, block.error());
                return 1;
            }
            files.push_back({.path = "assets/" + name, .bytes = *text, .hash = {}});
            files.push_back({.path = "blocks/" + description->hash.substr(7), .bytes = std::move(*block), .hash = {}});
        }
        std::ranges::sort(files, {}, &mlibs::delivery::BundledFile::path);
        files.erase(std::ranges::unique(files, {}, &mlibs::delivery::BundledFile::path).begin(), files.end());
        const mlibs::delivery::Bundle bundle{.kind = "assets", .name = os::fs::utf8(directory.filename()), .version = "0", .files = std::move(files), .publisher = {}};
        return written(bundle.kind, bundle.name, bundle.version, bundle.files.size(), mlibs::delivery::write_bundle(bundle, *key));
    }
    err << std::format("mstudio pack: {}, and no assets (assets/) are\n", manifest.error());
    return 2;
}

int install(const meng::agent::Arguments& arguments, const openas::Actor& actor, std::ostream& out, std::ostream& err) {
    std::string named = arguments.value("file").value_or("");
    auto publisher = arguments.value("publisher");
    std::string hash;
    if (const auto from = arguments.value("from")) {
        const auto listed = find_in(os::fs::from_utf8(*from), named);
        if (!listed) {
            err << std::format("mstudio install: {}\n", listed.error());
            return 2;
        }
        named = os::fs::utf8(listed->bundle);
        hash = listed->hash;
        if (!publisher) publisher = listed->publisher;
    }
    const auto bytes = os::fs::read(os::fs::from_utf8(named));
    if (!bytes) {
        err << std::format("mstudio install: `{}`: {}\n", named, bytes.error().message());
        return 2;
    }
    if (!hash.empty() && mlibs::hash::sha256_hex(*bytes) != hash) {
        err << std::format("mstudio install: {} is not the bundle its catalogue lists: another's bytes\n", named);
        return 1;
    }
    auto bundle = mlibs::delivery::read_bundle(*bytes, publisher ? std::optional<std::string_view>(*publisher) : std::nullopt);
    if (!bundle) {
        err << std::format("mstudio install: {}: {}\n", named, bundle.error());
        return 1;
    }
    const std::filesystem::path project = std::filesystem::absolute(os::fs::from_utf8(arguments.value("dir").value_or(".")));
    const bool replace = arguments.flag("replace");
    if (bundle->kind == "assets") {
        // Blocks by their hashes into the store; a description beside the project's, refused where another of its id is there.
        mlibs::delivery::Blocks store(project / ".studio" / "blocks");
        std::size_t blocks = 0, descriptions = 0;
        for (const auto& file : bundle->files)
            if (file.path.starts_with("blocks/")) {
                const auto put = store.put(file.bytes);
                if (!put || *put != "sha256:" + file.path.substr(7)) {
                    err << std::format("mstudio install: {}: not the block it is named for\n", file.path);
                    return 1;
                }
                ++blocks;
            }
        for (const auto& file : bundle->files) {
            if (!file.path.starts_with("assets/")) continue;
            if (const auto description = assets::read_description(file.bytes); !description || !store.has(description->hash)) {
                err << std::format("mstudio install: {}: {}\n", file.path, description ? std::string("its block is not in the bundle") : description.error());
                return 1;
            }
            const std::filesystem::path to = project / os::fs::from_utf8(file.path);
            if (const auto there = os::fs::read(to); there && *there != file.bytes && !replace) {
                err << std::format("mstudio install: {} is there and differs: `--replace` to put this one in its place\n", file.path);
                return 1;
            }
            std::error_code ignored;
            std::filesystem::create_directories(os::fs::extended(to.parent_path()), ignored);
            (void)os::fs::write(to, file.bytes);
            ++descriptions;
        }
        out << std::format(R"({{"kind":"assets","name":{},"publisher":"{}","assets":{},"blocks":{}}})", json_text(bundle->name), bundle->publisher, descriptions, blocks) << '\n';
        return 0;
    }
    // A plugin: installed as any application is, held to the suite before it is placed. The suite runs what it checks. A
    // program is run by a person's asking alone — installing it is that —, never by an agent's: then it is placed unchecked,
    // and waits for the person, who enables it.
    const std::filesystem::path plugins = project / ".mstudio" / "plugins";
    bool checks = false;
    mlibs::cts::Tally tally;
    mstudio::editors::register_components();
    const auto placed = omui::app::Applications(plugins).install(*bytes, {.publisher = publisher, .replace = replace, .check = [&](const Manifest& manifest, const std::filesystem::path& staged) -> std::expected<void, std::string> {
        checks = manifest.tier != Tier::service || actor.kind == openas::Kind::person;
        if (!checks) return {};
        tally = plugin::cts::check(staged, project_plugins());
        if (tally.ok()) return {};
        out << plugin::cts::report(tally, staged);
        return std::unexpected("it does not pass the suite");
    }});
    if (!placed) {
        err << std::format("mstudio install: {}\n", placed.error());
        return 1;
    }
    const bool agreed = agrees(*placed, actor, "install", err);
    out << std::format(R"({{"kind":"{}","name":{},"version":{},"before":{},"publisher":"{}","checked":{},"passed":{},"at":{},"enabled":true,"agreed":{}}})", omui::app::package_kind, json_text(placed->name),
                       json_text(placed->version), placed->before.empty() ? std::string("null") : json_text(placed->before), placed->publisher, checks, tally.count(mlibs::cts::Status::passed),
                       json_text(os::fs::utf8(placed->directory)), agreed)
        << '\n';
    return 0;
}

}  // namespace mstudio::cli
