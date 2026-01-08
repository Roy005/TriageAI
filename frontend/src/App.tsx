import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import TriagePage from './pages/TriagePage';
import QueuePage from './pages/QueuePage';
import DashboardPage from './pages/DashboardPage';
import ValidatePage from './pages/ValidatePage';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<TriagePage />} />
            <Route path="/queue" element={<QueuePage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/validate" element={<ValidatePage />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer
          style={{
            padding: 'var(--space-6)',
            borderTop: '1px solid var(--glass-border)',
            textAlign: 'center',
            color: 'var(--text-muted)',
            fontSize: 'var(--font-size-sm)',
          }}
        >
          <p>
            🏥 TriageAI — Multimodal Emergency Decision Support System
          </p>
          <p style={{ marginTop: 'var(--space-1)', opacity: 0.7 }}>
            For demonstration purposes only. Not for actual medical use.
          </p>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
