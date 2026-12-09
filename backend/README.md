### Запуск сервера
```bash
uvicorn app.main:app --reload
```

### Проверка документации, Swagger
http://127.0.0.1:8000/docs

### Скачать Ollama, запустить модель
> Работает как фоновое приложение (иконка ламы в трее Windows), но сама нейросеть загружается в память только в момент запроса.

Установка через PowerShell:
```powershell
irm https://ollama.com/install.ps1 | iex
```

Запуск модели в терминале PowerShell:
```powershell
ollama run qwen2.5:1.5b
```

Установить библиотеку для работы с нейронкой и проектом (Уже должны быть):
```bash
pip install openai
pip install pyjwt python-multipart
```
