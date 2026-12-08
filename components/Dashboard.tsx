"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import BatchTimer from "@/components/BatchTimer";
import LiveClock from "@/components/LiveClock";
import NextBatch from "@/components/NextBatch";
import SoundControls from "@/components/SoundControls";
import { batchNotificationTimes, getScheduleState } from "@/lib/timer-utils";

const PLAYED_PREFIX = "rootme-batch-notification-played:";

export default function Dashboard() {
  const [now, setNow] = useState<Date | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [scheduleCycle, setScheduleCycle] = useState(0);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    setNow(new Date());
    const intervalId = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const playTune = useCallback(async () => {
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) return;

    let context = audioContextRef.current;
    if (!context || context.state === "closed") {
      context = new AudioContextConstructor();
      audioContextRef.current = context;
    }
    if (context.state === "suspended") await context.resume();

    const notes = [659.25, 783.99, 987.77];
    const firstStart = context.currentTime + 0.025;
    notes.forEach((frequency, index) => {
      const start = firstStart + index * 0.31;
      const duration = 0.78;
      const oscillator = context.createOscillator();
      const overtone = context.createOscillator();
      const envelope = context.createGain();
      const overtoneGain = context.createGain();
      const voiceGain = context.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      overtone.type = "sine";
      overtone.frequency.setValueAtTime(frequency * 2.01, start);
      overtoneGain.gain.setValueAtTime(0.16, start);
      voiceGain.gain.setValueAtTime(0.035, start);
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.linearRampToValueAtTime(0.82, start + 0.045);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      oscillator.connect(envelope);
      overtone.connect(overtoneGain);
      overtoneGain.connect(envelope);
      envelope.connect(voiceGain);
      voiceGain.connect(context.destination);
      oscillator.start(start);
      overtone.start(start);
      oscillator.stop(start + duration + 0.02);
      overtone.stop(start + duration + 0.02);
    });
  }, []);

  const toggleNotifications = useCallback(async () => {
    if (notificationsEnabled) {
      setNotificationsEnabled(false);
      return;
    }

    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) return;
    let context = audioContextRef.current;
    if (!context || context.state === "closed") {
      context = new AudioContextConstructor();
      audioContextRef.current = context;
    }
    try {
      if (context.state === "suspended") await context.resume();
      setNotificationsEnabled(true);
    } catch {
      setNotificationsEnabled(false);
    }
  }, [notificationsEnabled]);

  useEffect(() => {
    if (!notificationsEnabled) return;
    const timers: number[] = [];
    const nowMs = Date.now();
    const base = new Date();
    const tomorrow = new Date(base.getFullYear(), base.getMonth(), base.getDate() + 1);
    const untilTomorrow = tomorrow.getTime() - nowMs + 50;
    const rolloverTimer = window.setTimeout(() => setScheduleCycle((cycle) => cycle + 1), untilTomorrow);
    timers.push(rolloverTimer);

    for (let dayOffset = 0; dayOffset <= 1; dayOffset += 1) {
      const day = new Date(base.getFullYear(), base.getMonth(), base.getDate() + dayOffset);
      for (const notification of batchNotificationTimes(day)) {
        const target = notification.notifyAt.getTime();
        const end = notification.endAt.getTime();
        if (target <= nowMs || target >= end) continue;

        const delay = target - nowMs;
        const timerId = window.setTimeout(() => {
          const currentTime = Date.now();
          // Skip if the browser throttled this timer until it was no longer near the target.
          if (currentTime < target || currentTime - target > 1500 || currentTime >= end) return;

          const storageKey = `${PLAYED_PREFIX}${notification.key}`;
          try {
            if (window.localStorage.getItem(storageKey)) return;
            // Write before audio playback so refreshes cannot repeat this batch's tune.
            window.localStorage.setItem(storageKey, String(currentTime));
          } catch {
            // The one-shot in-memory guard still prevents repeats while this page stays open.
            if (firedThisPage.has(notification.key)) return;
            firedThisPage.add(notification.key);
          }
          void playTune();
        }, delay);
        timers.push(timerId);
      }
    }

    return () => timers.forEach((timerId) => window.clearTimeout(timerId));
  }, [notificationsEnabled, playTune, scheduleCycle]);

  useEffect(() => () => {
    void audioContextRef.current?.close();
    audioContextRef.current = null;
  }, []);

  const state = now ? getScheduleState(now) : null;
  const running = state?.kind === "running";

  return (
    <main className="page-shell">
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />
      <div className="dashboard">
        <header className="topbar">
          <a className="brand" href="#home" aria-label="Rootme Batch Controller home">
            <span className="brand-mark">R</span>
            <span className="brand-name">ROOTME <i>BATCH CONTROLLER</i></span>
          </a>
          <div className="system-status"><span className="status-dot" /> LIVE SCHEDULE</div>
        </header>

        <section className="intro" id="home">
          <div className="intro-kicker">FOCUS, IN GOOD TIME</div>
          <h1>Make every session count.</h1>
          <p>Your batch schedule, tracked live and right on time.</p>
        </section>

        <div className="dashboard-grid">
          <div className="main-column">
            <section className={`session-card ${running ? "is-running" : "is-idle"}`}>
              <div className="session-topline">
                <div className="session-label"><span className="session-indicator" />{running ? "SESSION IN PROGRESS" : state?.kind === "upcoming" ? "SESSION STANDBY" : "SCHEDULE COMPLETE"}</div>
                <LiveClock now={now} />
              </div>
              <BatchTimer state={state} />
            </section>
            <NextBatch state={state} />
          </div>

          <aside className="side-column">
            <SoundControls enabled={notificationsEnabled} onToggle={() => void toggleNotifications()} onTest={() => void playTune()} />
            <section className="schedule-card">
              <div className="schedule-heading">
                <div><div className="eyebrow">TODAY&apos;S LINEUP</div><h2>Batch schedule</h2></div>
                <span className="timezone-note">LOCAL TIME</span>
              </div>
              <div className="schedule-list">
                {[
                  { id: "A", title: "Batch A", range: "9:00 AM – 12:00 PM", hours: [9, 12] },
                  { id: "B", title: "Batch B", range: "12:00 PM – 3:00 PM", hours: [12, 15] },
                  { id: "C", title: "Batch C", range: "3:00 PM – 6:00 PM", hours: [15, 18] },
                ].map((batch) => {
                  const active = state?.kind === "running" && state.batch.id === batch.id;
                  return (
                    <div className={`schedule-row ${active ? "active" : ""}`} key={batch.id}>
                      <span className="schedule-index">{batch.id}</span>
                      <span className="schedule-info"><strong>{batch.title}</strong><small>{batch.range}</small></span>
                      <span className="schedule-state">{active ? "LIVE" : ""}</span>
                    </div>
                  );
                })}
              </div>
              <div className="notification-note"><span aria-hidden="true">✦</span><p>Gentle tune at <strong>10 seconds</strong> before each batch ends.</p></div>
            </section>
          </aside>
        </div>

        <footer className="footer"><span>ROOTME BATCH CONTROLLER</span><span>TIME IS YOURS TO SHAPE.</span></footer>
      </div>
    </main>
  );
}

const firedThisPage = new Set<string>();
