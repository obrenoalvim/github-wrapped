# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- The GitHub API rate limit shows under the form when 15 requests or fewer are left, with a hint to paste a token.
- Results are cached for 10 minutes per user, kept apart for searches with and without a token, so repeating a search does not spend requests. Incomplete results are not cached, so a failed count is tried again.
- A clear message appears when there is no connection to GitHub.

### Changed

- The build and test tools moved to Vite 8 and Vitest 5. The previous versions had known security issues.

### Fixed

- When no repository has stars, the top repository is the most recent one, not the oldest.
- A rejected token and the 429 rate limit have their own messages.
- The real contribution heatmap works in the published build too. The token goes straight from the browser to GitHub, with no proxy in between.
- "Open issues" counted every issue the user ever opened, closed ones included, so it is now called "issues opened".
- The first poster waits for its fonts instead of being drawn with a fallback font.
- Long names and long language names no longer run past the edge or over the bars.
- Fields, the poster and the selected orientation are announced by screen readers.
- The poster and the page badge show the year the data covers, so from January to June they show the previous year.
