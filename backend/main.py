from fastapi import FastAPI
from routes import monitoring
from services.websocket_manager import manager
from services.metrics_service import MetricService
from fastapi.middleware.cors import CORSMiddleware
from db.database import init_db
from routes import auth

app = FastAPI(title="Oracle Perf Platform", version="1.0.0")

# -------------------------------------
# CORS middleware
# -------------------------------------
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost",
    "http://127.0.0.1"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------------
# Router
# -------------------------------------
app.include_router(monitoring.router, prefix="/api/v1", tags=["Monitoring"])
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Auth"])

# ❗ KHÔNG cần include 2 lần như trước
# app.include_router(monitoring.router, prefix="/api/v1", tags=["Sessions"])  ❌ xoá

# -------------------------------------
# Khởi tạo service
# -------------------------------------
metrics_service = MetricService(manager)

# -------------------------------------
# Startup event
# -------------------------------------
@app.on_event("startup")
async def on_startup():
    print("🟣 Initializing database...")
    init_db()   

    print("Starting MetricService...")
    metrics_service.start()