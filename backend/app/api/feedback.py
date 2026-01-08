"""
Clinical Validation Feedback API Endpoints
"""
from fastapi import APIRouter, HTTPException
from typing import List
from datetime import datetime
import uuid
import threading

from app.models.schemas import (
    ValidationFeedback,
    ValidationResponse,
    UrgencyLevel
)

router = APIRouter()

# In-memory storage for feedback (would be database in production)
_feedback_store: List[dict] = []
_lock = threading.Lock()


@router.post("/submit", response_model=ValidationResponse)
async def submit_feedback(feedback: ValidationFeedback):
    """
    Submit clinical validation feedback for an assessment.
    
    Doctors use this to validate AI urgency predictions.
    """
    feedback_id = str(uuid.uuid4())
    
    feedback_record = {
        "id": feedback_id,
        "assessment_id": feedback.assessment_id,
        "doctor_id": feedback.doctor_id,
        "was_correct": feedback.was_urgency_correct,
        "actual_level": feedback.actual_urgency_level.value if feedback.actual_urgency_level else None,
        "diagnosis": feedback.actual_diagnosis,
        "notes": feedback.notes,
        "submitted_at": datetime.utcnow()
    }
    
    with _lock:
        _feedback_store.append(feedback_record)
    
    return ValidationResponse(
        id=feedback_id,
        assessment_id=feedback.assessment_id,
        submitted_at=datetime.utcnow(),
        message="Feedback submitted successfully. Thank you for helping improve our AI."
    )


@router.get("/history")
async def get_feedback_history(
    limit: int = 50,
    doctor_id: str = None
):
    """
    Get validation feedback history.
    
    Optionally filter by doctor ID.
    """
    with _lock:
        records = list(_feedback_store)
    
    if doctor_id:
        records = [r for r in records if r.get("doctor_id") == doctor_id]
    
    # Sort by submission time, newest first
    records.sort(key=lambda x: x.get("submitted_at", datetime.min), reverse=True)
    
    return {
        "total": len(records),
        "records": records[:limit]
    }


@router.get("/accuracy")
async def get_accuracy_metrics():
    """
    Get AI accuracy metrics based on clinical validation.
    """
    with _lock:
        if not _feedback_store:
            return {
                "total_validations": 0,
                "accuracy_rate": 0,
                "message": "No validations yet"
            }
        
        total = len(_feedback_store)
        correct = sum(1 for f in _feedback_store if f.get("was_correct", False))
        accuracy = (correct / total) * 100 if total > 0 else 0
        
        # Count by urgency level accuracy
        level_stats = {
            "critical": {"total": 0, "correct": 0},
            "high": {"total": 0, "correct": 0},
            "medium": {"total": 0, "correct": 0},
            "low": {"total": 0, "correct": 0},
        }
        
        for record in _feedback_store:
            actual_level = record.get("actual_level")
            if actual_level in level_stats:
                level_stats[actual_level]["total"] += 1
                if record.get("was_correct"):
                    level_stats[actual_level]["correct"] += 1
    
    return {
        "total_validations": total,
        "correct_predictions": correct,
        "accuracy_rate": round(accuracy, 1),
        "by_urgency_level": level_stats,
        "last_updated": datetime.utcnow()
    }


@router.get("/feedback/{feedback_id}")
async def get_feedback(feedback_id: str):
    """Get a specific feedback record"""
    with _lock:
        for record in _feedback_store:
            if record.get("id") == feedback_id:
                return record
    
    raise HTTPException(status_code=404, detail="Feedback not found")
