// mstudio:records — where what a project keeps of its making is: the record of each session's work, the history with the
// proposals nobody took, the remarks and reviews. In the project, `.mstudio/`, unless it says another directory: the
// sources of a project may be everybody's and how they came to be somebody's own.
export module mstudio:records;

import std;

export namespace mstudio {

// `work/`, `history/` and `reviews/` are in it.
[[nodiscard]] std::filesystem::path records_of(const std::filesystem::path& project);
// They are kept there from now on (the project's own `.mstudio`: there again); nothing that is kept already is moved. The project
// remembers it for this machine alone (`.mstudio/records`), which is no source of it.
[[nodiscard]] std::expected<void, std::string> keep_records(const std::filesystem::path& project, const std::filesystem::path& directory);

}  // namespace mstudio
