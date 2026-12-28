// Where a project keeps the records of its making: beside its sources, or in a directory it names.
import std;
import mstudio;
import mcpplibs.mtest;
import mcpplibs.os;

using namespace mcpplibs::mtest;

static UTest cases{"mstudio.records", [] {
    "in the project; in a directory it names, for everybody who asks; there again"_test = [] {
        const auto project = std::filesystem::path(temp_dir()) / "film", aside = std::filesystem::path(temp_dir()) / "how it came to be";
        std::error_code error;
        std::filesystem::create_directories(project, error);
        expect(mstudio::records_of(project) == project / ".mstudio");
        expect(fatal(mstudio::keep_records(project, aside).has_value()));
        expect(mstudio::records_of(project) == aside.lexically_normal() && std::filesystem::is_directory(aside));
        expect(mstudio::keep_records(project, project / ".mstudio").has_value() && mstudio::records_of(project) == project / ".mstudio");
        // One that cannot be made is said, and what was so stays so.
        const auto file = std::filesystem::path(temp_dir()) / "a file";
        expect(mcpplibs::os::fs::write_atomic(file, "text").has_value());
        expect(!mstudio::keep_records(project, file / "in it").has_value() && mstudio::records_of(project) == project / ".mstudio");
    };
}};
