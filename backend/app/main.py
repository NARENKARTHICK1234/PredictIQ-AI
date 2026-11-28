"""
PredictIQ AI — FastAPI Main Application
Provides REST API endpoints and static SPA routing for single-service deployment.
"""
import os
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse

from backend.app.routes.api import router as api_router

app = FastAPI(
    title="PredictIQ AI – Intelligent Machine Learning & Predictive Analytics Platform",
    description="Full-stack enterprise ML platform for THIRANX Data Science Internship Task 2",
    version="1.0.0"
)

# Enable CORS for local Vite development and production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API router
app.include_router(api_router, prefix="/api")

# Static charts and reports directories
STATIC_DIR = os.path.join("backend", "static")
if os.path.exists(STATIC_DIR):
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

# Serve React frontend build in production
DIST_DIR = os.path.join("frontend", "dist")
if os.path.exists(DIST_DIR):
    app.mount("/assets", StaticFiles(directory=os.path.join(DIST_DIR, "assets")), name="assets")
    
    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        # If path starts with api or static, return 404
        if full_path.startswith("api/") or full_path.startswith("static/"):
            return JSONResponse(status_code=404, content={"detail": "API endpoint not found"})
            
        file_path = os.path.join(DIST_DIR, full_path)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
            
        index_file = os.path.join(DIST_DIR, "index.html")
        if os.path.exists(index_file):
            return FileResponse(index_file)
            
        return JSONResponse(status_code=404, content={"detail": "Frontend build not found"})
else:
    @app.get("/")
    def index():
        return {
            "service": "PredictIQ AI API",
            "status": "online",
            "docs": "/docs",
            "health": "/api/health"
        }
