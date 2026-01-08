import { useState, useCallback, type ChangeEvent } from 'react';
import type { VitalSigns } from '../types';
import FavoriteIcon from '@mui/icons-material/Favorite';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import ThermostatIcon from '@mui/icons-material/Thermostat';
import AirIcon from '@mui/icons-material/Air';
import '../index.css';

interface VitalsInputProps {
    onVitalsChange: (vitals: VitalSigns) => void;
    initialVitals?: Partial<VitalSigns>;
}

interface VitalConfig {
    key: keyof VitalSigns;
    label: string;
    unit: string;
    min: number;
    max: number;
    normalMin: number;
    normalMax: number;
    step: number;
    icon: React.ReactNode;
}

const vitalsConfig: VitalConfig[] = [
    {
        key: 'heartRate',
        label: 'Heart Rate',
        unit: 'bpm',
        min: 30,
        max: 220,
        normalMin: 60,
        normalMax: 100,
        step: 1,
        icon: <FavoriteIcon />,
    },
    {
        key: 'bloodPressureSystolic',
        label: 'Systolic BP',
        unit: 'mmHg',
        min: 60,
        max: 250,
        normalMin: 90,
        normalMax: 120,
        step: 1,
        icon: <MonitorHeartIcon />,
    },
    {
        key: 'bloodPressureDiastolic',
        label: 'Diastolic BP',
        unit: 'mmHg',
        min: 40,
        max: 150,
        normalMin: 60,
        normalMax: 80,
        step: 1,
        icon: <MonitorHeartIcon />,
    },
    {
        key: 'oxygenSaturation',
        label: 'SpO₂',
        unit: '%',
        min: 50,
        max: 100,
        normalMin: 95,
        normalMax: 100,
        step: 1,
        icon: <AirIcon />,
    },
    {
        key: 'temperature',
        label: 'Temperature',
        unit: '°F',
        min: 90,
        max: 108,
        normalMin: 97,
        normalMax: 99,
        step: 0.1,
        icon: <ThermostatIcon />,
    },
];

const defaultVitals: VitalSigns = {
    heartRate: 80,
    bloodPressureSystolic: 120,
    bloodPressureDiastolic: 80,
    oxygenSaturation: 98,
    temperature: 98.6,
    painLevel: 5,
};

export default function VitalsInput({ onVitalsChange, initialVitals }: VitalsInputProps) {
    const [vitals, setVitals] = useState<VitalSigns>({
        ...defaultVitals,
        ...initialVitals,
    });

    const handleChange = useCallback((key: keyof VitalSigns, value: number) => {
        const newVitals = { ...vitals, [key]: value };
        setVitals(newVitals);
        onVitalsChange(newVitals);
    }, [vitals, onVitalsChange]);

    const getVitalStatus = (config: VitalConfig, value: number): 'normal' | 'warning' | 'critical' => {
        if (value >= config.normalMin && value <= config.normalMax) return 'normal';
        const lowCritical = config.normalMin - (config.normalMax - config.normalMin) * 0.5;
        const highCritical = config.normalMax + (config.normalMax - config.normalMin) * 0.5;
        if (value < lowCritical || value > highCritical) return 'critical';
        return 'warning';
    };

    const getStatusColor = (status: 'normal' | 'warning' | 'critical') => {
        switch (status) {
            case 'normal': return 'var(--urgency-low)';
            case 'warning': return 'var(--urgency-medium)';
            case 'critical': return 'var(--urgency-critical)';
        }
    };

    return (
        <div className="vitals-input glass-card p-6">
            <h3 style={{ marginBottom: 'var(--space-6)', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <MonitorHeartIcon style={{ color: 'var(--accent-primary)' }} />
                Vital Signs
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)' }}>
                {vitalsConfig.map((config) => {
                    const value = vitals[config.key] as number;
                    const status = getVitalStatus(config, value);
                    const statusColor = getStatusColor(status);

                    return (
                        <div
                            key={config.key}
                            className="vital-card"
                            style={{
                                background: 'var(--bg-tertiary)',
                                borderRadius: 'var(--radius-lg)',
                                padding: 'var(--space-4)',
                                border: `1px solid ${status !== 'normal' ? statusColor : 'var(--glass-border)'}`,
                                transition: 'all var(--transition-base)',
                            }}
                        >
                            <div className="flex items-center justify-between" style={{ marginBottom: 'var(--space-3)' }}>
                                <div className="flex items-center gap-2">
                                    <span style={{ color: statusColor }}>{config.icon}</span>
                                    <label style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                                        {config.label}
                                    </label>
                                </div>
                                <span
                                    style={{
                                        fontSize: 'var(--font-size-xs)',
                                        padding: '2px 8px',
                                        borderRadius: 'var(--radius-full)',
                                        background: `${statusColor}20`,
                                        color: statusColor,
                                        textTransform: 'uppercase',
                                        fontWeight: 600,
                                    }}
                                >
                                    {status}
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    type="number"
                                    value={value}
                                    min={config.min}
                                    max={config.max}
                                    step={config.step}
                                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                                        handleChange(config.key, parseFloat(e.target.value))
                                    }
                                    className="input"
                                    style={{
                                        fontSize: 'var(--font-size-xl)',
                                        fontWeight: 600,
                                        textAlign: 'center',
                                        width: '100px',
                                        padding: 'var(--space-2)',
                                        borderColor: statusColor,
                                    }}
                                />
                                <span style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)' }}>
                                    {config.unit}
                                </span>
                            </div>

                            <div style={{ marginTop: 'var(--space-2)', fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                                Normal: {config.normalMin}-{config.normalMax} {config.unit}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Pain Level Slider */}
            <div style={{ marginTop: 'var(--space-6)' }}>
                <div className="flex items-center justify-between" style={{ marginBottom: 'var(--space-2)' }}>
                    <label style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                        Pain Level (0-10)
                    </label>
                    <span
                        style={{
                            fontSize: 'var(--font-size-xl)',
                            fontWeight: 700,
                            color: vitals.painLevel && vitals.painLevel > 7
                                ? 'var(--urgency-critical)'
                                : vitals.painLevel && vitals.painLevel > 4
                                    ? 'var(--urgency-medium)'
                                    : 'var(--urgency-low)',
                        }}
                    >
                        {vitals.painLevel || 0}
                    </span>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                    {Array.from({ length: 11 }).map((_, i) => (
                        <button
                            key={i}
                            onClick={() => handleChange('painLevel', i)}
                            style={{
                                flex: 1,
                                height: '40px',
                                border: 'none',
                                borderRadius: 'var(--radius-md)',
                                cursor: 'pointer',
                                transition: 'all var(--transition-fast)',
                                background: vitals.painLevel === i
                                    ? i > 7
                                        ? 'var(--urgency-critical)'
                                        : i > 4
                                            ? 'var(--urgency-medium)'
                                            : 'var(--urgency-low)'
                                    : 'var(--bg-tertiary)',
                                color: vitals.painLevel === i ? 'white' : 'var(--text-muted)',
                                fontWeight: vitals.painLevel === i ? 700 : 400,
                                transform: vitals.painLevel === i ? 'scale(1.1)' : 'scale(1)',
                            }}
                        >
                            {i}
                        </button>
                    ))}
                </div>
                <div className="flex justify-between" style={{ marginTop: 'var(--space-1)', fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                    <span>No pain</span>
                    <span>Worst pain</span>
                </div>
            </div>
        </div>
    );
}
