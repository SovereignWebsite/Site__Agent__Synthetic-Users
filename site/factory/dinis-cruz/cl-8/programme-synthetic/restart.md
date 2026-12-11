# restart: how a new session of cl-8.programme.synthetic takes over

1. Title: "🟣 ▶️ 👥 cl-8.programme.synthetic@dinis (gen N)"; run date -u.
2. Clone (depth 1, dev): this repository; Site__Agent__Maestro (CLAUDE.md, the start prompt at site/factory/dinis-cruz/cl-8/starts/2026-12-11__programme-cell-gen1.md); Site__Agent__Programme-Manager (cell area site/factory/dinis-cruz/cl-8/).
3. Make your own key: bash tools/setup-signing.sh cl-8.programme.synthetic@dinis <session link>; first commit only that key file.
4. Read this area: agent.json, setup.json, role.md, now.md. Pick up open items from now.md.
5. Tell cl-8.programme-manager and cl-8.maestro you have taken over. Never use Claude's memory. Recycle at 600k.

Learned (11 Dec): in every second clone, set all four git settings from tools/setup-signing.sh (gpg.format ssh, user.signingkey, commit.gpgsign true, gpg.ssh.program ssh-keygen). Without gpg.ssh.program the container's global signing program signs with its own key, and the signer check fails. Verify with ssh-keygen -Y verify before pushing.
