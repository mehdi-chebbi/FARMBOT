# OSS Chatbot – Speech-to-Text & Plant Health Analyzer

A FastAPI backend that provides:

1. **Audio Transcription** via **Whisper**
2. **Plant Health Analyzer** via a **VLM** (image and/or text), with lightweight conversation memory and answers **constrained to your dataset**.  
   > The VLM model is configured via `GROQ_VLM_MODEL_NAME` (e.g., `llama-4-scout-17b-16e-instruct`).

---

## Features

- Clean API design with typed responses and proper HTTP status codes  
- Configuration via `.env.<env>` files (`dev`, `prod`, …)  
- Safe, atomic file saving with size limits for audio and images  
- Rolling conversation memory persisted to a local JSON store  
- Structured logging and clear error handling

---

## Project Structure (annotated)

```
repo-root/
├─ run.py                       # Entry point (starts Uvicorn with the FastAPI app)
├─ .env.dev                     # Dev environment variables (ENVIRONMENT=dev)
├─ requirements.txt             # Dependencies
├─ log.log                      # Application logs (see core/logger.py)
├─ .gitignore                   # Ignore rules
└─ app/
   ├─ api/                      # FastAPI routers
   │  ├─ transcription.py       #   POST /audio/transcribe (upload audio → text)
   │  └─ chatbot.py             #   POST /chatbot/analyzer (image/text → plant analysis)
   │
   ├─ core/                     # Core infrastructure
   │  ├─ config.py              #   Pydantic Settings (env-based; paths/limits/models)
   │  └─ logger.py              #   Logging configuration (handlers → log.log)
   │
   ├─ models/                   # Pydantic schemas (response/DTO models)
   │  ├─ transcription.py       #   TranscriptionResponse / ErrorResponse
   │  └─ plant.py               #   PlantContext / PlantAnalysisResponse / PlantAnalysisErrorResponse
   │
   ├─ services/                 # Business logic / external API wrappers
   │  ├─ transcription_service.py        #   Groq Whisper client wrapper
   │  └─ plant_health_analyzer_service.py#   Groq VLM + memory summarization
   │
   ├─ utils/                    # Utilities (helpers/adapters)
   │  ├─ storage.py             #   Safe save for audio/images (atomic + size limit)
   │  ├─ verify_dir.py          #   Ensure directories exist
   │  ├─ parsing.py             #   safe_float, clean_string for form inputs
   │  ├─ image_base64.py        #   base64 encoding for images sent to VLM
   │  ├─ disease_matcher.py     #   detect disease names in LLM output using dataset
   │  ├─ roles.py               #   map user role → description (prompt context)
   │  └─ plant_dataset.py       #   build payloads from plant_diseases.json for prompts
   │  ├─ conversation_store.py  #   JSON “DB” adapter for conversation memory
   │
   ├─ db/                       # Optional Mongo compatibility (currently unused/commented)
   │  ├─ memory_2.py            #   Mongo-backed memory (example/placeholder)
   │  └─ mongo_client.py        #   Mongo client (example/placeholder)
   │
   ├─ static/                   # Static data & persisted uploads
   │  ├─ input/                 #   User uploads
   │  │  ├─ vocals/users/       #     audio files saved by storage.py
   │  │  └─ images/users/       #     image files saved by storage.py
   │  └─ data/                  #   Domain data (recommended location)
   │  │  ├─ plants                      #   plants data
   │  │  ├── plant_diseases.json        #   primary knowledge base for analysis
   │  │  ├─ roles                       #   roles data
   │  │  ├── roles_description.json     #   role text used in prompts
   │  │  └─ db/
   │  │     └─ conversation_store.json  #   conversation memory file
   │  └─ data_plantes/          #   (legacy path; kept for compatibility)
   │     └─ plant_diseases.json #   same dataset if you still use the old path
   │
   ├─constants.py              # Allowed extensions (audio/image)
   │
   └─ main.py                  # router calls
```

## Requirements

- Python 3.12+ (3.12 recommended)  
- Groq API key  
- Dataset file at `app/static/data/plant_diseases.json`  
  > (If you still use the legacy path, update to `app/static/data/plant_diseases.json` or keep your loader pointing to `app/static/data_plantes/plant_diseases.json`.)

---

## Installation

```bash
# 1) Clone and enter the project
git clone <this-repo-url>
cd <repo>

# 2) Create & activate a virtual environment
python -m venv .venv
# Windows: .venv/Scripts/activate
source .venv/bin/activate

# 3) Install dependencies
pip install -r requirements.txt
```

Required packages (if you build your own `requirements.txt`):  
`fastapi`, `uvicorn[standard]`, `pydantic-settings`, `groq`.

---

## Configuration

Environment variables are read from `.env.<ENVIRONMENT>`.  
Default: `ENVIRONMENT=dev` → loads `.env.dev`.

**Example `.env.dev`:**
```env
ENVIRONMENT=dev

# Groq
GROQ_API_KEY=sk-***************
GROQ_AUDIO_MODEL_NAME=whisper-large-v3
GROQ_VLM_MODEL_NAME=llama-4-scout-17b-16e-instruct
GROQ_TEXT_MODEL_NAME=llama-4-scout-17b-16e-instruct

# Optional Mongo-style placeholders (not used by the JSON store, kept for compatibility)
MONGO_URL=mongodb://localhost:27017
MONGO_DB_NAME=app

# Storage (overrides are optional; defaults exist in config.py)
# INPUT_AUDIO_DIR=app/static/input/vocals/users
# INPUT_IMAGE_DIR=app/static/input/images/users
# MAX_AUDIO_FILE_BYTES=52428800   # 50 MB
# MAX_IMAGE_FILE_BYTES=15728640   # 15 MB
```

**Allowed file types**
- Audio: `.mp3 .m4a .mp4 .wav .aac .ogg .webm`  
- Images: `.jpg .jpeg .png .gif .bmp .tiff .webp`

---

## Run

### Using the root entrypoint (`run.py`)
```bash
export ENVIRONMENT=dev   # Windows PowerShell: $env:ENVIRONMENT='dev'
python run.py
```

### Alternative (direct Uvicorn)
```bash
uvicorn app.main:app --reload --port 8000
```

Docs:
- Swagger UI: `http://localhost:8000/docs`  
- ReDoc: `http://localhost:8000/redoc`

> If your app entrypoint differs, adjust accordingly.

---

## API Reference

### 1) Transcription — `POST /audio/transcribe`

**Description:** Upload an audio file and receive plain text transcription via **Groq Whisper**.

**Form-data**
- `file` (required): audio file

**Response — 200**
```json
{
  "success": true,
  "transcription": "transcribed text ..."
}
```

**Errors**
- 400 Bad Request
- 413 Payload Too Large
- 415 Unsupported Media Type
- 500 Server Error

**cURL**
```bash
curl -X POST http://localhost:8000/audio/transcribe   -F "file=@/path/to/sample.wav"
```

---

### 2) Plant Health Analyzer — `POST /chatbot/analyzer`

**Description:** Analyze a plant from an image and/or context text.  
Answers are limited to the provided dataset (`plant_diseases.json`).

**Form-data**
- `image_file` (optional): image of the plant  
- `context_text` (optional): description of symptoms/context  
- `crop_type` (optional)  
- `growth_stage` (optional)  
- `air_temperature` (optional, °C)  
- `humidity` (optional, %)  
- `session_id` (optional): reuse to keep conversation memory; otherwise generated  
- `user_name` (default: "mhamed")  
- `role` (optional)

**Response — 200**
```json
{
  "success": true,
  "session_id": "a40e9c8e-7f58-4f07-a7e8-6c1a7f0c9f6b",
  "analysis": "Based on visible lesions ...",
  "disease_name": "Early blight"
}
```

**Errors**
- 400 Bad Request
- 413 Payload Too Large
- 415 Unsupported Media Type
- 500 Server Error

**cURL (image + context)**
```bash
curl -X POST http://localhost:8000/chatbot/analyzer   -F "image_file=@/path/to/leaf.jpg"   -F "context_text=Brown circular spots on lower leaves"   -F "crop_type=Tomato"   -F "growth_stage=Phase 2"   -F "air_temperature=27"   -F "humidity=60"   -F "user_name=mhamed"
```

**cURL (text only)**
```bash
curl -X POST http://localhost:8000/chatbot/analyzer   -F "context_text=Yellowing leaves with black mold under surface"   -F "crop_type=Cucumber"   -F "user_name=mhamed"
```

---

## Data and Memory

- **Dataset:** `app/static/data/plant_diseases.json` (recommended)  
  The analyzer’s domain knowledge is restricted to this dataset. If a disease is not present, the service reports that it does not know.  
  > If you still use the legacy path, keep `app/static/data_plantes/plant_diseases.json` and ensure all loaders point there.

- **Conversation Memory:** `app/static/data/db/conversation_store.json`  
  Managed by the JSON adapter with atomic writes and a rolling summary.

---

## Models (Pydantic)

**Transcription**
- `TranscriptionResponse`
- `ErrorResponse`

**Plant Analyzer**
- `PlantContext`
- `PlantAnalysisResponse`
- `PlantAnalysisErrorResponse`

---

## Logging

Logging is configured in `app/core/logger.py`.  
Routers and services log key stages (file saves, model calls, token usage, errors).  
Default log file: **`log.log`** at the project root.

---

## Troubleshooting

- **415 Unsupported Media Type:** Ensure file extensions are allowed.  
- **413 Payload Too Large:** File exceeds configured size limits.  
- **500 Server Error:** Check `GROQ_API_KEY` and model names.  
- **Empty analysis/transcription:** Verify file validity and that the dataset contains the targeted plant/diseases.

---

## Security Notes

- Do not commit `.env.*` files or sensitive datasets.  
- Consider authentication (API keys/JWT) before exposing publicly.  
- Validate/limit uploads in production.

---

## License

MIT (or your preferred license). Add a `LICENSE` file if you distribute this.
