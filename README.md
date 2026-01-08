# 🏥 TriageAI

**Multimodal Emergency Decision Support System**

A real-time triage system that combines voice recognition, vital signs analysis, and computer vision to provide instant, explainable patient prioritization with continuous clinical validation.

![TriageAI Demo](./docs/demo.png)

---

## 🚀 Features

### 🎤 Multimodal Input
- **Voice Recording**: Capture patient symptoms through speech with real-time transcription
- **Vital Signs Entry**: Quick input for heart rate, blood pressure, SpO₂, temperature, and pain level
- **Image Upload**: Optional wound/injury photos for visual assessment

### 🧠 AI-Powered Assessment
- **Urgency Scoring**: 0-100 scale with automatic level classification (Critical/High/Medium/Low)
- **Explainable AI**: SHAP-style factor contributions showing why a score was assigned
- **Confidence Intervals**: Model confidence displayed with each prediction

### 📊 Real-Time Queue Management
- **Dynamic Reordering**: Queue reshuffles automatically when high-urgency patients arrive
- **Wait Time Estimation**: Patients see their estimated wait time
- **Status Tracking**: Track patients from waiting → triage → doctor → discharge

### ✅ Clinical Validation Loop
- **Doctor Feedback**: Physicians can validate AI predictions
- **Accuracy Tracking**: System tracks and displays AI vs. Doctor agreement rate
- **Continuous Improvement**: Feedback stored for model retraining

---

## 📁 Project Structure

```
triageAI/
├── frontend/                    # React + TypeScript application
│   ├── src/
│   │   ├── components/          # UI components
│   │   │   ├── VoiceRecorder    # Microphone input with waveform
│   │   │   ├── VitalsInput      # Vital signs form
│   │   │   ├── ImageUpload      # Drag-and-drop image upload
│   │   │   ├── UrgencyResult    # Score display with explanations
│   │   │   ├── QueueView        # Patient queue visualization
│   │   │   ├── Dashboard        # Analytics charts
│   │   │   └── Navbar           # Navigation
│   │   ├── pages/               # Page components
│   │   │   ├── TriagePage       # New patient assessment
│   │   │   ├── QueuePage        # Real-time queue
│   │   │   ├── DashboardPage    # Analytics dashboard
│   │   │   └── ValidatePage     # Doctor validation
│   │   └── types/               # TypeScript interfaces
│   └── package.json
│
├── backend/                     # FastAPI Python application
│   ├── app/
│   │   ├── api/                 # API endpoints
│   │   │   ├── triage.py        # Assessment endpoints
│   │   │   ├── queue.py         # Queue management
│   │   │   ├── feedback.py      # Validation feedback
│   │   │   └── analytics.py     # Dashboard data
│   │   ├── services/            # Business logic
│   │   │   └── queue_service.py # Queue management
│   │   ├── models/              # Pydantic schemas
│   │   ├── ml/                  # ML models
│   │   │   └── urgency_model.py # Urgency scoring
│   │   └── core/                # Configuration
│   ├── requirements.txt
│   └── main.py
│
└── README.md
```

---

## 🛠️ Tech Stack

### Frontend
- **React 18** + **TypeScript**
- **Vite** for fast bundling
- **Material-UI (MUI)** components
- **Recharts** for analytics visualization
- **React Router** for navigation

### Backend
- **FastAPI** (Python 3.10+)
- **Pydantic** for data validation
- **Uvicorn** ASGI server

### AI/ML (Extensible)
- Rule-based urgency model (demo)
- Ready for Azure Speech-to-Text integration
- Ready for Azure Computer Vision integration
- Ready for XGBoost/SHAP integration

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.10+
- npm or yarn

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend will be available at: `http://localhost:5173`

### Backend Setup

```bash
cd backend
python -m venv venv

# Windows
.\venv\Scripts\activate

# Linux/Mac
source venv/bin/activate

pip install -r requirements.txt
python main.py
```

Backend API will be available at: `http://localhost:8000`
API Documentation: `http://localhost:8000/docs`

---

## 📡 API Endpoints

### Triage
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/triage/assess` | Submit patient for assessment |
| GET | `/api/triage/assessment/{id}` | Get assessment details |

### Queue
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/queue/current` | Get current queue state |
| POST | `/api/queue/update-status/{id}` | Update patient status |
| DELETE | `/api/queue/{id}` | Remove patient from queue |

### Feedback
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/feedback/submit` | Submit validation feedback |
| GET | `/api/feedback/accuracy` | Get accuracy metrics |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/dashboard` | Get dashboard metrics |
| GET | `/api/analytics/trends` | Get historical trends |

---

## 🎨 UI Features

### Dark Mode Glassmorphism
- Premium dark theme with glass effects
- Urgency-coded colors (🔴 Critical, 🟠 High, 🟡 Medium, 🟢 Low)
- Smooth animations and transitions
- Tablet-optimized for nurse stations

### Urgency Visualization
- Circular score display with color coding
- Factor contribution bars
- Real-time queue position updates
- Wait time estimates

---

## 🔮 Future Enhancements

- [ ] Azure Speech-to-Text integration
- [ ] Azure Computer Vision for image analysis
- [ ] XGBoost model training with real data
- [ ] SHAP explainability integration
- [ ] WebSocket real-time updates
- [ ] Multi-language support (Hindi, regional)
- [ ] Mobile app (React Native)
- [ ] Azure Cosmos DB persistence
- [ ] Authentication with Azure AD B2C

---

## ⚠️ Disclaimer

**This is a demonstration project for educational purposes only.**

This system is NOT intended for actual medical use. All medical decisions should be made by qualified healthcare professionals. The AI urgency scores are simulated and should not be used for real patient triage.

---

## 📄 License

MIT License - See [LICENSE](./LICENSE) for details.

---

## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

---

Built with ❤️ for improving emergency healthcare accessibility
