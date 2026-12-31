# Locked in dashboard

A personal dashboard that runs as a private Claude artifact. `dashboard/src/` is what you edit, `dashboard/assets/` the art and libraries. `npm run build` puts both in `dashboard/dist/`, which is what the artifact serves. Building needs only Node.

## Set it up for someone

Do this when they ask to set it up. Use the claude-artifacts tools, and read that server's `guide` topic `pages` first.

1. Check it isn't up already: `list_artifacts` with query "Locked in". If they own one, ask before making a second.
2. `npm run build`.
3. `publish_files` with every file in `dashboard/dist/`, each `as` its plain file name. Title "Locked in", icon "chart", no slug. A new artifact is visible only to them. Keep it that way.
4. `read_declaration`, then `declare_capabilities` with the whole content of `dashboard/capabilities.json` and the version it returned. Without this nothing they log is saved.
5. `db_write`, one `set` on `guide/claude` with the content of `setup/guide.json`. It tells later chats how to log for them.
6. Read it back: `list_files` has every file in `dist/` with the same sha256 (`index.html` can differ if you gave the artifact another title), `read_declaration` lists every capability, and `db_get` finds `guide/claude`. Say what you checked. You can't open the page as them, so ask them to.
7. Give them the link, and tell them these three things:
   - Click **Share** and check it says **Only people invited** before typing anything personal.
   - Answer the interview: it is what sets the dashboard up around their goals. Skip gives them the original setup with the goals left blank, and Settings, **Redo the interview** brings it back.
   - **Download it as an app.** On a computer: open it in the Claude app for Mac or Windows (updated), then **Share**, **Install as app**. On a phone: the Claude app, **Artifacts** tab.

If the artifact tools aren't there, say so and stop. Don't put the page on a public website instead: it saves people's health and money notes, and only works inside Claude.

## Change it later

Edit `dashboard/src/`, run `npm run check`, look at the page yourself, then `publish_files` with the changed files, their slug and the live `base_version`. Their data is in the artifact's database, so a new version doesn't touch it. `npm run check` needs Playwright (`npm install`, then `npx playwright install chromium`).

- Don't change field names in saved data without converting what is already saved.
- Never put anything they logged into this repo.
- Never make up a health number, a dose or a goal. Blank stays blank.
- Everything a person or a connector typed is text, never markup. Use the page's `esc()`.
- Tests that touch the calendar use a stand-in. Never test with a real calendar write.

## Log for them from a chat

Read `guide/claude` in the artifact's database and follow it. Don't edit the page to log something.
