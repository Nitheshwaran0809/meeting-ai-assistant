from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import create_tables
from routes.upload_routes import router as upload_router
from routes.status_routes import router as status_router
from routes.transcript_routes import router as transcript_router
from routes.summary_routes import router as summary_router
from routes.meetings_routes import router as meetings_router
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting AudioAnalyzer Pro API...")
    try:
        create_tables()
        logger.info("Database tables created/verified")
    except Exception as e:
        logger.error(f"Database connection failed: {e}")
        logger.info("API starting without database connection. Please ensure PostgreSQL is running.")
    yield
    # Shutdown
    logger.info("Shutting down AudioAnalyzer Pro API...")

# Create FastAPI app
app = FastAPI(
    title="AudioAnalyzer Pro API",
    description="AI-Powered Audio Intelligence Platform",
    version="2.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins
    allow_credentials=False,  # Set to False when using allow_origins=["*"]
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(upload_router)
app.include_router(status_router)
app.include_router(transcript_router)
app.include_router(summary_router)
app.include_router(meetings_router)

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "message": "AudioAnalyzer Pro API",
        "status": "running",
        "version": "2.0.0",
        "description": "AI-Powered Audio Intelligence Platform"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "AudioAnalyzer Pro",
        "version": "2.0.0"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)