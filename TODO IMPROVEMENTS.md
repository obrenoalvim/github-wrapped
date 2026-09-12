# TODO IMPROVEMENTS

> Last updated: 2026-09-12

## Pending Changes

### Weak keyboard-focus indicator on the username input
- **Category:** UI-UX
- **What:** `.prompt__input` sets `outline: none` and relies solely on the parent `.prompt__row:focus-within` border-color change (line/panel color to `--accent`) to show focus. That's a fairly subtle contrast shift against the dark panel background.
- **Where:** `src/styles/main.css:181-205`
- **Why:** may not meet WCAG 2.4.7 (focus visible) contrast expectations for all users; a visible box-shadow/outline on focus would be more robust than a border-color swap alone.
- **Risk:** purely visual, but changes the look of the primary input — worth a design call rather than a silent change.
- **Effort:** Low

### No visibility into unauthenticated GitHub REST rate limit before it's hit
- **Category:** Feature
- **What:** Without a token, `fetchAllRepos`/`fetchUser` share GitHub's unauthenticated 60 req/hr limit. Users only find out via the error screen after submitting. Could show remaining calls (from the `x-ratelimit-remaining` response header) proactively, e.g. in the token hint.
- **Where:** `src/js/services/github-api.js` (`ghFetch`), `src/js/app.js`
- **Why:** surfacing the limit before a failed request would make the "why paste a token" case clearer, and reduce confused re-submits from users who don't know they're close to the cap.
- **Risk:** low, but it's a new UI element / behavior, not a bug fix.
- **Effort:** Medium
