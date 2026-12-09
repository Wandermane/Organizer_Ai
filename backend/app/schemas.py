# Pydantic, проверка запросов на сервер
# Используются для проверки входящих JSON-данных и безопасного возврата ответа (без поля password_hash)
from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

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
