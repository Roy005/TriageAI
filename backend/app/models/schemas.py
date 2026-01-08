"""
Pydantic models for API requests and responses
"""
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from enum import Enum


class UrgencyLevel(str, Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class PatientStatus(str, Enum):
    WAITING = "waiting"
    IN_TRIAGE = "in-triage"
    WITH_DOCTOR = "with-doctor"
    DISCHARGED = "discharged"
    ADMITTED = "admitted"


class SymptomSeverity(str, Enum):
    MILD = "mild"
    MODERATE = "moderate"
    SEVERE = "severe"


# Vital Signs
class VitalSigns(BaseModel):
    heart_rate: int = Field(..., ge=30, le=220, description="Heart rate in bpm")
    blood_pressure_systolic: int = Field(..., ge=60, le=250, description="Systolic BP in mmHg")
    blood_pressure_diastolic: int = Field(..., ge=40, le=150, description="Diastolic BP in mmHg")
    oxygen_saturation: int = Field(..., ge=50, le=100, description="SpO2 percentage")
    temperature: float = Field(..., ge=90, le=108, description="Temperature in Fahrenheit")
    pain_level: Optional[int] = Field(None, ge=0, le=10, description="Pain scale 0-10")


# Symptom
class Symptom(BaseModel):
    name: str
    severity: SymptomSeverity
    duration: Optional[str] = None
    is_chief_complaint: bool = False


# Image Analysis Result
class ImageAnalysis(BaseModel):
    image_id: str
    analysis_type: str
    severity_score: float
    findings: List[str]


# Explanation (SHAP-style)
class Explanation(BaseModel):
    factor: str
    contribution: float
    description: str


# Triage Request
class TriageRequest(BaseModel):
    voice_transcript: Optional[str] = None
    vitals: VitalSigns
    patient_age: Optional[int] = Field(None, ge=0, le=150)
    patient_gender: Optional[str] = None
    has_images: bool = False


# Patient Assessment
class PatientAssessment(BaseModel):
    id: str
    patient_id: str
    timestamp: datetime
    voice_transcript: Optional[str] = None
    symptoms: List[Symptom]
    vitals: VitalSigns
    image_analysis: Optional[List[ImageAnalysis]] = None
    urgency_score: int = Field(..., ge=0, le=100)
    urgency_level: UrgencyLevel
    explanations: List[Explanation]
    confidence: float = Field(..., ge=0, le=100)
    queue_position: int
    estimated_wait_minutes: int
    status: PatientStatus = PatientStatus.WAITING


# Triage Response
class TriageResponse(BaseModel):
    assessment: PatientAssessment
    queue_position: int
    estimated_wait_minutes: int
    message: str = "Assessment completed successfully"


# Queue State
class QueueState(BaseModel):
    patients: List[PatientAssessment]
    total_waiting: int
    average_wait_time: float
    last_updated: datetime


# Validation Feedback
class ValidationFeedback(BaseModel):
    assessment_id: str
    doctor_id: str
    was_urgency_correct: bool
    actual_urgency_level: Optional[UrgencyLevel] = None
    actual_diagnosis: str
    notes: Optional[str] = None


class ValidationResponse(BaseModel):
    id: str
    assessment_id: str
    submitted_at: datetime
    message: str = "Feedback submitted successfully"


# Dashboard Metrics
class UrgencyDistribution(BaseModel):
    critical: int
    high: int
    medium: int
    low: int


class WaitTimeByUrgency(BaseModel):
    level: UrgencyLevel
    avg_wait: float


class HourlyVolume(BaseModel):
    hour: int
    count: int


class DashboardMetrics(BaseModel):
    total_patients_today: int
    average_wait_time: float
    current_queue_length: int
    urgency_distribution: UrgencyDistribution
    accuracy_rate: float
    hourly_volume: List[HourlyVolume]
    wait_time_by_urgency: List[WaitTimeByUrgency]
