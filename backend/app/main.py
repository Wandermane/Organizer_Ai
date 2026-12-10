# Точка входа в приложение, ЭНДПОИНТЫ, ТАЛГАТ, БЕРИ ИХ И ДЕЛАЙ ФРОНТЕНД
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
from .database import engine, get_db
from . import models, schemas, crud, ai_service, auth

# Создаст таблицы, если БД пустая; если таблицы уже развернуты из дампа — просто подключится к ним
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Organizer AI API")

# Добавление CORS, чтобы браузер не блокировал запрос политики безопасности
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # На этапе разработки разрешаем запросы с любых портов фронтенда
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Эндпоинты пользователей ---
@app.post("/users/", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED, tags=["Users"])
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    existing_user = crud.get_user_by_email_or_login(db, email=user.email, login=user.login)
    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Пользователь с таким email или логином уже существует",
        )
    return crud.create_user(db=db, user=user)


@app.get("/users/", response_model=List[schemas.UserResponse], tags=["Users"])
def read_users(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_users(db, skip=skip, limit=limit)


@app.get("/users/{user_id}", response_model=schemas.UserResponse, tags=["Users"])
def read_user(user_id: int, db: Session = Depends(get_db)):
    db_user = crud.get_user(db, user_id=user_id)
    if db_user is None:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    return db_user


@app.patch("/users/{user_id}", response_model=schemas.UserResponse, tags=["Users"])
def update_user(user_id: int, user_update: schemas.UserUpdate, db: Session = Depends(get_db)):
    db_user = crud.update_user(db, user_id=user_id, user_update=user_update)
    if db_user is None:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    return db_user


@app.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Users"])
def delete_user(user_id: int, db: Session = Depends(get_db)):
    success = crud.delete_user(db, user_id=user_id)
    if not success:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    return None


# 9.12.2026, 1) создание задач и категорий (с привязкой к конкретному пользователю)
# --- Эндпоинты групп категорий ---
@app.get("/category-groups/", response_model=List[schemas.CategoryGroupResponse], tags=["Categories"])
def read_category_groups(user_id: int, db: Session = Depends(get_db)):
    return crud.get_category_groups(db, user_id=user_id)


@app.post("/category-groups/", response_model=schemas.CategoryGroupResponse, status_code=status.HTTP_201_CREATED, tags=["Categories"])
def create_category_group(group: schemas.CategoryGroupCreate, db: Session = Depends(get_db)):
    user = crud.get_user(db, user_id=group.user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    return crud.create_category_group(db=db, group=group)


@app.delete("/category-groups/{group_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Categories"])
def delete_category_group(group_id: int, db: Session = Depends(get_db)):
    if not crud.delete_category_group(db, group_id=group_id):
        raise HTTPException(status_code=404, detail="Группа категорий не найдена")
    return None


# --- Эндпоинты категорий ---
@app.get("/categories/", response_model=List[schemas.CategoryResponse], tags=["Categories"])
def read_categories(user_id: int, db: Session = Depends(get_db)):
    return crud.get_categories(db, user_id=user_id)


@app.post("/categories/", response_model=schemas.CategoryResponse, status_code=status.HTTP_201_CREATED, tags=["Categories"])
def create_category(category: schemas.CategoryCreate, db: Session = Depends(get_db)):
    user = crud.get_user(db, user_id=category.user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    return crud.create_category(db=db, category=category)


@app.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Categories"])
def delete_category(category_id: int, db: Session = Depends(get_db)):
    if not crud.delete_category(db, category_id=category_id):
        raise HTTPException(status_code=404, detail="Категория не найдена")
    return None


# --- Эндпоинты задач ---
@app.post("/tasks/", response_model=schemas.TaskResponse, status_code=status.HTTP_201_CREATED, tags=["Tasks"])
def create_task(task: schemas.TaskCreate, db: Session = Depends(get_db)):
    user = crud.get_user(db, user_id=task.user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    return crud.create_task(db=db, task=task)


@app.get("/tasks/", response_model=List[schemas.TaskResponse], tags=["Tasks"])
def read_tasks(
    user_id: Optional[int] = None,
    status: Optional[schemas.StatusType] = None,
    include_completed: bool = False,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    return crud.get_tasks(
        db,
        user_id=user_id,
        status=status,
        include_completed=include_completed,
        skip=skip,
        limit=limit,
    )


@app.get("/tasks/{task_id}", response_model=schemas.TaskResponse, tags=["Tasks"])
def read_task(task_id: int, db: Session = Depends(get_db)):
    db_task = crud.get_task(db, task_id=task_id)
    if db_task is None:
        raise HTTPException(status_code=404, detail="Задача не найдена")
    return db_task


@app.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Tasks"])
def delete_task(task_id: int, db: Session = Depends(get_db)):
    success = crud.delete_task(db, task_id=task_id)
    if not success:
        raise HTTPException(status_code=404, detail="Задача не найдена")
    return None


# 9.12.2026, 2) Подключение ИИ-агента
@app.post("/tasks/ai-parse", response_model=schemas.TaskResponse, status_code=status.HTTP_201_CREATED, tags=["Tasks"])
def create_task_with_ai(request: schemas.AITaskRequest, db: Session = Depends(get_db)):
    user = crud.get_user(db, user_id=request.user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")

    existing_categories = crud.get_all_category_names(db, user_id=request.user_id)

    try:
        parsed_data = ai_service.parse_task_from_text(
            prompt=request.prompt,
            existing_categories=existing_categories,
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Ошибка локальной модели Ollama: {str(e)}")

    return crud.create_task_from_ai(db=db, user_id=request.user_id, parsed=parsed_data)


# 9.12.2026, 3) Добавление архива задач конкретного пользователя
# получение истории выполненных задач и обновленный PATCH /tasks/{task_id}
@app.patch("/tasks/{task_id}", response_model=schemas.TaskResponse, tags=["Tasks"])
def update_task(
    task_id: int,
    task_update: schemas.TaskUpdate,
    completed_by_user_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    db_task = crud.update_task(
        db,
        task_id=task_id,
        task_update=task_update,
        completed_by_user_id=completed_by_user_id,
    )
    if db_task is None:
        raise HTTPException(status_code=404, detail="Задача не найдена")
    return db_task


# получить историю
@app.get("/task-history/", response_model=List[schemas.TaskHistoryResponse], tags=["Task History"])
def read_task_history(
    user_id: Optional[int] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    return crud.get_task_history(db, user_id=user_id, skip=skip, limit=limit)


# 9.12.2026, 4) Чаты и сообщения
# --- Эндпоинты чатов и сообщений ---
@app.get("/chats/", response_model=List[schemas.ChatResponse], tags=["Chats"])
def read_chats(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_chats(db, skip=skip, limit=limit)


@app.post("/chats/", response_model=schemas.ChatResponse, status_code=status.HTTP_201_CREATED, tags=["Chats"])
def create_chat(chat: schemas.ChatCreate, db: Session = Depends(get_db)):
    owner = crud.get_user(db, user_id=chat.chat_owner_id)
    if not owner:
        raise HTTPException(status_code=404, detail="Пользователь-создатель не найден")
    return crud.create_chat(db=db, chat=chat)


@app.delete("/chats/{chat_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Chats"])
def delete_chat(chat_id: int, db: Session = Depends(get_db)):
    success = crud.delete_chat(db, chat_id=chat_id)
    if not success:
        raise HTTPException(status_code=404, detail="Чат не найден")
    return None


@app.get("/chats/{chat_id}/messages", response_model=List[schemas.MessageResponse], tags=["Chats"])
def read_chat_messages(chat_id: int, skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    chat = crud.get_chat(db, chat_id=chat_id)
    if not chat:
        raise HTTPException(status_code=404, detail="Чат не найден")
    return crud.get_chat_messages(db, chat_id=chat_id, skip=skip, limit=limit)


@app.post("/chats/{chat_id}/messages", response_model=schemas.MessageResponse, status_code=status.HTTP_201_CREATED, tags=["Chats"])
def send_chat_message(chat_id: int, message: schemas.MessageCreate, db: Session = Depends(get_db)):
    chat = crud.get_chat(db, chat_id=chat_id)
    if not chat:
        raise HTTPException(status_code=404, detail="Чат не найден")
    sender = crud.get_user(db, user_id=message.sender_id)
    if not sender:
        raise HTTPException(status_code=404, detail="Отправитель не найден")
    return crud.create_chat_message(db=db, chat_id=chat_id, message=message)


# 9.12.2026, 5) JWT-авторизация
# --- Эндпоинты авторизации ---
@app.post("/auth/login", response_model=schemas.TokenResponse, tags=["Auth"])
def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    user = crud.authenticate_user(db, login_or_email=form_data.username)
    if not user or not auth.verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Неверный логин или пароль",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = auth.create_access_token(data={"sub": str(user.user_id)})
    return {"access_token": access_token, "token_type": "bearer", "user": user}


@app.post("/auth/login/json", response_model=schemas.TokenResponse, tags=["Auth"])
def login_json(credentials: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = crud.authenticate_user(db, login_or_email=credentials.login)
    if not user or not auth.verify_password(credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Неверный логин или пароль",
        )
    access_token = auth.create_access_token(data={"sub": str(user.user_id)})
    return {"access_token": access_token, "token_type": "bearer", "user": user}


@app.get("/auth/me", response_model=schemas.UserResponse, tags=["Auth"])
def read_users_me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user


# 10.12.2026, 7) Статистика задач пользователя
@app.get("/stats/", response_model=schemas.UserStatsResponse, tags=["Stats"])
def read_user_stats(user_id: int, db: Session = Depends(get_db)):
    user = crud.get_user(db, user_id=user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    return crud.get_user_stats(db, user_id=user_id)


# 10.12.2026, 8) Эндпоинт расписания
@app.get("/schedule/", response_model=schemas.ScheduleResponse, tags=["Schedule"])
def read_schedule(user_id: int, db: Session = Depends(get_db)):
    user = crud.get_user(db, user_id=user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    return crud.get_schedule(db, user_id=user_id)