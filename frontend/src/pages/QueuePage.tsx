import { useState, useEffect } from 'react';
import QueueView from '../components/QueueView';
import type { QueueState, PatientAssessment } from '../types';
import { v4 as uuidv4 } from 'uuid';
import '../index.css';

// Generate mock queue data
function generateMockQueue(): QueueState {
    const symptoms = [
        ['Chest Pain', 'Shortness of Breath'],
        ['Severe Headache', 'Nausea'],
        ['Abdominal Pain', 'Fever'],
        ['Dizziness', 'Fatigue'],
        ['Minor Cut', 'Bruising'],
        ['Back Pain', 'Limited Mobility'],
        ['Cough', 'Congestion'],
        ['Ankle Sprain', 'Swelling'],
    ];

    const patients: PatientAssessment[] = Array.from({ length: 12 }, () => {
        const urgencyScore = Math.floor(Math.random() * 100);
        const urgencyLevel = urgencyScore >= 90 ? 'critical'
            : urgencyScore >= 70 ? 'high'
                : urgencyScore >= 50 ? 'medium'
                    : 'low';

        const symptomSet = symptoms[Math.floor(Math.random() * symptoms.length)];

        return {
            id: uuidv4(),
            patientId: `PT-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
            timestamp: new Date(Date.now() - Math.random() * 3600000),
            symptoms: symptomSet.map((name, idx) => ({
                name,
                severity: idx === 0 ? 'severe' as const : 'moderate' as const,
                isChiefComplaint: idx === 0,
            })),
            vitals: {
                heartRate: 60 + Math.floor(Math.random() * 60),
                bloodPressureSystolic: 100 + Math.floor(Math.random() * 60),
                bloodPressureDiastolic: 60 + Math.floor(Math.random() * 40),
                oxygenSaturation: 90 + Math.floor(Math.random() * 10),
                temperature: 97 + Math.random() * 5,
                painLevel: Math.floor(Math.random() * 10),
            },
            urgencyScore,
            urgencyLevel,
            explanations: [],
            confidence: 75 + Math.floor(Math.random() * 20),
            queuePosition: 0,
            estimatedWaitMinutes: 0,
            status: Math.random() > 0.8 ? 'with-doctor' : Math.random() > 0.6 ? 'in-triage' : 'waiting',
        };
    });

    // Sort by urgency score and assign positions
    patients.sort((a, b) => b.urgencyScore - a.urgencyScore);
    patients.forEach((patient, i) => {
        patient.queuePosition = i + 1;
        patient.estimatedWaitMinutes = (i + 1) * (
            patient.urgencyLevel === 'critical' ? 3
                : patient.urgencyLevel === 'high' ? 5
                    : patient.urgencyLevel === 'medium' ? 8
                        : 12
        );
    });

    const waitingPatients = patients.filter(p => p.status === 'waiting');

    return {
        patients,
        totalWaiting: waitingPatients.length,
        averageWaitTime: Math.round(
            waitingPatients.reduce((sum, p) => sum + p.estimatedWaitMinutes, 0) /
            (waitingPatients.length || 1)
        ),
        lastUpdated: new Date(),
    };
}

export default function QueuePage() {
    const [queueState, setQueueState] = useState<QueueState>(() => generateMockQueue());

    const handleRefresh = () => {
        // Simulate real-time update
        setQueueState(generateMockQueue());
    };

    const handlePatientSelect = (patient: PatientAssessment) => {
        console.log('Selected patient:', patient);
        // Could open a modal with patient details
    };

    // Simulate real-time updates
    useEffect(() => {
        const interval = setInterval(() => {
            setQueueState(prev => ({
                ...prev,
                lastUpdated: new Date(),
                // Randomly update a patient's wait time
                patients: prev.patients.map(p => ({
                    ...p,
                    estimatedWaitMinutes: Math.max(0, p.estimatedWaitMinutes - 1),
                })),
            }));
        }, 60000); // Update every minute

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="queue-page container" style={{ padding: 'var(--space-8) var(--space-4)' }}>
            <QueueView
                queueState={queueState}
                onRefresh={handleRefresh}
                onPatientSelect={handlePatientSelect}
            />
        </div>
    );
}
