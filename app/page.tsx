'use client';

import { useState, useEffect, useRef } from 'react';
import styles from './page.module.css';

type TimerMode = 'focus' | 'short-break' | 'long-break';

interface Session {
  mode: TimerMode;
  duration: number;
  timestamp: number;
}

export default function Home() {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [showStats, setShowStats] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const durations = {
    focus: 25 * 60,
    'short-break': 5 * 60,
    'long-break': 15 * 60,
  };

  useEffect(() => {
    const saved = localStorage.getItem('focusSessions');
    if (saved) {
      setSessions(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      playSound();

      const newSession: Session = {
        mode,
        duration: durations[mode],
        timestamp: Date.now(),
      };

      const updatedSessions = [...sessions, newSession];
      setSessions(updatedSessions);
      localStorage.setItem('focusSessions', JSON.stringify(updatedSessions));

      if (mode === 'focus') {
        const focusCount = sessions.filter(s => s.mode === 'focus').length + 1;
        if (focusCount % 4 === 0) {
          switchMode('long-break');
        } else {
          switchMode('short-break');
        }
      } else {
        switchMode('focus');
      }
    }

    return () => clearInterval(interval);
  }, [isRunning, timeLeft, mode, sessions]);

  const playSound = () => {
    if (audioRef.current) {
      audioRef.current.play().catch(() => {});
    }
  };

  const switchMode = (newMode: TimerMode) => {
    setMode(newMode);
    setTimeLeft(durations[newMode]);
    setIsRunning(false);
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(durations[mode]);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTodaySessions = () => {
    const today = new Date().setHours(0, 0, 0, 0);
    return sessions.filter(s => new Date(s.timestamp).setHours(0, 0, 0, 0) === today);
  };

  const todaySessions = getTodaySessions();
  const focusMinutes = Math.floor(
    todaySessions.filter(s => s.mode === 'focus').reduce((acc, s) => acc + s.duration, 0) / 60
  );
  const totalSessions = todaySessions.length;

  const progress = ((durations[mode] - timeLeft) / durations[mode]) * 100;

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <h1 className={styles.title}>Focus Timer</h1>

        <div className={styles.modeSelector}>
          <button
            className={`${styles.modeButton} ${mode === 'focus' ? styles.active : ''}`}
            onClick={() => switchMode('focus')}
          >
            Focus
          </button>
          <button
            className={`${styles.modeButton} ${mode === 'short-break' ? styles.active : ''}`}
            onClick={() => switchMode('short-break')}
          >
            Short Break
          </button>
          <button
            className={`${styles.modeButton} ${mode === 'long-break' ? styles.active : ''}`}
            onClick={() => switchMode('long-break')}
          >
            Long Break
          </button>
        </div>

        <div className={styles.timerContainer}>
          <svg className={styles.progressRing} width="300" height="300">
            <circle
              className={styles.progressRingCircle}
              stroke="#ffffff20"
              strokeWidth="8"
              fill="transparent"
              r="140"
              cx="150"
              cy="150"
            />
            <circle
              className={styles.progressRingCircle}
              stroke="#ffffff"
              strokeWidth="8"
              fill="transparent"
              r="140"
              cx="150"
              cy="150"
              strokeDasharray={`${2 * Math.PI * 140}`}
              strokeDashoffset={`${2 * Math.PI * 140 * (1 - progress / 100)}`}
              strokeLinecap="round"
              transform="rotate(-90 150 150)"
            />
          </svg>
          <div className={styles.time}>{formatTime(timeLeft)}</div>
        </div>

        <div className={styles.controls}>
          <button className={styles.controlButton} onClick={toggleTimer}>
            {isRunning ? 'Pause' : 'Start'}
          </button>
          <button className={styles.controlButtonSecondary} onClick={resetTimer}>
            Reset
          </button>
        </div>

        <button className={styles.statsButton} onClick={() => setShowStats(!showStats)}>
          {showStats ? 'Hide Stats' : 'Show Stats'}
        </button>

        {showStats && (
          <div className={styles.stats}>
            <h2 className={styles.statsTitle}>Today's Progress</h2>
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{focusMinutes}</div>
                <div className={styles.statLabel}>Minutes Focused</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{todaySessions.filter(s => s.mode === 'focus').length}</div>
                <div className={styles.statLabel}>Focus Sessions</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{totalSessions}</div>
                <div className={styles.statLabel}>Total Sessions</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <audio ref={audioRef} src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+QQAoUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFI3fH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFApGn+DyvmwhBjiP1vPMeioFJHfH8N+RQAkUXrTp66hVFA==" />
    </main>
  );
}
