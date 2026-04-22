"""
Training Orchestrator – FastAPI Wrapper
Exposes REST endpoints to start/stop/monitor federated training sessions.
Called by the backend BullMQ worker.
"""

import os
import asyncio
import uuid
from typing import Dict, Optional
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import uvicorn
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="AI Training Orchestrator", version="1.0.0")

# ─── In-Memory Training Session Tracker ─────────────────

training_sessions: Dict[str, dict] = {}


# ─── Request/Response Models ────────────────────────────

class StartTrainingRequest(BaseModel):
    jobId: str
    modelCID: str
    configCID: str
    maxRounds: int = 5
    minNodes: int = 2


class TrainingStatus(BaseModel):
    sessionId: str
    jobId: str
    status: str  # "initializing", "training", "aggregating", "completed", "failed"
    currentRound: int
    totalRounds: int
    metrics: Optional[dict] = None


# ─── Endpoints ──────────────────────────────────────────

@app.get("/health")
async def health():
    """Health check endpoint."""
    return {"status": "ok", "service": "training-orchestrator"}


@app.post("/start-training", response_model=TrainingStatus)
async def start_training(request: StartTrainingRequest):
    """
    Start a new federated training session.
    Downloads the model from IPFS, initializes Flower FL server,
    and begins training rounds.
    """
    session_id = str(uuid.uuid4())

    # Register the session
    training_sessions[session_id] = {
        "sessionId": session_id,
        "jobId": request.jobId,
        "status": "initializing",
        "currentRound": 0,
        "totalRounds": request.maxRounds,
        "metrics": {"loss": [], "accuracy": []},
        "modelCID": request.modelCID,
        "configCID": request.configCID,
        "minNodes": request.minNodes,
    }

    # Start training in background
    asyncio.create_task(_run_training(session_id, request))

    return TrainingStatus(**training_sessions[session_id])


@app.get("/status/{session_id}", response_model=TrainingStatus)
async def get_status(session_id: str):
    """Get the current status of a training session."""
    if session_id not in training_sessions:
        raise HTTPException(status_code=404, detail="Session not found")
    return TrainingStatus(**training_sessions[session_id])


@app.get("/sessions")
async def list_sessions():
    """List all training sessions."""
    return list(training_sessions.values())


@app.post("/stop/{session_id}")
async def stop_training(session_id: str):
    """Stop a training session."""
    if session_id not in training_sessions:
        raise HTTPException(status_code=404, detail="Session not found")

    training_sessions[session_id]["status"] = "stopped"
    return {"message": f"Session {session_id} stopped"}


# ─── Background Training Logic ─────────────────────────

async def _run_training(session_id: str, request: StartTrainingRequest):
    """
    Simulates federated learning rounds.
    In production, this would launch a Flower FL server
    and coordinate actual GPU workers.
    """
    session = training_sessions[session_id]

    try:
        session["status"] = "training"

        for round_num in range(1, request.maxRounds + 1):
            if session["status"] == "stopped":
                break

            session["currentRound"] = round_num

            # Simulate a training round (2 seconds per round)
            await asyncio.sleep(2)

            # Simulate metrics (in production, these come from Flower)
            import random
            loss = max(0.1, 2.5 - (round_num * 0.3) + random.uniform(-0.1, 0.1))
            accuracy = min(0.99, 0.3 + (round_num * 0.08) + random.uniform(-0.02, 0.02))

            session["metrics"]["loss"].append(round(loss, 4))
            session["metrics"]["accuracy"].append(round(accuracy, 4))

            session["status"] = "aggregating" if round_num < request.maxRounds else "completed"

            # Brief aggregation pause
            if round_num < request.maxRounds:
                await asyncio.sleep(0.5)
                session["status"] = "training"

        if session["status"] != "stopped":
            session["status"] = "completed"

    except Exception as e:
        session["status"] = "failed"
        session["metrics"]["error"] = str(e)


# ─── Entry Point ────────────────────────────────────────

if __name__ == "__main__":
    port = int(os.getenv("ORCHESTRATOR_PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
