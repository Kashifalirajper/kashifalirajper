"use client";
import { useEffect, useRef, type MouseEvent } from "react";
import { agentRun } from "@/content/lab";
import { prefersStill, useSite } from "@/stage/store";

/** Runs the scripted agent. The log here and the robot beside it read the same `agentStep`. */
export function AgentDemo() {
  const step = useSite((s) => s.agentStep), n = agentRun.steps.length;
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const running = step >= 0 && step < n - 1;
  const stop = () => clearInterval(timer.current);
  useEffect(() => () => { stop(); useSite.setState({ agentStep: -1 }); }, []);
  // Keep the newest step in view until the reader does anything else.
  const log = useRef<HTMLOListElement>(null), follow = useRef(false);
  useEffect(() => { if (follow.current) log.current!.lastElementChild?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [step]);
  useEffect(() => {
    const off = new AbortController();
    // Captured, so that pressing Run itself still ends up following. Screen readers may send only the click.
    for (const e of ["wheel", "pointerdown", "keydown", "click"]) addEventListener(e, () => { follow.current = false; }, { capture: true, passive: true, signal: off.signal });
    return () => off.abort();
  }, []);
  const run = (e: MouseEvent) => {
    if (running) { e.preventDefault(); return; }
    stop();
    if (prefersStill()) { useSite.setState({ agentStep: n - 1 }); return; }
    follow.current = true;
    useSite.setState({ agentStep: 0 });
    timer.current = setInterval(() => { const s = useSite.getState().agentStep + 1; useSite.setState({ agentStep: s }); if (s >= n - 1) stop(); }, 1900);
  };
  return (
    <div className="agent">
      <div className="agent-top"><h3>Send the machine a request</h3><p><strong>Simulated.</strong> No model is called. The steps mirror how my TasteTrip agent really works.</p></div>
      <p className="agent-ask">“{agentRun.request}”</p>
      <button type="button" className="btn" onClick={run} aria-disabled={running}>{running ? "Running…" : step < 0 ? "Run the agent" : "Run it again"}</button>
      <ol ref={log} className="agent-log" aria-live="polite">
        {agentRun.steps.map((s, i) => i <= step && <li key={s.id} data-now={i === step || undefined}><span>{s.station}</span><div><strong>{s.log}</strong>{s.detail}</div></li>)}
      </ol>
    </div>
  );
}
