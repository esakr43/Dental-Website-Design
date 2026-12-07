# Gemstones Dentistry: the website and its dashboard in one image.
# The site is built when the container starts (docker/entrypoint.sh), because the build reads
# the clinic's content from the database.

FROM node:22-bookworm-slim AS deps
WORKDIR /app
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node . .
# The SQLite database and uploaded photos and videos live here (a Docker volume).
RUN mkdir -p data/media && chown -R node:node data && chown node:node /app
ARG SOURCE_REV=local
ENV SOURCE_REV=$SOURCE_REV
# docker/entrypoint.sh fixes the media folder's owner, then runs everything as the `node` user.
EXPOSE 3000
ENTRYPOINT ["sh", "docker/entrypoint.sh"]
