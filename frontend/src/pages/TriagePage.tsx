import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import VoiceRecorder from '../components/VoiceRecorder';
import VitalsInput from '../components/VitalsInput';
import ImageUpload from '../components/ImageUpload';
import UrgencyResult from '../components/UrgencyResult';
import type { VitalSigns, PatientAssessment, TriageRequest } from '../types';
import { getUrgencyLevel } from '../types';
import SendIcon from '@mui/icons-material/Send';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import '../index.css';

// Mock triage assessment function
function mockTriageAssessment(request: TriageRequest): PatientAssessment {
    // Simulate urgency scoring based on vitals
    let baseScore = 50;

    // Heart rate factors
    if (request.vitals.heartRate > 120) baseScore += 20;
    else if (request.vitals.heartRate > 100) baseScore += 10;
    else if (request.vitals.heartRate < 50) baseScore += 15;

    // Blood pressure factors
    if (request.vitals.bloodPressureSystolic > 180) baseScore += 20;
    else if (request.vitals.bloodPressureSystolic > 140) baseScore += 10;
    else if (request.vitals.bloodPressureSystolic < 90) baseScore += 15;

    // Oxygen saturation
    if (request.vitals.oxygenSaturation < 90) baseScore += 25;
    else if (request.vitals.oxygenSaturation < 94) baseScore += 15;

    // Temperature
    if (request.vitals.temperature > 103) baseScore += 15;
    else if (request.vitals.temperature > 100.4) baseScore += 8;

    // Pain level
    if (request.vitals.painLevel && request.vitals.painLevel > 8) baseScore += 15;
    else if (request.vitals.painLevel && request.vitals.painLevel > 6) baseScore += 8;

    // Voice transcript keywords
    const transcript = request.voiceTranscript?.toLowerCase() || '';
    if (transcript.includes('chest pain')) baseScore += 20;
    if (transcript.includes('breathing') || transcript.includes('breath')) baseScore += 15;
    if (transcript.includes('dizzy') || transcript.includes('faint')) baseScore += 10;
    if (transcript.includes('severe')) baseScore += 10;
    if (transcript.includes('confusion') || transcript.includes('confused')) baseScore += 15;

    // Cap score at 100
    const urgencyScore = Math.min(100, Math.max(0, baseScore));
    const urgencyLevel = getUrgencyLevel(urgencyScore);

    // Calculate wait time based on queue position
    const queuePosition = Math.floor(Math.random() * 5) + 1;
    const waitTimePerPatient = urgencyLevel === 'critical' ? 3 : urgencyLevel === 'high' ? 5 : 10;
    const estimatedWait = queuePosition * waitTimePerPatient;

    // Extract symptoms from transcript
    const symptoms = [];
    if (transcript.includes('chest pain')) {
        symptoms.push({ name: 'Chest Pain', severity: 'severe' as const, isChiefComplaint: true });
    }
    if (transcript.includes('headache')) {
        symptoms.push({ name: 'Headache', severity: 'moderate' as const });
    }
    if (transcript.includes('fever')) {
        symptoms.push({ name: 'Fever', severity: request.vitals.temperature > 102 ? 'severe' as const : 'moderate' as const });
    }
    if (transcript.includes('nausea')) {
        symptoms.push({ name: 'Nausea', severity: 'mild' as const });
    }
    if (transcript.includes('shortness') || transcript.includes('breathing')) {
        symptoms.push({ name: 'Shortness of Breath', severity: 'severe' as const, isChiefComplaint: true });
    }
    if (transcript.includes('dizziness') || transcript.includes('dizzy')) {
        symptoms.push({ name: 'Dizziness', severity: 'moderate' as const });
    }
    if (symptoms.length === 0) {
        symptoms.push({ name: 'General Complaint', severity: 'mild' as const });
    }

    return {
        id: uuidv4(),
        patientId: `PT-${Date.now().toString(36).toUpperCase()}`,
        timestamp: new Date(),
        voiceTranscript: request.voiceTranscript,
        symptoms,
        vitals: request.vitals,
        urgencyScore,
        urgencyLevel,
        explanations: [
            {
                factor: 'Heart Rate',
                contribution: request.vitals.heartRate > 100 ? 15 : request.vitals.heartRate < 60 ? 10 : 0,
                description: `Current: ${request.vitals.heartRate} bpm ${request.vitals.heartRate > 100 ? '(elevated)' : request.vitals.heartRate < 60 ? '(low)' : '(normal)'}`,
            },
            {
                factor: 'Oxygen Saturation',
                contribution: request.vitals.oxygenSaturation < 95 ? 20 : 0,
                description: `Current: ${request.vitals.oxygenSaturation}% ${request.vitals.oxygenSaturation < 95 ? '(concerning)' : '(normal)'}`,
            },
            {
                factor: 'Chief Complaint',
                contribution: transcript.includes('chest pain') ? 25 : transcript.includes('breath') ? 20 : 5,
                description: symptoms[0]?.name || 'General complaint',
            },
            {
                factor: 'Pain Level',
                contribution: (request.vitals.painLevel || 0) > 6 ? 12 : 0,
                description: `Reported: ${request.vitals.painLevel || 0}/10`,
            },
            {
                factor: 'Blood Pressure',
                contribution: request.vitals.bloodPressureSystolic > 140 ? 10 : request.vitals.bloodPressureSystolic < 90 ? 15 : 0,
                description: `Current: ${request.vitals.bloodPressureSystolic}/${request.vitals.bloodPressureDiastolic} mmHg`,
            },
        ].filter(e => e.contribution !== 0).sort((a, b) => b.contribution - a.contribution),
        confidence: 75 + Math.floor(Math.random() * 20),
        queuePosition,
        estimatedWaitMinutes: estimatedWait,
        status: 'waiting',
    };
}

export default function TriagePage() {
    const navigate = useNavigate();
    const [step, setStep] = useState<'input' | 'result'>('input');
    const [voiceTranscript, setVoiceTranscript] = useState<string>('');
    const [vitals, setVitals] = useState<VitalSigns>({
        heartRate: 80,
        bloodPressureSystolic: 120,
        bloodPressureDiastolic: 80,
        oxygenSaturation: 98,
        temperature: 98.6,
        painLevel: 3,
    });
    const [images, setImages] = useState<File[]>([]);
    const [assessment, setAssessment] = useState<PatientAssessment | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);

    const handleVoiceComplete = useCallback((_blob: Blob, transcript?: string) => {
        if (transcript) {
            setVoiceTranscript(transcript);
        }
    }, []);

    const handleTranscript = useCallback((text: string) => {
        setVoiceTranscript(text);
    }, []);

    const handleSubmit = async () => {
        setIsProcessing(true);

        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        const request: TriageRequest = {
            voiceTranscript,
            vitals,
            images,
        };

        const result = mockTriageAssessment(request);
        setAssessment(result);
        setStep('result');
        setIsProcessing(false);
    };

    const handleReset = () => {
        setStep('input');
        setVoiceTranscript('');
        setVitals({
            heartRate: 80,
            bloodPressureSystolic: 120,
            bloodPressureDiastolic: 80,
            oxygenSaturation: 98,
            temperature: 98.6,
            painLevel: 3,
        });
        setImages([]);
        setAssessment(null);
    };

    return (
        <div className="triage-page container" style={{ padding: 'var(--space-8) var(--space-4)' }}>
            {step === 'input' ? (
                <>
                    {/* Header */}
                    <div style={{ marginBottom: 'var(--space-8)', textAlign: 'center' }}>
                        <h1 style={{
                            fontSize: 'var(--font-size-3xl)',
                            fontWeight: 700,
                            color: 'var(--text-primary)',
                            marginBottom: 'var(--space-2)',
                        }}>
                            🏥 New Patient Triage
                        </h1>
                        <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}>
                            Capture patient symptoms via voice, enter vital signs, and optionally upload images
                            for AI-powered urgency assessment.
                        </p>
                    </div>

                    {/* Input Components */}
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
                            gap: 'var(--space-6)',
                            marginBottom: 'var(--space-8)',
                        }}
                    >
                        {/* Voice Input Section */}
                        <VoiceRecorder
                            onRecordingComplete={handleVoiceComplete}
                            onTranscript={handleTranscript}
                        />

                        {/* Vitals Input Section */}
                        <VitalsInput
                            onVitalsChange={setVitals}
                            initialVitals={vitals}
                        />
                    </div>

                    {/* Image Upload */}
                    <div style={{ marginBottom: 'var(--space-8)' }}>
                        <ImageUpload onImagesChange={setImages} />
                    </div>

                    {/* Manual Transcript Input (fallback) */}
                    {!voiceTranscript && (
                        <div className="glass-card" style={{ padding: 'var(--space-6)', marginBottom: 'var(--space-6)' }}>
                            <label className="input-label" style={{ display: 'block', marginBottom: 'var(--space-2)' }}>
                                Or type symptoms manually:
                            </label>
                            <textarea
                                className="input"
                                placeholder="e.g., 45-year-old male with chest pain radiating to left arm, shortness of breath..."
                                value={voiceTranscript}
                                onChange={(e) => setVoiceTranscript(e.target.value)}
                                rows={3}
                                style={{ resize: 'vertical' }}
                            />
                        </div>
                    )}

                    {/* Submit Button */}
                    <div className="flex justify-center gap-4">
                        <button
                            className="btn btn-primary btn-lg"
                            onClick={handleSubmit}
                            disabled={isProcessing || (!voiceTranscript && vitals.painLevel === undefined)}
                            style={{ minWidth: '200px' }}
                        >
                            {isProcessing ? (
                                <>
                                    <span className="animate-pulse">Processing...</span>
                                </>
                            ) : (
                                <>
                                    <SendIcon />
                                    Assess Urgency
                                </>
                            )}
                        </button>
                    </div>
                </>
            ) : (
                <>
                    {/* Result View */}
                    <div style={{ marginBottom: 'var(--space-6)', textAlign: 'center' }}>
                        <h1 style={{
                            fontSize: 'var(--font-size-3xl)',
                            fontWeight: 700,
                            color: 'var(--text-primary)',
                            marginBottom: 'var(--space-2)',
                        }}>
                            Assessment Complete
                        </h1>
                        <button className="btn btn-secondary" onClick={handleReset}>
                            <RestartAltIcon />
                            New Assessment
                        </button>
                    </div>

                    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                        {assessment && (
                            <UrgencyResult
                                assessment={assessment}
                                onViewQueue={() => navigate('/queue')}
                                onValidateLater={() => navigate('/validate')}
                            />
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
