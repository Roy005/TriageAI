import { useState } from 'react';
import Dashboard from '../components/Dashboard';
import type { DashboardMetrics, UrgencyLevel } from '../types';
import '../index.css';

// Generate mock dashboard metrics
function generateMockMetrics(): DashboardMetrics {
    return {
        totalPatientsToday: 47 + Math.floor(Math.random() * 20),
        averageWaitTime: 18 + Math.floor(Math.random() * 10),
        currentQueueLength: 8 + Math.floor(Math.random() * 6),
        urgencyDistribution: {
            critical: 3 + Math.floor(Math.random() * 3),
            high: 8 + Math.floor(Math.random() * 5),
            medium: 18 + Math.floor(Math.random() * 8),
            low: 15 + Math.floor(Math.random() * 10),
        },
        accuracyRate: 85 + Math.floor(Math.random() * 10),
        hourlyVolume: Array.from({ length: 24 }, (_, hour) => ({
            hour,
            count: hour >= 8 && hour <= 20
                ? 2 + Math.floor(Math.random() * 8)
                : Math.floor(Math.random() * 3),
        })),
        waitTimeByUrgency: [
            { level: 'critical' as UrgencyLevel, avgWait: 3 + Math.floor(Math.random() * 5) },
            { level: 'high' as UrgencyLevel, avgWait: 10 + Math.floor(Math.random() * 8) },
            { level: 'medium' as UrgencyLevel, avgWait: 25 + Math.floor(Math.random() * 15) },
            { level: 'low' as UrgencyLevel, avgWait: 45 + Math.floor(Math.random() * 20) },
        ],
    };
}

export default function DashboardPage() {
    const [metrics] = useState<DashboardMetrics>(() => generateMockMetrics());

    return (
        <div className="dashboard-page container" style={{ padding: 'var(--space-8) var(--space-4)' }}>
            <Dashboard metrics={metrics} />
        </div>
    );
}
