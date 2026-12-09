# ORM проекта, SQLAlchemy, тут модели сущностей бд (Users, Group)
from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, CheckConstraint
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from .database import Base

class Group(Base):
    __tablename__ = "groups"

    group_id = Column(Integer, primary_key=True, index=True)
    group_name = Column(String(100), unique=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    users = relationship("User", back_populates="group")


class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True)
    group_id = Column(Integer, ForeignKey("groups.group_id", onupdate="CASCADE", ondelete="SET NULL"), nullable=True)
    login = Column(String(100), unique=True, nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    second_name = Column(String(100), nullable=False)
    first_name = Column(String(100), nullable=False)
    middle_name = Column(String(100), nullable=True)
    role = Column(String(20), server_default="user", nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    __table_args__ = (
        CheckConstraint("role IN ('user', 'admin', 'moderator')", name="chk_user_role"),
    )

    group = relationship("Group", back_populates="users")


# 9.12.2026, 1) создание задач и категорий
# 10.12.2026, 6) Категории и их группы (обновлено с user_id)
class CategoryGroup(Base):
    __tablename__ = "category_groups"

    category_group_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id", onupdate="CASCADE", ondelete="CASCADE"), nullable=True)
    name = Column(String(100), nullable=False)

    categories = relationship("Category", back_populates="category_group")

class Category(Base):
    __tablename__ = "categories"

    category_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id", onupdate="CASCADE", ondelete="CASCADE"), nullable=True)
    name = Column(String(100), nullable=False)
    category_group_id = Column(
        Integer,
        ForeignKey("category_groups.category_group_id", onupdate="CASCADE", ondelete="SET NULL"),
        nullable=True
    )

    category_group = relationship("CategoryGroup", back_populates="categories")
    tasks = relationship("Task", back_populates="category")

class Task(Base):
    __tablename__ = "tasks"

    task_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id", onupdate="CASCADE", ondelete="CASCADE"), nullable=False)
    task_title = Column(String(255), nullable=False)
    task_description = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    ended_at = Column(DateTime(timezone=True), nullable=True)
    category_id = Column(Integer, ForeignKey("categories.category_id", onupdate="CASCADE", ondelete="SET NULL"), nullable=True)
    priority = Column(String(20), nullable=False)
    status = Column(String(50), nullable=False)

    __table_args__ = (
        CheckConstraint("priority IN ('Низкий', 'Средний', 'Высокий')", name="chk_priority"),
        CheckConstraint("status IN ('Запланирована', 'В работе', 'Завершена', 'Отменена')", name="chk_status"),
    )

    category = relationship("Category", back_populates="tasks")


# 9.12.2026, 3) Добавление архива задач конкретного пользователя
class TaskHistory(Base):
    __tablename__ = "task_history"

    history_id = Column(Integer, primary_key=True, index=True)
    task_id = Column(Integer, ForeignKey("tasks.task_id", onupdate="CASCADE", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.user_id", onupdate="CASCADE", ondelete="SET NULL"), nullable=True)
    added_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    task = relationship("Task")
    user = relationship("User")


# 9.12.2026, 4) Чаты и сообщения
class Chat(Base):
    __tablename__ = "chats"

    chat_id = Column(Integer, primary_key=True, index=True)
    chat_owner_id = Column(
        Integer,
        ForeignKey("users.user_id", onupdate="CASCADE", ondelete="SET NULL"),
        nullable=True
    )
    chat_type = Column(String(50), nullable=False)
    date_of_create = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    chat_name = Column(String(100), nullable=True)

    owner = relationship("User")
    messages = relationship("ChatMessage", back_populates="chat", cascade="all, delete-orphan")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    message_id = Column(Integer, primary_key=True, index=True)
    chat_id = Column(
        Integer,
        ForeignKey("chats.chat_id", onupdate="CASCADE", ondelete="CASCADE"),
        nullable=False
    )
    sender_id = Column(
        Integer,
        ForeignKey("users.user_id", onupdate="CASCADE", ondelete="SET NULL"),
        nullable=True
    )
    message_text = Column(Text, nullable=False)
    sent_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    chat = relationship("Chat", back_populates="messages")
    sender = relationship("User")
