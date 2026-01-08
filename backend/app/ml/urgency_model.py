"""
Urgency Scoring Model - Rule-based for demonstration
In production, this would be replaced with a trained ML model (XGBoost/Random Forest)
"""
from typing import List, Tuple
import random

from app.models.schemas import (
    VitalSigns, 
    Symptom, 
    SymptomSeverity,
    Explanation, 
    UrgencyLevel
)


# Symptom keywords and their risk scores
SYMPTOM_KEYWORDS = {
    # Critical symptoms
    "chest pain": {"score": 25, "severity": SymptomSeverity.SEVERE, "is_chief": True},
    "difficulty breathing": {"score": 25, "severity": SymptomSeverity.SEVERE, "is_chief": True},
    "shortness of breath": {"score": 22, "severity": SymptomSeverity.SEVERE, "is_chief": True},
    "unconscious": {"score": 30, "severity": SymptomSeverity.SEVERE, "is_chief": True},
    "unresponsive": {"score": 30, "severity": SymptomSeverity.SEVERE, "is_chief": True},
    "seizure": {"score": 28, "severity": SymptomSeverity.SEVERE, "is_chief": True},
    "stroke": {"score": 30, "severity": SymptomSeverity.SEVERE, "is_chief": True},
    "heart attack": {"score": 30, "severity": SymptomSeverity.SEVERE, "is_chief": True},
    
    # High urgency symptoms
    "severe pain": {"score": 18, "severity": SymptomSeverity.SEVERE, "is_chief": True},
    "bleeding": {"score": 15, "severity": SymptomSeverity.MODERATE, "is_chief": False},
    "heavy bleeding": {"score": 22, "severity": SymptomSeverity.SEVERE, "is_chief": True},
    "confusion": {"score": 18, "severity": SymptomSeverity.MODERATE, "is_chief": False},
    "altered mental status": {"score": 20, "severity": SymptomSeverity.SEVERE, "is_chief": True},
    "dizziness": {"score": 12, "severity": SymptomSeverity.MODERATE, "is_chief": False},
    "fainting": {"score": 16, "severity": SymptomSeverity.MODERATE, "is_chief": True},
    "vomiting blood": {"score": 22, "severity": SymptomSeverity.SEVERE, "is_chief": True},
    
    # Medium urgency symptoms
    "fever": {"score": 8, "severity": SymptomSeverity.MODERATE, "is_chief": False},
    "high fever": {"score": 12, "severity": SymptomSeverity.MODERATE, "is_chief": False},
    "headache": {"score": 6, "severity": SymptomSeverity.MILD, "is_chief": False},
    "severe headache": {"score": 14, "severity": SymptomSeverity.MODERATE, "is_chief": True},
    "abdominal pain": {"score": 10, "severity": SymptomSeverity.MODERATE, "is_chief": True},
    "nausea": {"score": 5, "severity": SymptomSeverity.MILD, "is_chief": False},
    "vomiting": {"score": 7, "severity": SymptomSeverity.MILD, "is_chief": False},
    "diarrhea": {"score": 5, "severity": SymptomSeverity.MILD, "is_chief": False},
    
    # Low urgency symptoms
    "cough": {"score": 3, "severity": SymptomSeverity.MILD, "is_chief": False},
    "cold": {"score": 2, "severity": SymptomSeverity.MILD, "is_chief": False},
    "sore throat": {"score": 3, "severity": SymptomSeverity.MILD, "is_chief": False},
    "minor cut": {"score": 2, "severity": SymptomSeverity.MILD, "is_chief": False},
    "bruise": {"score": 1, "severity": SymptomSeverity.MILD, "is_chief": False},
    "rash": {"score": 3, "severity": SymptomSeverity.MILD, "is_chief": False},
}


class UrgencyModel:
    """Rule-based urgency scoring model for demonstration"""
    
    def __init__(self):
        self.version = "1.0.0"
    
    def calculate_urgency(
        self, 
        vitals: VitalSigns, 
        transcript: str = ""
    ) -> Tuple[int, UrgencyLevel, List[Symptom], List[Explanation]]:
        """
        Calculate urgency score based on vitals and symptoms
        
        Returns:
            Tuple of (urgency_score, urgency_level, symptoms, explanations)
        """
        base_score = 30  # Base score
        explanations: List[Explanation] = []
        symptoms: List[Symptom] = []
        
        transcript_lower = transcript.lower()
        
        # === Vital Signs Scoring ===
        
        # Heart Rate
        hr_contribution = 0
        hr_desc = f"Current: {vitals.heart_rate} bpm"
        if vitals.heart_rate > 130:
            hr_contribution = 20
            hr_desc += " (severely elevated)"
        elif vitals.heart_rate > 110:
            hr_contribution = 12
            hr_desc += " (elevated)"
        elif vitals.heart_rate < 50:
            hr_contribution = 15
            hr_desc += " (bradycardia)"
        elif vitals.heart_rate < 60:
            hr_contribution = 8
            hr_desc += " (low)"
        else:
            hr_desc += " (normal)"
        
        if hr_contribution > 0:
            base_score += hr_contribution
            explanations.append(Explanation(
                factor="Heart Rate",
                contribution=hr_contribution,
                description=hr_desc
            ))
        
        # Blood Pressure
        bp_contribution = 0
        bp_desc = f"Current: {vitals.blood_pressure_systolic}/{vitals.blood_pressure_diastolic} mmHg"
        if vitals.blood_pressure_systolic > 180 or vitals.blood_pressure_diastolic > 120:
            bp_contribution = 20
            bp_desc += " (hypertensive crisis)"
        elif vitals.blood_pressure_systolic > 160:
            bp_contribution = 12
            bp_desc += " (severely high)"
        elif vitals.blood_pressure_systolic < 90:
            bp_contribution = 18
            bp_desc += " (hypotensive)"
        elif vitals.blood_pressure_systolic > 140:
            bp_contribution = 8
            bp_desc += " (elevated)"
        else:
            bp_desc += " (normal)"
        
        if bp_contribution > 0:
            base_score += bp_contribution
            explanations.append(Explanation(
                factor="Blood Pressure",
                contribution=bp_contribution,
                description=bp_desc
            ))
        
        # Oxygen Saturation
        spo2_contribution = 0
        spo2_desc = f"Current: {vitals.oxygen_saturation}%"
        if vitals.oxygen_saturation < 88:
            spo2_contribution = 30
            spo2_desc += " (critically low)"
        elif vitals.oxygen_saturation < 92:
            spo2_contribution = 22
            spo2_desc += " (very low)"
        elif vitals.oxygen_saturation < 95:
            spo2_contribution = 12
            spo2_desc += " (low)"
        else:
            spo2_desc += " (normal)"
        
        if spo2_contribution > 0:
            base_score += spo2_contribution
            explanations.append(Explanation(
                factor="Oxygen Saturation",
                contribution=spo2_contribution,
                description=spo2_desc
            ))
        
        # Temperature
        temp_contribution = 0
        temp_desc = f"Current: {vitals.temperature}°F"
        if vitals.temperature > 104:
            temp_contribution = 20
            temp_desc += " (hyperpyrexia)"
        elif vitals.temperature > 102:
            temp_contribution = 12
            temp_desc += " (high fever)"
        elif vitals.temperature > 100.4:
            temp_contribution = 6
            temp_desc += " (fever)"
        elif vitals.temperature < 95:
            temp_contribution = 18
            temp_desc += " (hypothermia)"
        else:
            temp_desc += " (normal)"
        
        if temp_contribution > 0:
            base_score += temp_contribution
            explanations.append(Explanation(
                factor="Temperature",
                contribution=temp_contribution,
                description=temp_desc
            ))
        
        # Pain Level
        if vitals.pain_level is not None:
            pain_contribution = 0
            pain_desc = f"Reported: {vitals.pain_level}/10"
            if vitals.pain_level >= 9:
                pain_contribution = 15
                pain_desc += " (severe)"
            elif vitals.pain_level >= 7:
                pain_contribution = 10
                pain_desc += " (significant)"
            elif vitals.pain_level >= 5:
                pain_contribution = 5
                pain_desc += " (moderate)"
            else:
                pain_desc += " (mild/none)"
            
            if pain_contribution > 0:
                base_score += pain_contribution
                explanations.append(Explanation(
                    factor="Pain Level",
                    contribution=pain_contribution,
                    description=pain_desc
                ))
        
        # === Symptom Analysis from Transcript ===
        for keyword, info in SYMPTOM_KEYWORDS.items():
            if keyword in transcript_lower:
                base_score += info["score"]
                symptoms.append(Symptom(
                    name=keyword.title(),
                    severity=info["severity"],
                    is_chief_complaint=info["is_chief"]
                ))
                if info["score"] >= 10:  # Only add significant symptoms to explanations
                    explanations.append(Explanation(
                        factor=f"Symptom: {keyword.title()}",
                        contribution=info["score"],
                        description=f"Detected in chief complaint"
                    ))
        
        # Add default symptom if none detected
        if not symptoms:
            symptoms.append(Symptom(
                name="General Complaint",
                severity=SymptomSeverity.MILD,
                is_chief_complaint=True
            ))
        
        # === Calculate Final Score ===
        urgency_score = min(100, max(0, base_score))
        
        # Sort explanations by contribution
        explanations.sort(key=lambda x: x.contribution, reverse=True)
        
        # Determine urgency level
        if urgency_score >= 90:
            urgency_level = UrgencyLevel.CRITICAL
        elif urgency_score >= 70:
            urgency_level = UrgencyLevel.HIGH
        elif urgency_score >= 50:
            urgency_level = UrgencyLevel.MEDIUM
        else:
            urgency_level = UrgencyLevel.LOW
        
        return urgency_score, urgency_level, symptoms, explanations[:5]
    
    def calculate_confidence(self, explanations: List[Explanation]) -> float:
        """Calculate confidence based on available data points"""
        base_confidence = 70
        
        # More data points = higher confidence
        data_points = len(explanations)
        if data_points >= 4:
            base_confidence += 15
        elif data_points >= 2:
            base_confidence += 10
        elif data_points >= 1:
            base_confidence += 5
        
        # Add some randomness for realism
        confidence = base_confidence + random.uniform(-5, 10)
        
        return min(98, max(60, confidence))


# Singleton instance
urgency_model = UrgencyModel()
