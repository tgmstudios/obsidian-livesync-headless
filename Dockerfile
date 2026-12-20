ARG NODEVER=lts
FROM docker.io/library/node:${NODEVER}-slim

WORKDIR /app
COPY package.json package-lock.json .
# TODO: Install deps into global (for improved docker caching)
# We're being very specific about what we're copying because this project
# includes a lot of cruft that's not necessary in the container.
COPY src/ src/
# TODO: Do `npm ci`-like install
# TODO: Use user-specific $HOME
RUN --mount=type=cache,dst=/root/.npm --mount=type=tmpfs,dst=/tmp npm ci --omit=dev

COPY --chmod=+rx <<"EOF" /usr/local/bin/obsidian-sync
#!/usr/bin/bash
cd /app
exec node /app/src/sync.mjs "$@"
EOF

ENV LIVESYNC_CONFIG=/etc/livesync.json
ENV LIVESYNC_STATE=/var/run/livesync-state.json
CMD ["obsidian-sync", "--daemon"]