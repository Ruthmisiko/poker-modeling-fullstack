FROM python:3.11-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app

RUN pip install --no-cache-dir poetry==1.8.3

# install dependencies only (no project yet)
COPY pyproject.toml /app/
# if you have a poetry.lock, copy it too:
# COPY poetry.lock /app/
RUN poetry install --no-interaction --no-ansi --no-root

# now add your app code
COPY app /app/app

EXPOSE 8000
CMD ["poetry","run","uvicorn","app.main:app","--host","0.0.0.0","--port","8000"]
