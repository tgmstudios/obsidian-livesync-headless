# Note: Currently need 23.11.0/v22.15.0 because of execve in the scripts below.
ARG NODEVER=lts
# Can't use alpine because need bash for bounce
FROM docker.io/library/node:${NODEVER}-alpine

WORKDIR /app
COPY package.json package-lock.json .
# TODO: Install deps into global (for improved docker caching)
# We're being very specific about what we're copying because this project
# includes a lot of cruft that's not necessary in the container.
COPY src/ src/
# TODO: Do `npm ci`-like install
# TODO: Use user-specific $HOME
RUN --mount=type=cache,dst=/root/.npm --mount=type=tmpfs,dst=/tmp npm ci --omit=dev

COPY --chmod=+rx container/livesync.js /usr/local/bin/livesync
COPY --chmod=+rx container/entrypoint.js /usr/local/bin/docker-entrypoint

ENV LIVESYNC_CONFIG=/etc/livesync.json
ENV LIVESYNC_STATE=/var/run/livesync-state.json
ENTRYPOINT ["/usr/local/bin/docker-entrypoint"]
CMD ["obsidian-sync", "--daemon"]