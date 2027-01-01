import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.core.config import settings
from app.core.database import init_db
from app.api.v1.router import api_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc",
)


# Initialize Async Database tables on startup
@app.on_event("startup")
async def on_startup():
    await init_db()


# Enable CORS for Next.js frontend & Admin portal
allowed_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
    "https://media.proyazan.com",
    "https://adminmedia.proyazan.com",
    "https://apimedia.proyazan.com",
    "https://proyazan.com",
    "https://www.proyazan.com",
    "https://multicablebd.com",
    "https://www.multicablebd.com",
    "https://backend.multicablebd.com",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://.*\.proyazan\.com",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API v1 router
app.include_router(api_router, prefix=settings.API_V1_STR)

# Include root User App Player API router for player_api.php compatibility
from app.api.v1.endpoints import user_app_player
app.include_router(user_app_player.router, tags=["User App Player API"])

# Mount static file directories for uploaded images (/api/v1/uploads, /api/v1/static, /images/uploads, /images)
base_backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
uploads_dir = os.path.join(base_backend_dir, "public", "images", "uploads")
app_uploads_dir = os.path.join(base_backend_dir, "app", "public", "images", "uploads")
images_dir = os.path.join(base_backend_dir, "public", "images")

os.makedirs(uploads_dir, exist_ok=True)
os.makedirs(app_uploads_dir, exist_ok=True)

app.mount(f"{settings.API_V1_STR}/uploads", StaticFiles(directory=uploads_dir), name="api_v1_uploads")
app.mount(f"{settings.API_V1_STR}/app_uploads", StaticFiles(directory=app_uploads_dir), name="api_v1_app_uploads")
app.mount(f"{settings.API_V1_STR}/static", StaticFiles(directory=uploads_dir), name="api_v1_static")
app.mount("/images/uploads", StaticFiles(directory=uploads_dir), name="images_uploads")
app.mount("/images", StaticFiles(directory=images_dir), name="images_static")
app.mount("/images", StaticFiles(directory=images_dir), name="images_static")


@app.get("/", include_in_schema=False)
def root():
    return {
        "message": f"Welcome to {settings.PROJECT_NAME}",
        "docs": "/docs",
        "health": f"{settings.API_V1_STR}/health",
    }
