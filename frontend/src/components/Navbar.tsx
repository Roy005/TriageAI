import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import QueueIcon from '@mui/icons-material/Queue';
import DashboardIcon from '@mui/icons-material/Dashboard';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import '../index.css';

export default function Navbar() {
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const navItems = [
        { path: '/', label: 'New Triage', icon: <AddCircleIcon /> },
        { path: '/queue', label: 'Queue', icon: <QueueIcon /> },
        { path: '/dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
        { path: '/validate', label: 'Validate', icon: <VerifiedUserIcon /> },
    ];

    const isActive = (path: string) => location.pathname === path;

    return (
        <nav
            className="navbar glass-card"
            style={{
                position: 'sticky',
                top: 0,
                zIndex: 100,
                borderRadius: 0,
                borderBottom: '1px solid var(--glass-border)',
                padding: 'var(--space-3) var(--space-6)',
            }}
        >
            <div
                className="container"
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}
            >
                {/* Logo */}
                <Link
                    to="/"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-3)',
                        textDecoration: 'none',
                    }}
                >
                    <div
                        style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: 'var(--radius-lg)',
                            background: 'var(--gradient-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: 'var(--shadow-glow)',
                        }}
                    >
                        <LocalHospitalIcon style={{ color: 'white', fontSize: '24px' }} />
                    </div>
                    <div>
                        <h1 style={{
                            fontSize: 'var(--font-size-xl)',
                            fontWeight: 700,
                            color: 'var(--text-primary)',
                            lineHeight: 1.2,
                        }}>
                            TriageAI
                        </h1>
                        <span style={{
                            fontSize: 'var(--font-size-xs)',
                            color: 'var(--text-muted)',
                        }}>
                            Emergency Decision Support
                        </span>
                    </div>
                </Link>

                {/* Desktop Navigation */}
                <div
                    className="nav-links"
                    style={{
                        display: 'flex',
                        gap: 'var(--space-2)',
                    }}
                >
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 'var(--space-2)',
                                padding: 'var(--space-2) var(--space-4)',
                                borderRadius: 'var(--radius-lg)',
                                textDecoration: 'none',
                                fontSize: 'var(--font-size-sm)',
                                fontWeight: 500,
                                transition: 'all var(--transition-base)',
                                background: isActive(item.path)
                                    ? 'rgba(99, 102, 241, 0.15)'
                                    : 'transparent',
                                color: isActive(item.path)
                                    ? 'var(--accent-primary-light)'
                                    : 'var(--text-secondary)',
                                border: isActive(item.path)
                                    ? '1px solid rgba(99, 102, 241, 0.3)'
                                    : '1px solid transparent',
                            }}
                            onMouseEnter={(e) => {
                                if (!isActive(item.path)) {
                                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                                    e.currentTarget.style.color = 'var(--text-primary)';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!isActive(item.path)) {
                                    e.currentTarget.style.background = 'transparent';
                                    e.currentTarget.style.color = 'var(--text-secondary)';
                                }
                            }}
                        >
                            {item.icon}
                            <span className="nav-label">{item.label}</span>
                        </Link>
                    ))}
                </div>

                {/* Mobile Menu Button */}
                <button
                    className="mobile-menu-btn btn btn-secondary btn-icon"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    style={{ display: 'none' }}
                >
                    {isMobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
                </button>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div
                    className="mobile-menu"
                    style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        background: 'var(--bg-secondary)',
                        borderBottom: '1px solid var(--glass-border)',
                        padding: 'var(--space-4)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 'var(--space-2)',
                    }}
                >
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsMobileMenuOpen(false)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 'var(--space-3)',
                                padding: 'var(--space-3) var(--space-4)',
                                borderRadius: 'var(--radius-md)',
                                textDecoration: 'none',
                                background: isActive(item.path)
                                    ? 'rgba(99, 102, 241, 0.15)'
                                    : 'transparent',
                                color: isActive(item.path)
                                    ? 'var(--accent-primary-light)'
                                    : 'var(--text-secondary)',
                            }}
                        >
                            {item.icon}
                            <span>{item.label}</span>
                        </Link>
                    ))}
                </div>
            )}

            <style>{`
        @media (max-width: 768px) {
          .nav-links {
            display: none !important;
          }
          .mobile-menu-btn {
            display: flex !important;
          }
        }
        @media (max-width: 1024px) {
          .nav-label {
            display: none;
          }
        }
      `}</style>
        </nav>
    );
}
