"""
Queue Management Service
Handles patient queue operations and state management
"""
from typing import List, Optional
from datetime import datetime
import uuid
import threading

from app.models.schemas import (
    PatientAssessment,
    QueueState,
    UrgencyLevel,
    PatientStatus
)
from app.core.config import settings


class QueueManager:
    """In-memory queue manager for demonstration"""
    
    def __init__(self):
        self._queue: List[PatientAssessment] = []
        self._lock = threading.Lock()
    
    def add_patient(self, assessment: PatientAssessment) -> int:
        """Add a patient to the queue and return their position"""
        with self._lock:
            self._queue.append(assessment)
            self._reorder_queue()
            return self._get_position(assessment.id)
    
    def _reorder_queue(self):
        """Reorder queue by urgency score (highest first)"""
        # Only reorder waiting patients
        waiting = [p for p in self._queue if p.status == PatientStatus.WAITING]
        other = [p for p in self._queue if p.status != PatientStatus.WAITING]
        
        waiting.sort(key=lambda p: p.urgency_score, reverse=True)
        
        # Update positions and wait times
        for i, patient in enumerate(waiting):
            patient.queue_position = i + 1
            patient.estimated_wait_minutes = self._calculate_wait_time(
                i, patient.urgency_level
            )
        
        self._queue = other + waiting
    
    def _calculate_wait_time(self, position: int, level: UrgencyLevel) -> int:
        """Calculate estimated wait time based on position and urgency"""
        base_times = {
            UrgencyLevel.CRITICAL: settings.CRITICAL_WAIT_TIME_MINUTES,
            UrgencyLevel.HIGH: settings.HIGH_WAIT_TIME_MINUTES,
            UrgencyLevel.MEDIUM: settings.MEDIUM_WAIT_TIME_MINUTES,
            UrgencyLevel.LOW: settings.LOW_WAIT_TIME_MINUTES,
        }
        
        # Wait time increases with position
        multiplier = min(position * 0.5 + 1, 3)
        return int(base_times.get(level, 30) * multiplier)
    
    def _get_position(self, patient_id: str) -> int:
        """Get current queue position for a patient"""
        waiting = [p for p in self._queue if p.status == PatientStatus.WAITING]
        for i, patient in enumerate(waiting):
            if patient.id == patient_id:
                return i + 1
        return -1
    
    def get_queue_state(self) -> QueueState:
        """Get current queue state"""
        with self._lock:
            waiting = [p for p in self._queue if p.status == PatientStatus.WAITING]
            total_wait = sum(p.estimated_wait_minutes for p in waiting)
            avg_wait = total_wait / len(waiting) if waiting else 0
            
            return QueueState(
                patients=list(self._queue),
                total_waiting=len(waiting),
                average_wait_time=round(avg_wait, 1),
                last_updated=datetime.utcnow()
            )
    
    def get_patient(self, patient_id: str) -> Optional[PatientAssessment]:
        """Get a specific patient by ID"""
        with self._lock:
            for patient in self._queue:
                if patient.id == patient_id:
                    return patient
            return None
    
    def update_status(self, patient_id: str, new_status: PatientStatus) -> bool:
        """Update a patient's status"""
        with self._lock:
            for patient in self._queue:
                if patient.id == patient_id:
                    patient.status = new_status
                    self._reorder_queue()
                    return True
            return False
    
    def remove_patient(self, patient_id: str) -> bool:
        """Remove a patient from the queue"""
        with self._lock:
            initial_length = len(self._queue)
            self._queue = [p for p in self._queue if p.id != patient_id]
            if len(self._queue) < initial_length:
                self._reorder_queue()
                return True
            return False
    
    def get_waiting_count(self) -> int:
        """Get count of waiting patients"""
        with self._lock:
            return len([p for p in self._queue if p.status == PatientStatus.WAITING])


# Singleton instance
queue_manager = QueueManager()
