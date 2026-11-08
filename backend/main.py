import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base, SessionLocal
from app.seed import seed_database
from app.api.endpoints import router as api_router

# Initialize database tables
Base.metadata.create_all(bind=engine)

# Seed database on startup if empty
db = SessionLocal()
try:
    seed_database(db)
finally:
    db.close()

app = FastAPI(
    title="PHARMASEC - Pharmaceutical Cybersecurity Intelligence Center",
    description="Enterprise SOC and Educational Cyber Simulation Platform for Pharmaceutical Infrastructure",
    version="1.0.0"
)

# CORS configuration for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)

@app.get("/")
def root():
    return {
        "platform": "PHARMASEC - Pharmaceutical Cybersecurity Intelligence Center",
        "status": "ONLINE",
        "soc_mode": "ACTIVE_MONITORING",
        "api_docs": "/docs",
        "disclaimer": "All simulated events and scenarios are synthetic demonstration data for pharmaceutical cybersecurity education."
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
