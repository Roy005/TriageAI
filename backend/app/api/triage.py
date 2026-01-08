"""
Triage API Endpoints
"""
from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from typing import Optional, List
from datetime import datetime
import uuid

from app.models.schemas import (
    TriageRequest,
    TriageResponse,
    PatientAssessment,
    VitalSigns,
    PatientStatus
)
from app.ml.urgency_model import urgency_model
from app.services.queue_service import queue_manager

router = APIRouter()


@router.post("/assess", response_model=TriageResponse)
async def assess_patient(request: TriageRequest):
    """
    Perform triage assessment on a patient.
    
    Takes vital signs and optional voice transcript to calculate urgency score.
    """
    try:
        # Calculate urgency using the ML model
        urgency_score, urgency_level, symptoms, explanations = urgency_model.calculate_urgency(
            vitals=request.vitals,
            transcript=request.voice_transcript or ""
        )
        
        # Calculate confidence
        confidence = urgency_model.calculate_confidence(explanations)
        
        # Create patient assessment
        patient_id = f"PT-{uuid.uuid4().hex[:8].upper()}"
        assessment_id = str(uuid.uuid4())
        
        assessment = PatientAssessment(
            id=assessment_id,
            patient_id=patient_id,
            timestamp=datetime.utcnow(),
            voice_transcript=request.voice_transcript,
            symptoms=symptoms,
            vitals=request.vitals,
            urgency_score=urgency_score,
            urgency_level=urgency_level,
            explanations=explanations,
            confidence=round(confidence, 1),
            queue_position=0,  # Will be set by queue manager
            estimated_wait_minutes=0,  # Will be set by queue manager
            status=PatientStatus.WAITING
        )
        
        # Add to queue
        queue_position = queue_manager.add_patient(assessment)
        
        # Get updated assessment with queue info
        updated_assessment = queue_manager.get_patient(assessment_id)
        if updated_assessment:
            assessment = updated_assessment
        
        return TriageResponse(
            assessment=assessment,
            queue_position=assessment.queue_position,
            estimated_wait_minutes=assessment.estimated_wait_minutes,
            message=f"Assessment complete. Patient assigned to position #{assessment.queue_position}"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Assessment failed: {str(e)}")


@router.post("/assess-multimodal")
async def assess_patient_multimodal(
    vitals_json: str = Form(...),
    voice_transcript: Optional[str] = Form(None),
    audio: Optional[UploadFile] = File(None),
    images: Optional[List[UploadFile]] = File(None)
):
    """
    Perform multimodal triage assessment with audio and images.
    
    This endpoint accepts form data with files for a complete assessment.
    """
    import json
    
    try:
        # Parse vitals from JSON string
        vitals_data = json.loads(vitals_json)
        vitals = VitalSigns(**vitals_data)
        
        # TODO: Process audio file with Azure Speech-to-Text
        # For now, use the provided transcript
        transcript = voice_transcript or ""
        
        if audio and not transcript:
            # In production, this would call Azure Speech API
            transcript = "[Audio transcription would be processed here]"
        
        # TODO: Process images with Azure Computer Vision
        image_analysis = None
        if images:
            # In production, this would call Azure Vision API
            pass
        
        # Calculate urgency
        urgency_score, urgency_level, symptoms, explanations = urgency_model.calculate_urgency(
            vitals=vitals,
            transcript=transcript
        )
        
        confidence = urgency_model.calculate_confidence(explanations)
        
        # Create assessment
        patient_id = f"PT-{uuid.uuid4().hex[:8].upper()}"
        assessment_id = str(uuid.uuid4())
        
        assessment = PatientAssessment(
            id=assessment_id,
            patient_id=patient_id,
            timestamp=datetime.utcnow(),
            voice_transcript=transcript,
            symptoms=symptoms,
            vitals=vitals,
            image_analysis=image_analysis,
            urgency_score=urgency_score,
            urgency_level=urgency_level,
            explanations=explanations,
            confidence=round(confidence, 1),
            queue_position=0,
            estimated_wait_minutes=0,
            status=PatientStatus.WAITING
        )
        
        queue_position = queue_manager.add_patient(assessment)
        updated_assessment = queue_manager.get_patient(assessment_id)
        
        if updated_assessment:
            assessment = updated_assessment
        
        return TriageResponse(
            assessment=assessment,
            queue_position=assessment.queue_position,
            estimated_wait_minutes=assessment.estimated_wait_minutes
        )
        
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid vitals JSON format")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Multimodal assessment failed: {str(e)}")


@router.get("/assessment/{assessment_id}", response_model=PatientAssessment)
async def get_assessment(assessment_id: str):
    """Get a specific assessment by ID"""
    assessment = queue_manager.get_patient(assessment_id)
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")
    return assessment
