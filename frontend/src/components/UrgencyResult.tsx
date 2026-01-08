import type { PatientAssessment } from '../types';
import { urgencyColors, urgencyLabels } from '../types';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import QueueIcon from '@mui/icons-material/Queue';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import '../index.css';

interface UrgencyResultProps {
    assessment: PatientAssessment;
    onValidateLater?: () => void;
    onViewQueue?: () => void;
}

export default function UrgencyResult({ assessment, onValidateLater, onViewQueue }: UrgencyResultProps) {
    const urgencyColor = urgencyColors[assessment.urgencyLevel];
    const urgencyLabel = urgencyLabels[assessment.urgencyLevel];

    return (
        <div className="urgency-result animate-scaleIn">
            {/* Main Score Card */}
            <div
                className="glass-card-elevated"
                style={{
                    padding: 'var(--space-8)',
                    textAlign: 'center',
                    borderTop: `4px solid ${urgencyColor}`,
                }}
            >
                {/* Urgency Badge */}
                <div className={`urgency-badge ${assessment.urgencyLevel}`} style={{ marginBottom: 'var(--space-6)' }}>
                    {assessment.urgencyLevel === 'critical' && '🚨'}
                    {assessment.urgencyLevel === 'high' && '⚠️'}
                    {assessment.urgencyLevel === 'medium' && '⏳'}
                    {assessment.urgencyLevel === 'low' && '✓'}
                    {urgencyLabel}
                </div>

                {/* Score Circle */}
                <div
                    className="score-circle"
                    style={{
                        margin: '0 auto var(--space-6)',
                        width: '160px',
                        height: '160px',
                        ['--score' as string]: assessment.urgencyScore,
                        ['--score-color' as string]: urgencyColor,
                    }}
                >
                    <div className="score-value" style={{ fontSize: 'var(--font-size-5xl)' }}>
                        {assessment.urgencyScore}
                    </div>
                </div>

                {/* Confidence */}
                <div style={{ marginBottom: 'var(--space-6)' }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)' }}>
                        Confidence:
                    </span>
                    <span style={{
                        color: assessment.confidence > 80 ? 'var(--accent-success)' : 'var(--text-secondary)',
                        fontWeight: 600,
                        marginLeft: 'var(--space-2)',
                    }}>
                        {assessment.confidence}%
                    </span>
                </div>

                {/* Queue Info */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 'var(--space-4)',
                        padding: 'var(--space-4)',
                        background: 'var(--bg-tertiary)',
                        borderRadius: 'var(--radius-lg)',
                    }}
                >
                    <div className="flex flex-col items-center gap-2">
                        <AccessTimeIcon style={{ color: 'var(--accent-primary)' }} />
                        <span style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, color: 'var(--text-primary)' }}>
                            {assessment.estimatedWaitMinutes} min
                        </span>
                        <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)' }}>
                            Estimated Wait
                        </span>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                        <QueueIcon style={{ color: 'var(--accent-secondary)' }} />
                        <span style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, color: 'var(--text-primary)' }}>
                            #{assessment.queuePosition}
                        </span>
                        <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)' }}>
                            Queue Position
                        </span>
                    </div>
                </div>
            </div>

            {/* Key Factors */}
            <div
                className="glass-card"
                style={{
                    marginTop: 'var(--space-4)',
                    padding: 'var(--space-6)',
                }}
            >
                <h4 style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-2)',
                    marginBottom: 'var(--space-4)',
                    color: 'var(--text-primary)',
                }}>
                    <TrendingUpIcon style={{ color: 'var(--accent-primary)' }} />
                    Key Contributing Factors
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                    {assessment.explanations.slice(0, 5).map((explanation, index) => (
                        <div
                            key={index}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 'var(--space-3)',
                                padding: 'var(--space-3)',
                                background: 'var(--bg-tertiary)',
                                borderRadius: 'var(--radius-md)',
                            }}
                        >
                            <div
                                style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: 'var(--radius-md)',
                                    background: explanation.contribution > 0
                                        ? `${urgencyColors.high}20`
                                        : `${urgencyColors.low}20`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: explanation.contribution > 0
                                        ? urgencyColors.high
                                        : urgencyColors.low,
                                    fontWeight: 700,
                                    fontSize: 'var(--font-size-sm)',
                                }}
                            >
                                {explanation.contribution > 0 ? '+' : ''}{explanation.contribution.toFixed(0)}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                                    {explanation.factor}
                                </div>
                                <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)' }}>
                                    {explanation.description}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Symptoms Detected */}
            {assessment.symptoms.length > 0 && (
                <div
                    className="glass-card"
                    style={{
                        marginTop: 'var(--space-4)',
                        padding: 'var(--space-6)',
                    }}
                >
                    <h4 style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-2)',
                        marginBottom: 'var(--space-4)',
                        color: 'var(--text-primary)',
                    }}>
                        <InfoOutlinedIcon style={{ color: 'var(--accent-primary)' }} />
                        Detected Symptoms
                    </h4>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                        {assessment.symptoms.map((symptom, index) => (
                            <span
                                key={index}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 'var(--space-1)',
                                    padding: 'var(--space-2) var(--space-3)',
                                    background: symptom.severity === 'severe'
                                        ? 'var(--urgency-critical-bg)'
                                        : symptom.severity === 'moderate'
                                            ? 'var(--urgency-medium-bg)'
                                            : 'var(--urgency-low-bg)',
                                    color: symptom.severity === 'severe'
                                        ? 'var(--urgency-critical)'
                                        : symptom.severity === 'moderate'
                                            ? 'var(--urgency-medium)'
                                            : 'var(--urgency-low)',
                                    borderRadius: 'var(--radius-full)',
                                    fontSize: 'var(--font-size-sm)',
                                    fontWeight: 500,
                                }}
                            >
                                {symptom.isChiefComplaint && '★'}
                                {symptom.name}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Action Buttons */}
            <div
                style={{
                    display: 'flex',
                    gap: 'var(--space-4)',
                    marginTop: 'var(--space-6)',
                }}
            >
                <button className="btn btn-primary btn-lg" onClick={onViewQueue} style={{ flex: 1 }}>
                    <QueueIcon />
                    View Full Queue
                </button>
                <button className="btn btn-secondary btn-lg" onClick={onValidateLater} style={{ flex: 1 }}>
                    <CheckCircleIcon />
                    Validate Later
                </button>
            </div>
        </div>
    );
}
