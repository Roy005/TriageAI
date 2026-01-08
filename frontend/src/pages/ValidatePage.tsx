import { useState } from 'react';
import type { UrgencyLevel } from '../types';
import { urgencyColors } from '../types';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import HistoryIcon from '@mui/icons-material/History';
import SendIcon from '@mui/icons-material/Send';
import '../index.css';

interface ValidationRecord {
    id: string;
    patientId: string;
    aiUrgency: number;
    aiLevel: UrgencyLevel;
    wasCorrect: boolean;
    actualLevel?: UrgencyLevel;
    diagnosis: string;
    timestamp: Date;
}

// Mock validation history
const mockHistory: ValidationRecord[] = [
    {
        id: '1',
        patientId: 'PT-ABC123',
        aiUrgency: 87,
        aiLevel: 'high',
        wasCorrect: true,
        diagnosis: 'Acute Coronary Syndrome',
        timestamp: new Date(Date.now() - 3600000),
    },
    {
        id: '2',
        patientId: 'PT-DEF456',
        aiUrgency: 45,
        aiLevel: 'low',
        wasCorrect: false,
        actualLevel: 'medium',
        diagnosis: 'Appendicitis',
        timestamp: new Date(Date.now() - 7200000),
    },
    {
        id: '3',
        patientId: 'PT-GHI789',
        aiUrgency: 72,
        aiLevel: 'high',
        wasCorrect: true,
        diagnosis: 'Pneumonia',
        timestamp: new Date(Date.now() - 10800000),
    },
];

export default function ValidatePage() {
    const [history, setHistory] = useState<ValidationRecord[]>(mockHistory);
    const [pendingValidation, setPendingValidation] = useState({
        patientId: 'PT-XYZ999',
        aiUrgency: 78,
        aiLevel: 'high' as UrgencyLevel,
        symptoms: ['Chest Pain', 'Shortness of Breath', 'Sweating'],
    });
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [actualLevel, setActualLevel] = useState<UrgencyLevel | null>(null);
    const [diagnosis, setDiagnosis] = useState('');
    const [notes, setNotes] = useState('');

    const handleSubmit = () => {
        if (isCorrect === null || !diagnosis) return;

        const newRecord: ValidationRecord = {
            id: Date.now().toString(),
            patientId: pendingValidation.patientId,
            aiUrgency: pendingValidation.aiUrgency,
            aiLevel: pendingValidation.aiLevel,
            wasCorrect: isCorrect,
            actualLevel: isCorrect ? undefined : actualLevel || undefined,
            diagnosis,
            timestamp: new Date(),
        };

        setHistory([newRecord, ...history]);

        // Reset form
        setIsCorrect(null);
        setActualLevel(null);
        setDiagnosis('');
        setNotes('');

        // Generate new pending validation
        setPendingValidation({
            patientId: `PT-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
            aiUrgency: 40 + Math.floor(Math.random() * 50),
            aiLevel: (['low', 'medium', 'high', 'critical'] as UrgencyLevel[])[Math.floor(Math.random() * 4)],
            symptoms: ['Fever', 'Cough', 'Fatigue'].slice(0, 1 + Math.floor(Math.random() * 2)),
        });
    };

    const accuracyRate = history.length > 0
        ? Math.round((history.filter(h => h.wasCorrect).length / history.length) * 100)
        : 0;

    return (
        <div className="validate-page container" style={{ padding: 'var(--space-8) var(--space-4)' }}>
            {/* Header */}
            <div style={{ marginBottom: 'var(--space-8)' }}>
                <h2 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>
                    ✅ Clinical Validation
                </h2>
                <p style={{ color: 'var(--text-muted)' }}>
                    Review AI assessments and provide feedback to improve accuracy
                </p>
            </div>

            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
                    gap: 'var(--space-6)',
                }}
            >
                {/* Validation Form */}
                <div className="glass-card" style={{ padding: 'var(--space-6)' }}>
                    <h3 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-4)' }}>
                        Pending Validation
                    </h3>

                    {/* AI Assessment Summary */}
                    <div
                        style={{
                            background: 'var(--bg-tertiary)',
                            padding: 'var(--space-4)',
                            borderRadius: 'var(--radius-lg)',
                            marginBottom: 'var(--space-4)',
                            borderLeft: `4px solid ${urgencyColors[pendingValidation.aiLevel]}`,
                        }}
                    >
                        <div className="flex justify-between items-center" style={{ marginBottom: 'var(--space-2)' }}>
                            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                                {pendingValidation.patientId}
                            </span>
                            <span
                                className={`urgency-badge ${pendingValidation.aiLevel}`}
                                style={{ padding: 'var(--space-1) var(--space-3)' }}
                            >
                                {pendingValidation.aiUrgency}% - {pendingValidation.aiLevel}
                            </span>
                        </div>
                        <div style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)' }}>
                            Symptoms: {pendingValidation.symptoms.join(', ')}
                        </div>
                    </div>

                    {/* Was AI correct? */}
                    <div style={{ marginBottom: 'var(--space-4)' }}>
                        <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>
                            Was the AI urgency assessment correct?
                        </label>
                        <div className="flex gap-3">
                            <button
                                className={`btn ${isCorrect === true ? 'btn-success' : 'btn-secondary'}`}
                                onClick={() => setIsCorrect(true)}
                                style={{ flex: 1 }}
                            >
                                <CheckCircleIcon />
                                Yes, Correct
                            </button>
                            <button
                                className={`btn ${isCorrect === false ? 'btn-danger' : 'btn-secondary'}`}
                                onClick={() => setIsCorrect(false)}
                                style={{ flex: 1 }}
                            >
                                <CancelIcon />
                                No, Incorrect
                            </button>
                        </div>
                    </div>

                    {/* If incorrect, what was the actual level? */}
                    {isCorrect === false && (
                        <div style={{ marginBottom: 'var(--space-4)' }}>
                            <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>
                                What was the correct urgency level?
                            </label>
                            <div className="flex gap-2 flex-wrap">
                                {(['critical', 'high', 'medium', 'low'] as UrgencyLevel[]).map((level) => (
                                    <button
                                        key={level}
                                        onClick={() => setActualLevel(level)}
                                        style={{
                                            padding: 'var(--space-2) var(--space-4)',
                                            borderRadius: 'var(--radius-full)',
                                            border: `2px solid ${actualLevel === level ? urgencyColors[level] : 'var(--glass-border)'}`,
                                            background: actualLevel === level ? `${urgencyColors[level]}20` : 'var(--bg-tertiary)',
                                            color: actualLevel === level ? urgencyColors[level] : 'var(--text-secondary)',
                                            cursor: 'pointer',
                                            fontWeight: 500,
                                            textTransform: 'capitalize',
                                            transition: 'all var(--transition-fast)',
                                        }}
                                    >
                                        {level}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Diagnosis */}
                    <div style={{ marginBottom: 'var(--space-4)' }}>
                        <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>
                            Final Diagnosis
                        </label>
                        <input
                            type="text"
                            className="input"
                            placeholder="e.g., Acute Myocardial Infarction"
                            value={diagnosis}
                            onChange={(e) => setDiagnosis(e.target.value)}
                        />
                    </div>

                    {/* Notes */}
                    <div style={{ marginBottom: 'var(--space-6)' }}>
                        <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>
                            Additional Notes (Optional)
                        </label>
                        <textarea
                            className="input"
                            placeholder="Any additional observations..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={3}
                        />
                    </div>

                    {/* Submit */}
                    <button
                        className="btn btn-primary w-full"
                        onClick={handleSubmit}
                        disabled={isCorrect === null || !diagnosis}
                    >
                        <SendIcon />
                        Submit Validation
                    </button>
                </div>

                {/* Validation History */}
                <div className="glass-card" style={{ padding: 'var(--space-6)' }}>
                    <div className="flex justify-between items-center" style={{ marginBottom: 'var(--space-4)' }}>
                        <h3 style={{ color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                            <HistoryIcon />
                            Recent Validations
                        </h3>
                        <div
                            style={{
                                padding: 'var(--space-2) var(--space-4)',
                                background: accuracyRate >= 80 ? 'var(--urgency-low-bg)' : 'var(--urgency-medium-bg)',
                                borderRadius: 'var(--radius-full)',
                                color: accuracyRate >= 80 ? 'var(--urgency-low)' : 'var(--urgency-medium)',
                                fontWeight: 600,
                            }}
                        >
                            {accuracyRate}% Accuracy
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                        {history.map((record) => (
                            <div
                                key={record.id}
                                style={{
                                    padding: 'var(--space-3) var(--space-4)',
                                    background: 'var(--bg-tertiary)',
                                    borderRadius: 'var(--radius-md)',
                                    borderLeft: `3px solid ${record.wasCorrect ? 'var(--urgency-low)' : 'var(--urgency-critical)'}`,
                                }}
                            >
                                <div className="flex justify-between items-center" style={{ marginBottom: 'var(--space-1)' }}>
                                    <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                                        {record.patientId}
                                    </span>
                                    <span
                                        style={{
                                            fontSize: 'var(--font-size-xs)',
                                            color: record.wasCorrect ? 'var(--urgency-low)' : 'var(--urgency-critical)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 'var(--space-1)',
                                        }}
                                    >
                                        {record.wasCorrect ? <CheckCircleIcon fontSize="small" /> : <CancelIcon fontSize="small" />}
                                        {record.wasCorrect ? 'Correct' : 'Incorrect'}
                                    </span>
                                </div>
                                <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                                    AI: {record.aiLevel} ({record.aiUrgency}%)
                                    {!record.wasCorrect && record.actualLevel && (
                                        <span style={{ color: 'var(--urgency-critical)' }}>
                                            {' '}→ Actual: {record.actualLevel}
                                        </span>
                                    )}
                                </div>
                                <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)' }}>
                                    Dx: {record.diagnosis}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
