import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api.routes import api_router
from .signaling import signaling_router

app = FastAPI(title="Pet Avatar Backend (FastAPI)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")
app.include_router(signaling_router)

@app.get("/")
async def root():
    return {"status": "ok", "message": "Pet Avatar FastAPI running"}
