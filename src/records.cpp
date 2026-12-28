module mstudio;

import std;
import mcpplibs.os;

namespace mstudio {

namespace fs = mcpplibs::os::fs;

std::filesystem::path records_of(const std::filesystem::path& project) {
    const auto said = fs::read(project / ".mstudio" / "records");
    std::string_view line = said ? std::string_view(*said) : std::string_view();
    line = line.substr(0, line.find_first_of("\r\n"));
    return line.empty() ? project / ".mstudio" : fs::from_utf8(line);
}

std::expected<void, std::string> keep_records(const std::filesystem::path& project, const std::filesystem::path& directory) {
    const auto file = project / ".mstudio" / "records";
    std::error_code error;
    const auto at = std::filesystem::absolute(directory, error).lexically_normal();
    if (at == std::filesystem::absolute(project / ".mstudio", error).lexically_normal()) {
        std::filesystem::remove(fs::extended(file), error);
        if (error) return std::unexpected(std::format("{}: {}", fs::utf8(file), error.message()));
        return {};
    }
    std::filesystem::create_directories(fs::extended(at), error);
    if (error) return std::unexpected(std::format("{}: {}", fs::utf8(at), error.message()));
    std::filesystem::create_directories(fs::extended(file.parent_path()), error);
    if (const auto written = fs::write_atomic(file, fs::utf8(at) + "\n"); !written) return std::unexpected(std::format("{}: {}", fs::utf8(file), written.error().message()));
    return {};
}

}  // namespace mstudio
