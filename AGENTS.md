# MotoGP project instructions

These rules apply throughout the repository.

## Before making changes

- Always share a brief plan with the user before starting implementation. Include how you will verify the changes.
- If the request is unclear or lacks details needed to proceed, ask the user for clarification before implementing the affected part.
- Use the relevant skills and workflows from [ECC](https://github.com/affaan-m/ECC). If a skill is unavailable locally, say so and follow the published workflow manually where possible.

## Development

- Write all user-facing text in French. Code and documentation may be in English or French.
- Keep secrets in a local `.env` file and read them from environment variables. Add `.env` to `.gitignore` before storing secrets. Never hardcode or commit secrets.
- Update the relevant documentation alongside changes to behavior, setup, configuration, or workflows.

## Review and Git

- Before committing or pushing, review the changes for bugs and regressions, run relevant checks, and report any issues or checks you could not run.
- Get explicit user approval before committing and before pushing. Approval to commit alone does not authorize a push.

## Mobile releases

- Keep the installation QR pointed at the stable game URL in `docs/installation.md`. Never encode a version, expiring link, or credential. Regenerate and decode-check it if the address changes.
- Keep each commit releasable. Every approved push to `main`, including documentation changes, must test the pushed revision, deploy the web app, and update the latest GitHub Release with the same revision. A push containing multiple commits releases its tip. Local commits do not publish anything.
- Before asking for push approval, mention that a push to `main` publishes the game. After a push, verify the workflow, public QR destination, release assets, and deployed revision. Report failures and never claim an unverified deployment is live.
- Preserve existing saves across updates. Run `npm run android` before a release commit, verify the increasing version code and include `mobile/release/roll-and-race.apk`. Keep the original signing material outside Git. Verify the direct Android QR in addition to the game QR. The hosted Mac builds an unsigned IPA. Never describe that IPA as ready to install.
