from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import uvicorn
import datetime

app = FastAPI(title="AI Guardrail Backend")

# Allow CORS for the extension
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Simple in-memory DB for MVP
telemetry_logs = []

class DLPRule(BaseModel):
    id: str
    name: str
    pattern: str
    description: str

class TelemetryEvent(BaseModel):
    timestamp: str
    domain: str
    rule_id: str
    user_id: str

@app.get("/")
def read_root():
    return {"status": "ok", "message": "AI Guardrail Backend is running"}

@app.get("/api/rules", response_model=List[DLPRule])
def get_rules():
    # Return a list of Regex rules to detect sensitive data
    # Patterns should be Javascript-compatible regex strings
    return [
        {
            "id": "rule-ssn",
            "name": "Social Security Number",
            "pattern": "\\b\\d{3}-\\d{2}-\\d{4}\\b",
            "description": "Detects US SSNs"
        },
        {
            "id": "rule-cc",
            "name": "Credit Card Number",
            "pattern": "\\b(?:\\d[ -]*?){13,16}\\b",
            "description": "Detects generic Credit Card numbers"
        },
        {
            "id": "rule-aadhaar",
            "name": "Aadhaar Card Number",
            "pattern": "\\b[2-9]\\d{3}[ -]?\\d{4}[ -]?\\d{4}\\b",
            "description": "Detects Indian Aadhaar Card numbers"
        },
        {
            "id": "rule-pan",
            "name": "PAN Card Number",
            "pattern": "\\b[A-Z]{5}\\d{4}[A-Z]\\b",
            "description": "Detects Indian Permanent Account Numbers (PAN)"
        },
        {
            "id": "rule-indian-phone",
            "name": "Indian Phone Number",
            "pattern": "\\b(?:\\+91[-.\\s]?)?[6-9]\\d{9}\\b",
            "description": "Detects Indian mobile phone numbers"
        },
        {
            "id": "rule-api-key",
            "name": "Generic API Key",
            "pattern": "(?i)(api[_-]?key|secret[_-]?key|access[_-]?token)[\"']?\\s*[:=]\\s*[\"']?[a-zA-Z0-9\\-_]{16,}",
            "description": "Detects potential API keys"
        },
        {
            "id": "rule-confidential-keyword",
            "name": "Confidential Document Keyword",
            "pattern": "(?i)\\b(highly\\s+confidential|internal\\s+only|do\\s+not\\s+distribute)\\b",
            "description": "Detects internal document classification markings"
        }
    ]

@app.post("/api/telemetry")
async def log_telemetry(event: TelemetryEvent):
    # Log the event (in reality, save to database)
    event.timestamp = datetime.datetime.utcnow().isoformat() + "Z"
    telemetry_logs.append(event)
    print(f"SECURITY ALERT: Blocked sensitive paste on {event.domain} triggering rule {event.rule_id} by user {event.user_id}")
    return {"status": "logged"}

@app.get("/api/telemetry")
def get_telemetry():
    return {"logs": telemetry_logs}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
