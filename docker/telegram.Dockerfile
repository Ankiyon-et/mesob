FROM python:3.13-slim
WORKDIR /app
COPY services/telegram/bot.py /app/bot.py
COPY data/resources /app/data/resources
RUN pip install --no-cache-dir pyyaml==6.0.4
CMD ["python", "bot.py"]
