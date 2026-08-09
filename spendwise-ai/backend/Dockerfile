# Dockerfile for deploying the SpendWise AI backend to Google Cloud Run.
FROM python:3.12-slim

WORKDIR /app

# System deps needed to build psycopg2 if a wheel isn't available
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Cloud Run sets the PORT env var automatically (usually 8080).
# gunicorn binds to it here; app.py's __main__ block is only used for local dev.
ENV PORT=8080
EXPOSE 8080

CMD exec gunicorn --bind :$PORT --workers 1 --threads 8 --timeout 0 "app:create_app()"
