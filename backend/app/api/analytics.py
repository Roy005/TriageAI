"""
Analytics Dashboard API Endpoints
"""
from fastapi import APIRouter
from datetime import datetime
import random

from app.models.schemas import (
    DashboardMetrics,
    UrgencyDistribution,
    WaitTimeByUrgency,
    HourlyVolume,
    UrgencyLevel
)
from app.services.queue_service import queue_manager

router = APIRouter()


@router.get("/dashboard", response_model=DashboardMetrics)
async def get_dashboard_metrics():
    """
    Get aggregated dashboard metrics.
    
    Returns patient counts, wait times, accuracy, and distributions.
    """
    queue_state = queue_manager.get_queue_state()
    
    # Count urgency distribution from queue
    urgency_counts = {"critical": 0, "high": 0, "medium": 0, "low": 0}
    for patient in queue_state.patients:
        level = patient.urgency_level.value
        if level in urgency_counts:
            urgency_counts[level] += 1
    
    # If queue is empty, generate demo data
    if not queue_state.patients:
        urgency_counts = {
            "critical": 3 + random.randint(0, 2),
            "high": 8 + random.randint(0, 4),
            "medium": 15 + random.randint(0, 8),
            "low": 12 + random.randint(0, 6),
        }
    
    total_today = sum(urgency_counts.values())
    
    # Generate hourly volume (simulated)
    hourly_volume = []
    for hour in range(24):
        # Higher volume during daytime
        if 8 <= hour <= 20:
            count = random.randint(3, 10)
        else:
            count = random.randint(0, 3)
        hourly_volume.append(HourlyVolume(hour=hour, count=count))
    
    # Wait times by urgency (simulated averages)
    wait_times = [
        WaitTimeByUrgency(level=UrgencyLevel.CRITICAL, avg_wait=5 + random.randint(0, 3)),
        WaitTimeByUrgency(level=UrgencyLevel.HIGH, avg_wait=12 + random.randint(0, 8)),
        WaitTimeByUrgency(level=UrgencyLevel.MEDIUM, avg_wait=28 + random.randint(0, 15)),
        WaitTimeByUrgency(level=UrgencyLevel.LOW, avg_wait=50 + random.randint(0, 25)),
    ]
    
    return DashboardMetrics(
        total_patients_today=total_today,
        average_wait_time=queue_state.average_wait_time or 18.5,
        current_queue_length=queue_state.total_waiting,
        urgency_distribution=UrgencyDistribution(**urgency_counts),
        accuracy_rate=85 + random.randint(0, 10),  # Simulated
        hourly_volume=hourly_volume,
        wait_time_by_urgency=wait_times
    )


@router.get("/trends")
async def get_trends():
    """Get historical trends (last 7 days simulated)"""
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    
    return {
        "daily_volume": [
            {"day": day, "count": 40 + random.randint(0, 30)}
            for day in days
        ],
        "accuracy_trend": [
            {"day": day, "accuracy": 82 + random.randint(0, 15)}
            for day in days
        ],
        "wait_time_trend": [
            {"day": day, "avg_wait": 15 + random.randint(0, 20)}
            for day in days
        ],
    }


@router.get("/performance")
async def get_performance_metrics():
    """Get system performance metrics"""
    return {
        "ml_model": {
            "version": "1.0.0",
            "accuracy": 87.5,
            "last_retrained": "2024-01-01T00:00:00Z",
            "total_predictions": 1247
        },
        "queue": {
            "current_length": queue_manager.get_waiting_count(),
            "processed_today": random.randint(30, 60),
            "average_processing_time_seconds": 2.3
        },
        "system": {
            "uptime_hours": random.randint(100, 1000),
            "api_latency_ms": 45 + random.randint(0, 30),
            "status": "operational"
        }
    }
