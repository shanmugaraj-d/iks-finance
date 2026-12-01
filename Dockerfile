FROM node:22-bookworm-slim AS web
WORKDIR /build
COPY frontend/package*.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM python:3.12-slim-bookworm
WORKDIR /srv/finance
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd --create-home --uid 10001 finance && mkdir -p /var/data/uploads && chown -R finance:finance /var/data
COPY app/ app/
COPY run.py .
COPY --from=web /build/out frontend/out
ENV HOST=0.0.0.0 PORT=8000 DATA_DIR=/var/data APP_ENV=production PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
EXPOSE 8000
CMD ["python","-m","app.container_entrypoint"]

