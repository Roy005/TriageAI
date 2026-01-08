import { useState } from 'react';
import type { PatientAssessment, QueueState } from '../types';
import { urgencyColors } from '../types';
import PersonIcon from '@mui/icons-material/Person';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import RefreshIcon from '@mui/icons-material/Refresh';
import FilterListIcon from '@mui/icons-material/FilterList';
import '../index.css';

interface QueueViewProps {
    queueState: QueueState;
    onRefresh?: () => void;
    onPatientSelect?: (patient: PatientAssessment) => void;
}

type FilterType = 'all' | 'critical' | 'high' | 'medium' | 'low';

export default function QueueView({ queueState, onRefresh, onPatientSelect }: QueueViewProps) {
    const [filter, setFilter] = useState<FilterType>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [isRefreshing, setIsRefreshing] = useState(false);

    const filteredPatients = queueState.patients.filter(patient => {
        if (filter !== 'all' && patient.urgencyLevel !== filter) return false;
        if (searchTerm && !patient.id.toLowerCase().includes(searchTerm.toLowerCase())) return false;
        return true;
    });

    const handleRefresh = async () => {
        setIsRefreshing(true);
        await onRefresh?.();
        setTimeout(() => setIsRefreshing(false), 500);
    };

    const getStatusColor = (status: PatientAssessment['status']) => {
        switch (status) {
            case 'waiting': return 'var(--text-muted)';
            case 'in-triage': return 'var(--accent-primary)';
            case 'with-doctor': return 'var(--accent-success)';
            case 'discharged': return 'var(--urgency-low)';
            case 'admitted': return 'var(--urgency-high)';
            default: return 'var(--text-muted)';
        }
    };

    const getStatusLabel = (status: PatientAssessment['status']) => {
        switch (status) {
            case 'waiting': return 'Waiting';
            case 'in-triage': return 'In Triage';
            case 'with-doctor': return 'With Doctor';
            case 'discharged': return 'Discharged';
            case 'admitted': return 'Admitted';
            default: return status;
        }
    };

    return (
        <div className="queue-view">
            {/* Header */}
            <div
                className="glass-card"
                style={{
                    padding: 'var(--space-6)',
                    marginBottom: 'var(--space-4)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 'var(--space-4)',
                }}
            >
                <div>
                    <h2 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>
                        Patient Queue
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)' }}>
                        {queueState.totalWaiting} patients waiting • Avg wait: {queueState.averageWaitTime} min
                    </p>
                </div>
                <button
                    className="btn btn-secondary"
                    onClick={handleRefresh}
                    style={{
                        animation: isRefreshing ? 'spin 1s linear infinite' : 'none',
                    }}
                >
                    <RefreshIcon />
                    Refresh
                </button>
            </div>

            {/* Filters */}
            <div
                className="glass-card"
                style={{
                    padding: 'var(--space-4)',
                    marginBottom: 'var(--space-4)',
                    display: 'flex',
                    gap: 'var(--space-3)',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                }}
            >
                <FilterListIcon style={{ color: 'var(--text-muted)' }} />
                {(['all', 'critical', 'high', 'medium', 'low'] as FilterType[]).map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        style={{
                            padding: 'var(--space-2) var(--space-4)',
                            borderRadius: 'var(--radius-full)',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: 'var(--font-size-sm)',
                            fontWeight: 500,
                            textTransform: 'capitalize',
                            transition: 'all var(--transition-fast)',
                            background: filter === f
                                ? f === 'all'
                                    ? 'var(--accent-primary)'
                                    : urgencyColors[f as keyof typeof urgencyColors]
                                : 'var(--bg-tertiary)',
                            color: filter === f ? 'white' : 'var(--text-secondary)',
                        }}
                    >
                        {f === 'all' ? 'All' : f}
                        {f !== 'all' && (
                            <span style={{ marginLeft: 'var(--space-2)', opacity: 0.8 }}>
                                ({queueState.patients.filter(p => p.urgencyLevel === f).length})
                            </span>
                        )}
                    </button>
                ))}

                <input
                    type="text"
                    placeholder="Search by ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input"
                    style={{
                        marginLeft: 'auto',
                        maxWidth: '200px',
                        padding: 'var(--space-2) var(--space-3)',
                    }}
                />
            </div>

            {/* Patient Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {filteredPatients.map((patient, index) => (
                    <div
                        key={patient.id}
                        className="patient-card glass-card animate-slideInRight"
                        onClick={() => onPatientSelect?.(patient)}
                        style={{
                            padding: 'var(--space-4) var(--space-6)',
                            cursor: 'pointer',
                            borderLeft: `4px solid ${urgencyColors[patient.urgencyLevel]}`,
                            transition: 'all var(--transition-base)',
                            animationDelay: `${index * 50}ms`,
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateX(4px)';
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateX(0)';
                            e.currentTarget.style.background = '';
                        }}
                    >
                        <div className="flex items-center justify-between">
                            {/* Left: Patient Info */}
                            <div className="flex items-center gap-4">
                                {/* Queue Position */}
                                <div
                                    style={{
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: 'var(--radius-full)',
                                        background: `${urgencyColors[patient.urgencyLevel]}20`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: 'var(--font-size-xl)',
                                        fontWeight: 700,
                                        color: urgencyColors[patient.urgencyLevel],
                                    }}
                                >
                                    #{patient.queuePosition}
                                </div>

                                <div>
                                    <div className="flex items-center gap-2" style={{ marginBottom: 'var(--space-1)' }}>
                                        <PersonIcon style={{ fontSize: '18px', color: 'var(--text-muted)' }} />
                                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                                            Patient {patient.id.slice(0, 8)}
                                        </span>
                                        <span
                                            className={`urgency-badge ${patient.urgencyLevel}`}
                                            style={{
                                                padding: 'var(--space-1) var(--space-2)',
                                                fontSize: 'var(--font-size-xs)',
                                            }}
                                        >
                                            {patient.urgencyScore}%
                                        </span>
                                    </div>
                                    <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)' }}>
                                        {patient.symptoms.slice(0, 2).map(s => s.name).join(', ')}
                                        {patient.symptoms.length > 2 && ` +${patient.symptoms.length - 2} more`}
                                    </div>
                                </div>
                            </div>

                            {/* Right: Wait Time & Status */}
                            <div className="flex items-center gap-6">
                                <div className="text-center">
                                    <div className="flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                        <AccessTimeIcon style={{ fontSize: '18px' }} />
                                        <span style={{ fontWeight: 600, fontSize: 'var(--font-size-lg)' }}>
                                            {patient.estimatedWaitMinutes} min
                                        </span>
                                    </div>
                                    <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                                        Est. wait
                                    </span>
                                </div>

                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 'var(--space-2)',
                                        padding: 'var(--space-2) var(--space-3)',
                                        background: `${getStatusColor(patient.status)}20`,
                                        borderRadius: 'var(--radius-full)',
                                    }}
                                >
                                    <span
                                        style={{
                                            width: '8px',
                                            height: '8px',
                                            borderRadius: '50%',
                                            background: getStatusColor(patient.status),
                                        }}
                                    />
                                    <span style={{
                                        fontSize: 'var(--font-size-sm)',
                                        color: getStatusColor(patient.status),
                                        fontWeight: 500,
                                    }}>
                                        {getStatusLabel(patient.status)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {filteredPatients.length === 0 && (
                    <div
                        className="glass-card text-center"
                        style={{ padding: 'var(--space-12)' }}
                    >
                        <LocalHospitalIcon style={{ fontSize: '48px', color: 'var(--text-muted)', marginBottom: 'var(--space-4)' }} />
                        <p style={{ color: 'var(--text-secondary)' }}>No patients in queue</p>
                    </div>
                )}
            </div>

            <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    );
}
