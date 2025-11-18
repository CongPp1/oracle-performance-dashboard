from fastapi import FastAPI
from routes import monitoring
from services.websocket_manager import manager
from services.metrics_service import MetricService
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Oracle Perf Platform", version="1.0.0")

# Include router
app.include_router(monitoring.router, prefix="/api/v1", tags=["Monitoring"])
app.include_router(monitoring.router, prefix="/api/v1", tags=["Sessions"])

# -------------------------------------
# CORS middleware (quan trọng)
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
# Khởi tạo WebSocketManager và MetricService
# -------------------------------------
metrics_service = MetricService(manager)

@app.on_event("startup")
async def on_startup():
    metrics_service.start()
