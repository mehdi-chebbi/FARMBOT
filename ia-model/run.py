import uvicorn
from app.core.config import settings
if __name__ == "__main__":
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)

print("✅ ENV:", settings.environment)
print("✅ GROQ_API_KEY:", settings.GROQ_API_KEY[:8] + "...")