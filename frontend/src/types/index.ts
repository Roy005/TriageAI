// Patient and Triage Types for TriageAI

export interface VitalSigns {
  heartRate: number;           // bpm (60-100 normal)
  bloodPressureSystolic: number;  // mmHg (90-120 normal)
  bloodPressureDiastolic: number; // mmHg (60-80 normal)
  oxygenSaturation: number;    // % (95-100 normal)
  temperature: number;         // °F (97-99 normal)
  painLevel?: number;          // 1-10 scale
}

export interface Symptom {
  name: string;
  severity: 'mild' | 'moderate' | 'severe';
  duration?: string;
  isChiefComplaint?: boolean;
}

export interface ImageAnalysis {
  imageId: string;
  analysisType: 'wound' | 'skin' | 'general';
  severityScore: number;
  findings: string[];
}

export interface Explanation {
  factor: string;
  contribution: number; // SHAP value contribution to score
  description: string;
}

export interface PatientAssessment {
  id: string;
  patientId: string;
  timestamp: Date;
  voiceTranscript?: string;
  symptoms: Symptom[];
  vitals: VitalSigns;
  imageAnalysis?: ImageAnalysis[];
  urgencyScore: number;
  urgencyLevel: UrgencyLevel;
  explanations: Explanation[];
  confidence: number;
  queuePosition: number;
  estimatedWaitMinutes: number;
  status: PatientStatus;
  assignedDoctor?: string;
  notes?: string;
}

export type UrgencyLevel = 'critical' | 'high' | 'medium' | 'low';

export type PatientStatus = 
  | 'waiting' 
  | 'in-triage' 
  | 'with-doctor' 
  | 'discharged' 
  | 'admitted';

export interface QueueState {
  patients: PatientAssessment[];
  totalWaiting: number;
  averageWaitTime: number;
  lastUpdated: Date;
}

export interface TriageRequest {
  voiceAudio?: Blob;
  voiceTranscript?: string;
  vitals: VitalSigns;
  images?: File[];
  patientAge?: number;
  patientGender?: 'male' | 'female' | 'other';
}

export interface TriageResponse {
  assessment: PatientAssessment;
  queueState: QueueState;
}

export interface ValidationFeedback {
  assessmentId: string;
  doctorId: string;
  actualDiagnosis: string;
  wasUrgencyCorrect: boolean;
  correctUrgencyLevel?: UrgencyLevel;
  notes?: string;
  timestamp: Date;
}

export interface DashboardMetrics {
  totalPatientsToday: number;
  averageWaitTime: number;
  currentQueueLength: number;
  urgencyDistribution: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  accuracyRate: number;
  hourlyVolume: { hour: number; count: number }[];
  waitTimeByUrgency: { level: UrgencyLevel; avgWait: number }[];
}

// Utility function to get urgency level from score
export function getUrgencyLevel(score: number): UrgencyLevel {
  if (score >= 90) return 'critical';
  if (score >= 70) return 'high';
  if (score >= 50) return 'medium';
  return 'low';
}

// Urgency level colors
export const urgencyColors: Record<UrgencyLevel, string> = {
  critical: '#dc2626', // Red
  high: '#ea580c',     // Orange
  medium: '#ca8a04',   // Yellow/Amber
  low: '#16a34a',      // Green
};

// Urgency level labels
export const urgencyLabels: Record<UrgencyLevel, string> = {
  critical: 'Critical - Immediate',
  high: 'High - <15 min',
  medium: 'Medium - <60 min',
  low: 'Low - Non-urgent',
};
