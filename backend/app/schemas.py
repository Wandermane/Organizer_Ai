# Pydantic, проверка запросов на сервер
# Используются для проверки входящих JSON-данных и безопасного возврата ответа (без поля password_hash)
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional, Literal, List

class UserBase(BaseModel):
    login: str = Field(..., max_length=100)
    email: EmailStr
    second_name: str = Field(..., max_length=100)
    first_name: str = Field(..., max_length=100)
    middle_name: Optional[str] = Field(None, max_length=100)
    group_id: Optional[int] = None
    role: str = Field(default="user", pattern="^(user|admin|moderator)$")

class UserCreate(UserBase):
    password: str = Field(..., min_length=4)

class UserUpdate(BaseModel):
    login: Optional[str] = Field(None, max_length=100)
    email: Optional[EmailStr] = None
    second_name: Optional[str] = Field(None, max_length=100)
    first_name: Optional[str] = Field(None, max_length=100)
    middle_name: Optional[str] = Field(None, max_length=100)
    group_id: Optional[int] = None
    role: Optional[str] = Field(None, pattern="^(user|admin|moderator)$")
    password: Optional[str] = Field(None, min_length=4)

class UserResponse(UserBase):
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True


# 9.12.2026, 1) создание задач и категорий
# --- Схемы категорий ---
class CategoryBase(BaseModel):
    name: str = Field(..., max_length=100)
    category_group_id: Optional[int] = None

class CategoryCreate(CategoryBase):
    pass

class CategoryResponse(CategoryBase):
    category_id: int

    class Config:
        from_attributes = True

# --- Схемы задач ---
PriorityType = Literal["Низкий", "Средний", "Высокий"]
StatusType = Literal["Запланирована", "В работе", "Завершена", "Отменена"]

class TaskBase(BaseModel):
    task_title: str = Field(..., max_length=255)
    task_description: Optional[str] = None
    ended_at: Optional[datetime] = None
    category_id: Optional[int] = None
    priority: PriorityType = "Средний"
    status: StatusType = "Запланирована"

class TaskCreate(TaskBase):
    user_id: int

class TaskUpdate(BaseModel):
    task_title: Optional[str] = Field(None, max_length=255)
    task_description: Optional[str] = None
    ended_at: Optional[datetime] = None
    category_id: Optional[int] = None
    priority: Optional[PriorityType] = None
    status: Optional[StatusType] = None

class TaskResponse(TaskBase):
    task_id: int
    user_id: int
    created_at: datetime
    category: Optional[CategoryResponse] = None

    class Config:
        from_attributes = True


# 9.12.2026, 2) Подключение ИИ-агента
class AITaskRequest(BaseModel):
    user_id: int
    prompt: str = Field(..., min_length=2, example="Сделать физику к пятнице")

class ParsedTaskAI(BaseModel):
    task_title: str = Field(..., description="Краткое название задачи без даты и вводных слов")
    task_description: Optional[str] = Field(None, description="Дополнительные детали задачи, если есть")
    ended_at: Optional[str] = Field(None, description="Дата дедлайна в формате YYYY-MM-DDTHH:MM:SS или null")
    category_name: str = Field(..., description="Категория задачи (выбери из существующих или напиши новую, например 'Учеба')")
    category_group_name: str = Field(..., description="Группа категорий (например: 'Учеба', 'Работа', 'Быт')")
    priority: PriorityType = Field("Средний", description="Приоритет: Низкий, Средний или Высокий")


# 9.12.2026, 3) Добавление архива задач конкретного пользователя
# схема для вывода истории выполненных задач на фронтенд
class TaskHistoryResponse(BaseModel):
    history_id: int
    task_id: int
    user_id: Optional[int]
    added_at: datetime
    task: Optional[TaskResponse] = None

    class Config:
        from_attributes = True


# 9.12.2026, 4) Чаты и сообщения
class MessageSenderInfo(BaseModel):
    user_id: int
    login: str
    first_name: str
    second_name: str

    class Config:
        from_attributes = True


class MessageCreate(BaseModel):
    sender_id: int
    message_text: str = Field(..., min_length=1)


class MessageResponse(BaseModel):
    message_id: int
    chat_id: int
    sender_id: Optional[int]
    message_text: str
    sent_at: datetime
    sender: Optional[MessageSenderInfo] = None

    class Config:
        from_attributes = True


class ChatCreate(BaseModel):
    chat_owner_id: int
    chat_type: str = Field(default="group", max_length=50)
    chat_name: Optional[str] = Field(None, max_length=100)


class ChatResponse(BaseModel):
    chat_id: int
    chat_owner_id: Optional[int]
    chat_type: str
    date_of_create: datetime
    chat_name: Optional[str]

    class Config:
        from_attributes = True


# 9.12.2026, 5) JWT-авторизация
# Схемы для токена
class LoginRequest(BaseModel):
    login: str  # Можно передавать как login, так и email
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse



# 10.12.2026, 6) Категории и их группы
# --- Схемы групп категорий ---
class CategoryGroupBase(BaseModel):
    name: str = Field(..., max_length=100)

class CategoryGroupCreate(CategoryGroupBase):
    user_id: int

class CategoryGroupResponse(CategoryGroupBase):
    category_group_id: int
    user_id: Optional[int] = None

    class Config:
        from_attributes = True

# --- Схемы категорий ---
class CategoryBase(BaseModel):
    name: str = Field(..., max_length=100)
    category_group_id: Optional[int] = None

class CategoryCreate(CategoryBase):
    user_id: int

class CategoryResponse(CategoryBase):
    category_id: int
    user_id: Optional[int] = None
    category_group: Optional[CategoryGroupResponse] = None

    class Config:
        from_attributes = True


# 10.12.2026, 7) Схема статистики
class StatusCount(BaseModel):
    status: str
    count: int

class PriorityCount(BaseModel):
    priority: str
    count: int

class CategoryCount(BaseModel):
    name: str
    count: int

class DailyCount(BaseModel):
    date: str
    count: int

class UserStatsResponse(BaseModel):
    total_tasks: int
    by_status: List[StatusCount]
    by_priority: List[PriorityCount]
    by_category: List[CategoryCount]
    completed_last_week: int
    completed_last_month: int
    created_by_day: List[DailyCount]
    overdue_count: int


# 10.12.2026, 8) Схема расписания
class ScheduleResponse(BaseModel):
    overdue: List[TaskResponse]
    today: List[TaskResponse]
    this_week: List[TaskResponse]