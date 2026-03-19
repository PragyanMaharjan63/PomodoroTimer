import { useEffect, useState } from "react";
import { Header } from "./components/Header";
import { ProgressRing } from "./components/ProgressRing";
import { StatsPanel } from "./components/StatsPanel";
import { TimerControls } from "./components/TimerControls";
import { TodoPanel } from "./components/TodoPanel";
import { usePomodoroTimer } from "./hooks/usePomodoroTimer";
import { usePrefersReducedMotion } from "./hooks/usePrefersReducedMotion";
import { useTodos } from "./hooks/useTodos";
import { FOCUSES_BEFORE_LONG_BREAK, MODE_LABELS } from "./lib/constants";
import type { SessionMode } from "./types";

const modeOrder: SessionMode[] = ["focus", "shortBreak", "longBreak"];

function App() {
  const timer = usePomodoroTimer();
  const todo = useTodos();
  const reducedMotion = usePrefersReducedMotion();
  const [focusMode, setFocusMode] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmGlobalReset, setConfirmGlobalReset] = useState(false);

  useEffect(() => {
    if (!confirmReset) return;
    const timeout = window.setTimeout(() => setConfirmReset(false), 4000);
    return () => window.clearTimeout(timeout);
  }, [confirmReset]);

  useEffect(() => {
    if (!confirmGlobalReset) return;
    const timeout = window.setTimeout(() => setConfirmGlobalReset(false), 4000);
    return () => window.clearTimeout(timeout);
  }, [confirmGlobalReset]);

  useEffect(() => {
    const handleKeydown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        ["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(target.tagName)
      ) {
        return;
      }

      if (event.code === "Space") {
        event.preventDefault();
        if (timer.status === "Idle") {
          timer.start();
        } else if (timer.state.isRunning) {
          timer.pause();
        } else {
          timer.resume();
        }
      }

      if (event.key.toLowerCase() === "r") {
        event.preventDefault();
        timer.resetCurrentSession();
      }

      if (event.key.toLowerCase() === "s") {
        event.preventDefault();
        timer.skipSession();
      }
    };

    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, [timer]);

  const cycleDone = timer.state.cycleFocusCount;

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_16%_14%,rgba(56,189,248,0.16),transparent_40%),radial-gradient(circle_at_88%_8%,rgba(59,130,246,0.13),transparent_36%),linear-gradient(180deg,#020617_0%,#020617_42%,#0f172a_100%)]" />

      <main className="flex min-h-screen w-full flex-col px-4 py-6 sm:px-6 lg:px-8 lg:py-8 xl:px-10">
        <Header
          status={timer.status}
          modeLabel={MODE_LABELS[timer.state.mode]}
        />

        <div className="flex flex-1 flex-col">
          <section className="flex min-h-[calc(100vh-7.5rem)] flex-col justify-center">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
                Focus cycle {cycleDone}/{FOCUSES_BEFORE_LONG_BREAK}
              </p>
              <button
                onClick={() => setFocusMode((value) => !value)}
                className="control-button border-slate-700/70 bg-slate-900/30 hover:bg-slate-900/50"
                aria-pressed={focusMode}
              >
                {focusMode ? "Exit Focus Mode" : "Focus Mode"}
              </button>
            </div>

            <div className="mt-5 flex items-center justify-center">
              <div
                role="tablist"
                aria-label="Session mode"
                className="flex flex-wrap justify-center gap-2"
              >
                {modeOrder.map((mode) => {
                  const selected = timer.state.mode === mode;
                  return (
                    <button
                      key={mode}
                      role="tab"
                      aria-selected={selected}
                      onClick={() => timer.selectMode(mode)}
                      disabled={timer.state.isRunning}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 ${
                        selected
                          ? "bg-sky-500/14 text-sky-100"
                          : "text-slate-300 hover:bg-slate-900/35"
                      } disabled:cursor-not-allowed disabled:opacity-50`}
                    >
                      {MODE_LABELS[mode]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 flex flex-1 items-center justify-center">
              <div className="flex w-full max-w-[680px] flex-col items-center px-2">
                <ProgressRing
                  mode={timer.state.mode}
                  progress={timer.progress}
                  remainingSeconds={timer.state.remainingSeconds}
                  reducedMotion={reducedMotion}
                  isRunning={timer.state.isRunning}
                />

                <TimerControls
                  isRunning={timer.state.isRunning}
                  status={timer.status}
                  onStart={timer.start}
                  onPause={timer.pause}
                  onResume={timer.resume}
                  onReset={() => {
                    if (!confirmReset) {
                      setConfirmReset(true);
                      return;
                    }
                    timer.resetCurrentSession();
                    setConfirmReset(false);
                  }}
                  onSkip={timer.skipSession}
                />

                <p
                  className="mt-2 min-h-4 text-center text-xs text-slate-500"
                  aria-live="polite"
                >
                  {confirmReset ? "Press Reset again to confirm." : " "}
                </p>
              </div>
            </div>
          </section>

          <div className="mt-4 flex justify-center">
            <div
              className="h-12 w-px bg-gradient-to-b from-sky-400/0 via-sky-400/35 to-sky-400/0"
              aria-hidden="true"
            />
          </div>

          <section className="grid items-start gap-8 pt-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-10 xl:gap-14">
            <div>
              <div className="hairline-divider" aria-hidden="true" />

              <section className="mt-6">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
                    Durations
                  </h3>
                  <p className="text-xs text-slate-500">
                    Editable only while timer is not running.
                  </p>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {modeOrder.map((mode) => (
                    <label
                      key={mode}
                      className="space-y-1.5 text-sm text-slate-300"
                    >
                      <span className="text-xs font-medium text-slate-400">
                        {MODE_LABELS[mode]}
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={180}
                        step={1}
                        value={Math.round(timer.durations[mode] / 60)}
                        onChange={(event) =>
                          timer.updateDuration(
                            mode,
                            Number(event.target.value || 1),
                          )
                        }
                        disabled={!timer.isIdle}
                        className="soft-input disabled:cursor-not-allowed disabled:opacity-55"
                        aria-label={`${MODE_LABELS[mode]} duration in minutes`}
                      />
                    </label>
                  ))}
                </div>
              </section>

              <StatsPanel stats={timer.stats} />

              <div className="mt-8 flex justify-end">
                <button
                  onClick={() => {
                    if (!confirmGlobalReset) {
                      setConfirmGlobalReset(true);
                      return;
                    }
                    timer.resetAllData();
                    setConfirmGlobalReset(false);
                  }}
                  className="control-button border-red-900/55 bg-red-900/10 text-red-100 hover:bg-red-900/20 active:bg-red-900/30"
                >
                  {confirmGlobalReset
                    ? "Confirm reset all data"
                    : "Reset all stats and timer data"}
                </button>
              </div>
            </div>

            <TodoPanel
              todos={todo.todos}
              focusMode={focusMode}
              completed={todo.counts.completed}
              active={todo.counts.active}
              onAdd={todo.addTodo}
              onToggle={todo.toggleTodo}
              onDelete={todo.deleteTodo}
            />
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
