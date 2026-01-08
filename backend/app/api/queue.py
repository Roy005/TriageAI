"""
Queue Management API Endpoints
"""
from fastapi import APIRouter, HTTPException
from typing import Optional

from app.models.schemas import QueueState, PatientAssessment, PatientStatus
from app.services.queue_service import queue_manager

router = APIRouter()


@router.get("/current", response_model=QueueState)
async def get_current_queue():
    """
    Get the current queue state.
    
    Returns all patients with their positions, wait times, and statuses.
    """
    return queue_manager.get_queue_state()


@router.get("/patient/{patient_id}", response_model=PatientAssessment)
async def get_patient(patient_id: str):
    """Get a specific patient's information"""
    patient = queue_manager.get_patient(patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found in queue")
    return patient


@router.post("/update-status/{patient_id}")
async def update_patient_status(patient_id: str, status: PatientStatus):
    """
    Update a patient's status in the queue.
    
    Status changes trigger queue reordering.
    """
    success = queue_manager.update_status(patient_id, status)
    if not success:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    return {
        "message": f"Status updated to {status.value}",
        "patient_id": patient_id,
        "new_status": status.value
    }


@router.delete("/{patient_id}")
async def remove_from_queue(patient_id: str):
    """Remove a patient from the queue"""
    success = queue_manager.remove_patient(patient_id)
    if not success:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    return {
        "message": "Patient removed from queue",
        "patient_id": patient_id
    }


@router.get("/stats")
async def get_queue_stats():
    """Get queue statistics"""
    state = queue_manager.get_queue_state()
    
    # Count by urgency level
    urgency_counts = {"critical": 0, "high": 0, "medium": 0, "low": 0}
    status_counts = {"waiting": 0, "in-triage": 0, "with-doctor": 0}
    
    for patient in state.patients:
        if patient.urgency_level.value in urgency_counts:
            urgency_counts[patient.urgency_level.value] += 1
        if patient.status.value in status_counts:
            status_counts[patient.status.value] += 1
    
    return {
        "total_patients": len(state.patients),
        "waiting_count": state.total_waiting,
        "average_wait_time": state.average_wait_time,
        "by_urgency": urgency_counts,
        "by_status": status_counts,
        "last_updated": state.last_updated
    }
