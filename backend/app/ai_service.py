# Этот модуль отправляет строку пользователя в локальную модель qwen2.5:1.5b 
# и гарантированно получает валидный JSON по схеме ParsedTaskAI
# 9.12.2026, 2) Подключение ИИ-агента
import os
from datetime import datetime
from openai import OpenAI
from .schemas import ParsedTaskAI
from datetime import timedelta

client = OpenAI(
    base_url=os.getenv("OLLAMA_BASE_URL", "http://localhost:11434/v1"),
    api_key="ollama"  # Обязательный параметр для SDK, локально не проверяется
)

MODEL_NAME = os.getenv("OLLAMA_MODEL", "qwen2.5:1.5b")

def parse_task_from_text(prompt: str, existing_categories: list[str]) -> ParsedTaskAI:
    now = datetime.now().astimezone()
    days_ru = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"]
    
    # Готовый справочник дат на ближайшие 7 дней для мелкой модели
    upcoming_days = []
    for i in range(7):
        day_dt = now + timedelta(days=i)
        upcoming_days.append(f"{days_ru[day_dt.weekday()]} = {day_dt.strftime('%Y-%m-%d')}")
    calendar_hint = ", ".join(upcoming_days)
    
    categories_str = ", ".join(existing_categories) if existing_categories else "Нет категорий"

    system_prompt = f"""
    Ты — ИИ-ассистент органайзера. Разбери фразу пользователя на поля задачи.
    Текущее время: {now.strftime('%Y-%m-%d %H:%M:%S')}.
    Календарь на ближайшую неделю: [{calendar_hint}].
    Существующие категории: [{categories_str}].

    Правила:
    1. task_title: только суть дела без слов о дате (из «Сделать физику к пятнице» сделай «Сделать физику»).
    2. task_description: верни null, если пользователь не указал дополнительных деталей.
    3. ended_at: найди нужный день в календаре выше и верни в формате YYYY-MM-DDT18:00:00 (или null, если срока нет).
    4. category_name: выбери из существующих категорий или создай короткую новую (например, «Учеба»).
    5. category_group_name: «Учеба», «Работа» или «Быт».
    6. priority: «Высокий» для срочного, «Низкий» для мелочей, иначе «Средний».
    """

    completion = client.beta.chat.completions.parse(
        model=MODEL_NAME,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt},
        ],
        response_format=ParsedTaskAI,
        temperature=0.1,
    )

    return completion.choices[0].message.parsed
