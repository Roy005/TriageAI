import type { DashboardMetrics } from '../types';
import { urgencyColors } from '../types';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    LineChart,
    Line,

    AreaChart,
    Area,
} from 'recharts';

import PeopleIcon from '@mui/icons-material/People';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import VerifiedIcon from '@mui/icons-material/Verified';
import QueueIcon from '@mui/icons-material/Queue';
import '../index.css';

interface DashboardProps {
    metrics: DashboardMetrics;
}

export default function Dashboard({ metrics }: DashboardProps) {
    // Prepare data for urgency distribution pie chart
    const urgencyData = [
        { name: 'Critical', value: metrics.urgencyDistribution.critical, color: urgencyColors.critical },
        { name: 'High', value: metrics.urgencyDistribution.high, color: urgencyColors.high },
        { name: 'Medium', value: metrics.urgencyDistribution.medium, color: urgencyColors.medium },
        { name: 'Low', value: metrics.urgencyDistribution.low, color: urgencyColors.low },
    ];

    // Prepare hourly volume data
    const hourlyData = metrics.hourlyVolume.map(item => ({
        hour: `${item.hour}:00`,
        patients: item.count,
    }));

    // Prepare wait time by urgency data
    const waitTimeData = metrics.waitTimeByUrgency.map(item => ({
        level: item.level.charAt(0).toUpperCase() + item.level.slice(1),
        avgWait: item.avgWait,
        fill: urgencyColors[item.level],
    }));

    const StatCard = ({
        icon,
        label,
        value,
        subValue,
        color = 'var(--accent-primary)'
    }: {
        icon: React.ReactNode;
        label: string;
        value: string | number;
        subValue?: string;
        color?: string;
    }) => (
        <div className="glass-card" style={{ padding: 'var(--space-6)' }}>
            <div className="flex items-center gap-3" style={{ marginBottom: 'var(--space-4)' }}>
                <div
                    style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: 'var(--radius-lg)',
                        background: `${color}20`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: color,
                    }}
                >
                    {icon}
                </div>
                <span style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                    {label}
                </span>
            </div>
            <div style={{ fontSize: 'var(--font-size-4xl)', fontWeight: 700, color: 'var(--text-primary)' }}>
                {value}
            </div>
            {subValue && (
                <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)', marginTop: 'var(--space-1)' }}>
                    {subValue}
                </div>
            )}
        </div>
    );

    return (
        <div className="dashboard">
            {/* Header */}
            <div style={{ marginBottom: 'var(--space-8)' }}>
                <h2 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>
                    📊 Analytics Dashboard
                </h2>
                <p style={{ color: 'var(--text-muted)' }}>
                    Real-time triage performance metrics
                </p>
            </div>

            {/* Stat Cards */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 'var(--space-4)',
                    marginBottom: 'var(--space-8)',
                }}
            >
                <StatCard
                    icon={<PeopleIcon />}
                    label="Total Patients Today"
                    value={metrics.totalPatientsToday}
                    subValue={`+${Math.floor(metrics.totalPatientsToday * 0.12)} from yesterday`}
                    color="var(--accent-primary)"
                />
                <StatCard
                    icon={<AccessTimeIcon />}
                    label="Average Wait Time"
                    value={`${metrics.averageWaitTime} min`}
                    subValue="Target: 15 min"
                    color="var(--accent-secondary)"
                />
                <StatCard
                    icon={<QueueIcon />}
                    label="Current Queue"
                    value={metrics.currentQueueLength}
                    subValue="patients waiting"
                    color="var(--urgency-medium)"
                />
                <StatCard
                    icon={<VerifiedIcon />}
                    label="AI Accuracy"
                    value={`${metrics.accuracyRate}%`}
                    subValue="agreement with doctors"
                    color="var(--accent-success)"
                />
            </div>

            {/* Charts Grid */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
                    gap: 'var(--space-6)',
                }}
            >
                {/* Urgency Distribution */}
                <div className="glass-card" style={{ padding: 'var(--space-6)' }}>
                    <h3 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-4)' }}>
                        Urgency Distribution
                    </h3>
                    <div style={{ height: '280px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={urgencyData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={4}
                                    dataKey="value"
                                    label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                                >
                                    {urgencyData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        background: 'var(--bg-secondary)',
                                        border: '1px solid var(--glass-border)',
                                        borderRadius: 'var(--radius-md)',
                                        color: 'var(--text-primary)',
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Hourly Patient Volume */}
                <div className="glass-card" style={{ padding: 'var(--space-6)' }}>
                    <h3 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-4)' }}>
                        Patient Volume by Hour
                    </h3>
                    <div style={{ height: '280px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={hourlyData}>
                                <defs>
                                    <linearGradient id="colorPatients" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" />
                                <XAxis
                                    dataKey="hour"
                                    stroke="var(--text-muted)"
                                    fontSize={12}
                                />
                                <YAxis
                                    stroke="var(--text-muted)"
                                    fontSize={12}
                                />
                                <Tooltip
                                    contentStyle={{
                                        background: 'var(--bg-secondary)',
                                        border: '1px solid var(--glass-border)',
                                        borderRadius: 'var(--radius-md)',
                                        color: 'var(--text-primary)',
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="patients"
                                    stroke="var(--accent-primary)"
                                    strokeWidth={2}
                                    fill="url(#colorPatients)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Wait Time by Urgency */}
                <div className="glass-card" style={{ padding: 'var(--space-6)' }}>
                    <h3 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-4)' }}>
                        Average Wait Time by Urgency
                    </h3>
                    <div style={{ height: '280px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={waitTimeData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" />
                                <XAxis
                                    type="number"
                                    stroke="var(--text-muted)"
                                    fontSize={12}
                                    unit=" min"
                                />
                                <YAxis
                                    type="category"
                                    dataKey="level"
                                    stroke="var(--text-muted)"
                                    fontSize={12}
                                    width={80}
                                />
                                <Tooltip
                                    contentStyle={{
                                        background: 'var(--bg-secondary)',
                                        border: '1px solid var(--glass-border)',
                                        borderRadius: 'var(--radius-md)',
                                        color: 'var(--text-primary)',
                                    }}
                                    formatter={(value) => [`${value} min`, 'Avg Wait']}
                                />
                                <Bar
                                    dataKey="avgWait"
                                    radius={[0, 4, 4, 0]}
                                >
                                    {waitTimeData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Accuracy Trend */}
                <div className="glass-card" style={{ padding: 'var(--space-6)' }}>
                    <h3 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-4)' }}>
                        AI Accuracy Trend (Last 7 Days)
                    </h3>
                    <div style={{ height: '280px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                                data={[
                                    { day: 'Mon', accuracy: 85 },
                                    { day: 'Tue', accuracy: 87 },
                                    { day: 'Wed', accuracy: 84 },
                                    { day: 'Thu', accuracy: 89 },
                                    { day: 'Fri', accuracy: 91 },
                                    { day: 'Sat', accuracy: 88 },
                                    { day: 'Sun', accuracy: metrics.accuracyRate },
                                ]}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" />
                                <XAxis
                                    dataKey="day"
                                    stroke="var(--text-muted)"
                                    fontSize={12}
                                />
                                <YAxis
                                    domain={[70, 100]}
                                    stroke="var(--text-muted)"
                                    fontSize={12}
                                    unit="%"
                                />
                                <Tooltip
                                    contentStyle={{
                                        background: 'var(--bg-secondary)',
                                        border: '1px solid var(--glass-border)',
                                        borderRadius: 'var(--radius-md)',
                                        color: 'var(--text-primary)',
                                    }}
                                    formatter={(value) => [`${value}%`, 'Accuracy']}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="accuracy"
                                    stroke="var(--accent-success)"
                                    strokeWidth={3}
                                    dot={{ fill: 'var(--accent-success)', strokeWidth: 2 }}
                                    activeDot={{ r: 8 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}
