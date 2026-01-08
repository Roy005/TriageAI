import { useState, useRef, useCallback } from 'react';
import MicIcon from '@mui/icons-material/Mic';
import StopIcon from '@mui/icons-material/Stop';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import DeleteIcon from '@mui/icons-material/Delete';
import '../index.css';

interface VoiceRecorderProps {
    onRecordingComplete: (audioBlob: Blob, transcript?: string) => void;
    onTranscript?: (text: string) => void;
}

export default function VoiceRecorder({ onRecordingComplete, onTranscript }: VoiceRecorderProps) {
    const [isRecording, setIsRecording] = useState(false);
    const [audioURL, setAudioURL] = useState<string | null>(null);
    const [transcript, setTranscript] = useState<string>('');
    const [recordingTime, setRecordingTime] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const startRecording = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const url = URL.createObjectURL(blob);
                setAudioURL(url);

                // Simulate transcription (in real implementation, this would call Azure Speech API)
                const mockTranscript = generateMockTranscript();
                setTranscript(mockTranscript);
                onTranscript?.(mockTranscript);
                onRecordingComplete(blob, mockTranscript);

                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
            setRecordingTime(0);

            timerRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);
        } catch (error) {
            console.error('Error accessing microphone:', error);
            alert('Unable to access microphone. Please check permissions.');
        }
    }, [onRecordingComplete, onTranscript]);

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        }
    }, [isRecording]);

    const playRecording = useCallback(() => {
        if (audioURL && audioRef.current) {
            if (isPlaying) {
                audioRef.current.pause();
                audioRef.current.currentTime = 0;
                setIsPlaying(false);
            } else {
                audioRef.current.play();
                setIsPlaying(true);
            }
        }
    }, [audioURL, isPlaying]);

    const deleteRecording = useCallback(() => {
        if (audioURL) {
            URL.revokeObjectURL(audioURL);
        }
        setAudioURL(null);

        setTranscript('');
        setRecordingTime(0);
    }, [audioURL]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    // Mock transcript generator for demo purposes
    const generateMockTranscript = () => {
        const symptoms = [
            "Patient complains of severe chest pain radiating to left arm",
            "45-year-old male with shortness of breath and dizziness",
            "Patient reports headache for 3 days with nausea",
            "Elderly patient with high fever and confusion",
            "Young woman with abdominal pain, possible appendicitis",
        ];
        return symptoms[Math.floor(Math.random() * symptoms.length)];
    };

    return (
        <div className="voice-recorder glass-card p-6" style={{ maxWidth: '500px' }}>
            <h3 style={{ marginBottom: 'var(--space-4)', color: 'var(--text-primary)' }}>
                🎤 Voice Input
            </h3>

            {/* Recording Controls */}
            <div className="flex items-center gap-4" style={{ marginBottom: 'var(--space-4)' }}>
                {!audioURL ? (
                    <button
                        className={`btn btn-icon ${isRecording ? 'recording-active' : 'btn-primary'}`}
                        onClick={isRecording ? stopRecording : startRecording}
                        style={{
                            width: '80px',
                            height: '80px',
                            fontSize: '32px',
                            ...(isRecording && {
                                background: 'var(--accent-error)',
                                animation: 'recording 1.5s infinite',
                            }),
                        }}
                    >
                        {isRecording ? <StopIcon fontSize="large" /> : <MicIcon fontSize="large" />}
                    </button>
                ) : (
                    <div className="flex gap-2">
                        <button className="btn btn-secondary btn-icon" onClick={playRecording}>
                            <PlayArrowIcon />
                        </button>
                        <button className="btn btn-danger btn-icon" onClick={deleteRecording}>
                            <DeleteIcon />
                        </button>
                    </div>
                )}

                <div>
                    {isRecording && (
                        <div className="flex items-center gap-2">
                            <span
                                style={{
                                    width: '12px',
                                    height: '12px',
                                    background: 'var(--accent-error)',
                                    borderRadius: '50%',
                                    animation: 'pulse 1s infinite',
                                }}
                            />
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--font-size-lg)' }}>
                                {formatTime(recordingTime)}
                            </span>
                        </div>
                    )}
                    {audioURL && !isRecording && (
                        <span className="text-muted">Recording saved • {formatTime(recordingTime)}</span>
                    )}
                    {!audioURL && !isRecording && (
                        <span className="text-secondary">Tap to start recording symptoms</span>
                    )}
                </div>
            </div>

            {/* Waveform Visualization (Animated bars while recording) */}
            {isRecording && (
                <div
                    className="waveform flex items-center justify-center gap-1"
                    style={{ height: '60px', marginBottom: 'var(--space-4)' }}
                >
                    {Array.from({ length: 20 }).map((_, i) => (
                        <div
                            key={i}
                            style={{
                                width: '4px',
                                height: `${20 + Math.random() * 40}px`,
                                background: 'var(--gradient-primary)',
                                borderRadius: 'var(--radius-full)',
                                animation: `waveform-bar 0.5s ease-in-out infinite alternate`,
                                animationDelay: `${i * 0.05}s`,
                            }}
                        />
                    ))}
                </div>
            )}

            {/* Transcript Display */}
            {transcript && (
                <div
                    className="transcript glass-card"
                    style={{
                        padding: 'var(--space-4)',
                        marginTop: 'var(--space-4)',
                        background: 'var(--bg-tertiary)',
                    }}
                >
                    <label style={{
                        fontSize: 'var(--font-size-sm)',
                        color: 'var(--text-muted)',
                        display: 'block',
                        marginBottom: 'var(--space-2)',
                    }}>
                        Transcription:
                    </label>
                    <p style={{ color: 'var(--text-primary)', lineHeight: 1.6 }}>
                        {transcript}
                    </p>
                </div>
            )}

            <audio
                ref={audioRef}
                src={audioURL || undefined}
                onEnded={() => setIsPlaying(false)}
                style={{ display: 'none' }}
            />

            <style>{`
        @keyframes waveform-bar {
          from { height: 10px; }
          to { height: 50px; }
        }
      `}</style>
        </div>
    );
}
