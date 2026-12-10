# Проверка запросов пользователя и переадресация
from sqlalchemy.orm import Session, joinedload
from passlib.context import CryptContext
from . import models, schemas
from typing import Optional
from datetime import datetime

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def get_user(db: Session, user_id: int):
    return db.query(models.User).filter(models.User.user_id == user_id).first()


def get_user_by_email_or_login(db: Session, email: str, login: str):
    return (
        db.query(models.User)
        .filter((models.User.email == email) | (models.User.login == login))
        .first()
    )


def get_users(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.User).offset(skip).limit(limit).all()


def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = get_password_hash(user.password)
    db_user = models.User(
        login=user.login,
        email=user.email,
        password_hash=hashed_password,
        second_name=user.second_name,
        first_name=user.first_name,
        middle_name=user.middle_name,
        group_id=user.group_id,
        role=user.role,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


def update_user(db: Session, user_id: int, user_update: schemas.UserUpdate):
    db_user = get_user(db, user_id)
    if not db_user:
        return None

    update_data = user_update.model_dump(exclude_unset=True)
    if "password" in update_data:
        update_data["password_hash"] = get_password_hash(update_data.pop("password"))

    for key, value in update_data.items():
        setattr(db_user, key, value)

    db.commit()
    db.refresh(db_user)
    return db_user


def delete_user(db: Session, user_id: int):
    db_user = get_user(db, user_id)
    if not db_user:
        return False
    db.delete(db_user)
    db.commit()
    return True


# 9.12.2026, 1) создание задач и категорий
# --- CRUD Групп категорий и Категорий (с привязкой к пользователю) ---
def get_category_groups(db: Session, user_id: int):
    return (
        db.query(models.CategoryGroup)
        .filter(models.CategoryGroup.user_id == user_id)
        .all()
    )


def create_category_group(db: Session, group: schemas.CategoryGroupCreate):
    db_group = models.CategoryGroup(**group.model_dump())
    db.add(db_group)
    db.commit()
    db.refresh(db_group)
    return db_group


def delete_category_group(db: Session, group_id: int):
    db_group = (
        db.query(models.CategoryGroup)
        .filter(models.CategoryGroup.category_group_id == group_id)
        .first()
    )
    if not db_group:
        return False
    db.delete(db_group)
    db.commit()
    return True


def get_categories(db: Session, user_id: int):
    return (
        db.query(models.Category)
        .options(joinedload(models.Category.category_group))
        .filter(models.Category.user_id == user_id)
        .all()
    )


def create_category(db: Session, category: schemas.CategoryCreate):
    db_category = models.Category(**category.model_dump())
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return (
        db.query(models.Category)
        .options(joinedload(models.Category.category_group))
        .filter(models.Category.category_id == db_category.category_id)
        .first()
    )


def delete_category(db: Session, category_id: int):
    db_cat = (
        db.query(models.Category)
        .filter(models.Category.category_id == category_id)
        .first()
    )
    if not db_cat:
        return False
    db.delete(db_cat)
    db.commit()
    return True


# --- CRUD Задач ---
def get_task(db: Session, task_id: int):
    return (
        db.query(models.Task)
        .options(joinedload(models.Task.category))
        .filter(models.Task.task_id == task_id)
        .first()
    )


def get_tasks(
    db: Session,
    user_id: Optional[int] = None,
    status: Optional[str] = None,
    include_completed: bool = False,
    skip: int = 0,
    limit: int = 100,
):
    query = db.query(models.Task).options(joinedload(models.Task.category))
    if user_id is not None:
        query = query.filter(models.Task.user_id == user_id)
    if status is not None:
        query = query.filter(models.Task.status == status)
    elif not include_completed:
        # По умолчанию возвращаем только активные задачи
        query = query.filter(models.Task.status != "Завершена")
    return query.order_by(models.Task.created_at.desc()).offset(skip).limit(limit).all()


def create_task(db: Session, task: schemas.TaskCreate):
    db_task = models.Task(**task.model_dump())
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return get_task(db, db_task.task_id)


def update_task(
    db: Session,
    task_id: int,
    task_update: schemas.TaskUpdate,
    completed_by_user_id: Optional[int] = None,
):
    db_task = get_task(db, task_id)
    if not db_task:
        return None

    old_status = db_task.status
    update_data = task_update.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(db_task, key, value)

    # 1. Перевели в статус "Завершена" -> пишем в архив
    if old_status != "Завершена" and db_task.status == "Завершена":
        history_entry = models.TaskHistory(
            task_id=db_task.task_id,
            user_id=completed_by_user_id or db_task.user_id,
        )
        db.add(history_entry)

    # 2. Вернули из "Завершена" в активный статус -> удаляем из архива
    elif old_status == "Завершена" and db_task.status != "Завершена":
        db.query(models.TaskHistory).filter(
            models.TaskHistory.task_id == db_task.task_id
        ).delete()

    db.commit()
    db.refresh(db_task)
    return get_task(db, task_id)


def delete_task(db: Session, task_id: int):
    db_task = get_task(db, task_id)
    if not db_task:
        return False
    db.delete(db_task)
    db.commit()
    return True


# 9.12.2026, 2) Подключение ИИ-агента
# поиск/создание категории и сохранение задачи от ИИ для конкретного пользователя
def get_all_category_names(db: Session, user_id: int) -> list[str]:
    return [
        c[0]
        for c in db.query(models.Category.name)
        .filter(models.Category.user_id == user_id)
        .all()
    ]


def get_or_create_category(
    db: Session, user_id: int, category_name: str, group_name: str
) -> models.Category:
    category = (
        db.query(models.Category)
        .filter(
            models.Category.user_id == user_id,
            models.Category.name.ilike(category_name),
        )
        .first()
    )
    if category:
        return category

    group = (
        db.query(models.CategoryGroup)
        .filter(
            models.CategoryGroup.user_id == user_id,
            models.CategoryGroup.name.ilike(group_name),
        )
        .first()
    )
    if not group:
        group = models.CategoryGroup(name=group_name, user_id=user_id)
        db.add(group)
        db.flush()

    new_category = models.Category(
        name=category_name,
        category_group_id=group.category_group_id,
        user_id=user_id,
    )
    db.add(new_category)
    db.flush()
    return new_category


def create_task_from_ai(
    db: Session, user_id: int, parsed: schemas.ParsedTaskAI
) -> models.Task:
    category = get_or_create_category(
        db, user_id, parsed.category_name, parsed.category_group_name
    )

    ended_at_dt = None
    if parsed.ended_at:
        try:
            ended_at_dt = datetime.fromisoformat(parsed.ended_at)
        except ValueError:
            ended_at_dt = None

    db_task = models.Task(
        user_id=user_id,
        task_title=parsed.task_title,
        task_description=parsed.task_description,
        ended_at=ended_at_dt,
        category_id=category.category_id,
        priority=parsed.priority,
        status="Запланирована",
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return get_task(db, db_task.task_id)


# 9.12.2026, 3) Добавление архива задач конкретного пользователя
# Получение истории выполненных задач
def get_task_history(
    db: Session, user_id: Optional[int] = None, skip: int = 0, limit: int = 100
):
    query = db.query(models.TaskHistory).options(
        joinedload(models.TaskHistory.task).joinedload(models.Task.category)
    )
    if user_id is not None:
        query = query.filter(models.TaskHistory.user_id == user_id)
    return (
        query.order_by(models.TaskHistory.added_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


# 9.12.2026, 4) Чаты и сообщения
# функции для создания чатов, получения списка чатов,
# отправки сообщений и чтения истории переписки (сортировка от старых к новым, как в мессенджерах)
# --- CRUD Чатов ---
def get_chats(db: Session, skip: int = 0, limit: int = 100):
    return (
        db.query(models.Chat)
        .order_by(models.Chat.date_of_create.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_chat(db: Session, chat_id: int):
    return db.query(models.Chat).filter(models.Chat.chat_id == chat_id).first()


def create_chat(db: Session, chat: schemas.ChatCreate):
    db_chat = models.Chat(**chat.model_dump())
    db.add(db_chat)
    db.commit()
    db.refresh(db_chat)
    return db_chat


def delete_chat(db: Session, chat_id: int):
    db_chat = get_chat(db, chat_id)
    if not db_chat:
        return False
    db.delete(db_chat)
    db.commit()
    return True


# --- CRUD Сообщений ---
def get_chat_messages(db: Session, chat_id: int, skip: int = 0, limit: int = 100):
    return (
        db.query(models.ChatMessage)
        .options(joinedload(models.ChatMessage.sender))
        .filter(models.ChatMessage.chat_id == chat_id)
        .order_by(models.ChatMessage.sent_at.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def create_chat_message(db: Session, chat_id: int, message: schemas.MessageCreate):
    db_msg = models.ChatMessage(
        chat_id=chat_id,
        sender_id=message.sender_id,
        message_text=message.message_text,
    )
    db.add(db_msg)
    db.commit()
    db.refresh(db_msg)
    return (
        db.query(models.ChatMessage)
        .options(joinedload(models.ChatMessage.sender))
        .filter(models.ChatMessage.message_id == db_msg.message_id)
        .first()
    )


# 9.12.2026, 5) JWT-авторизация
# Поиск пользователя для входа
def authenticate_user(db: Session, login_or_email: str):
    return (
        db.query(models.User)
        .filter(
            (models.User.login == login_or_email)
            | (models.User.email == login_or_email)
        )
        .first()
    )


# 10.12.2026, 7) Статистика задач пользователя для дашборда
from sqlalchemy import func
from datetime import datetime, timedelta, timezone


def get_user_stats(db: Session, user_id: int) -> dict:
    now = datetime.now(timezone.utc)
    week_ago = now - timedelta(days=7)
    month_ago = now - timedelta(days=30)

    # 1. Всего задач пользователя
    total_tasks = (
        db.query(func.count(models.Task.task_id))
        .filter(models.Task.user_id == user_id)
        .scalar()
        or 0
    )

    # 2. По статусам
    by_status_rows = (
        db.query(models.Task.status, func.count(models.Task.task_id))
        .filter(models.Task.user_id == user_id)
        .group_by(models.Task.status)
        .all()
    )
    by_status = [{"status": status, "count": count} for status, count in by_status_rows]

    # 3. По приоритетам
    by_priority_rows = (
        db.query(models.Task.priority, func.count(models.Task.task_id))
        .filter(models.Task.user_id == user_id)
        .group_by(models.Task.priority)
        .all()
    )
    by_priority = [
        {"priority": priority, "count": count} for priority, count in by_priority_rows
    ]

    # 4. По категориям
    by_category_rows = (
        db.query(models.Category.name, func.count(models.Task.task_id))
        .join(models.Task, models.Task.category_id == models.Category.category_id)
        .filter(models.Task.user_id == user_id)
        .group_by(models.Category.name)
        .all()
    )
    by_category = [{"name": name, "count": count} for name, count in by_category_rows]

    # 5. Завершено за последнюю неделю и месяц
    completed_last_week = (
        db.query(func.count(models.TaskHistory.history_id))
        .filter(
            models.TaskHistory.user_id == user_id,
            models.TaskHistory.added_at >= week_ago,
        )
        .scalar()
        or 0
    )
    completed_last_month = (
        db.query(func.count(models.TaskHistory.history_id))
        .filter(
            models.TaskHistory.user_id == user_id,
            models.TaskHistory.added_at >= month_ago,
        )
        .scalar()
        or 0
    )

    # 6. Задачи, созданные по дням за последние 14 дней (для линейного графика)
    fourteen_days_ago = now - timedelta(days=14)
    created_by_day_rows = (
        db.query(
            func.date(models.Task.created_at).label("day"),
            func.count(models.Task.task_id),
        )
        .filter(
            models.Task.user_id == user_id,
            models.Task.created_at >= fourteen_days_ago,
        )
        .group_by(func.date(models.Task.created_at))
        .order_by(func.date(models.Task.created_at))
        .all()
    )
    created_by_day = [
        {"date": str(day), "count": count} for day, count in created_by_day_rows
    ]

    # 7. Просроченные задачи
    overdue_count = (
        db.query(func.count(models.Task.task_id))
        .filter(
            models.Task.user_id == user_id,
            models.Task.ended_at.isnot(None),
            models.Task.ended_at < now,
            models.Task.status.notin_(["Завершена", "Отменена"]),
        )
        .scalar()
        or 0
    )

    return {
        "total_tasks": total_tasks,
        "by_status": by_status,
        "by_priority": by_priority,
        "by_category": by_category,
        "completed_last_week": completed_last_week,
        "completed_last_month": completed_last_month,
        "created_by_day": created_by_day,
        "overdue_count": overdue_count,
    }


# 10.12.2026, 8) Управление расписанием
from datetime import datetime, timedelta, timezone

def get_schedule(db: Session, user_id: int) -> dict:
    now = datetime.now(timezone.utc)
    today_end = now.replace(hour=23, minute=59, second=59, microsecond=999999)
    week_end = today_end + timedelta(days=7)

    base_query = db.query(models.Task).options(joinedload(models.Task.category)).filter(
        models.Task.user_id == user_id,
        models.Task.status.notin_(["Завершена", "Отменена"]),
        models.Task.ended_at.isnot(None) # Берем только задачи со сроком
    )

    # 1. Просроченные (дедлайн до сейчас)
    overdue = base_query.filter(models.Task.ended_at < now).order_by(models.Task.ended_at.asc()).all()

    # 2. На сегодня (от сейчас до конца дня)
    today = base_query.filter(
        models.Task.ended_at >= now,
        models.Task.ended_at <= today_end
    ).order_by(models.Task.ended_at.asc()).all()

    # 3. На этой неделе (от завтра до +7 дней)
    this_week = base_query.filter(
        models.Task.ended_at > today_end,
        models.Task.ended_at <= week_end
    ).order_by(models.Task.ended_at.asc()).all()

    return {
        "overdue": overdue,
        "today": today,
        "this_week": this_week
    }