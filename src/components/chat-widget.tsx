"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { CalendarDays, MessageCircle, Send, Sparkles, X } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };
type Appointment = { name: string; email: string; date: string; time: string; timezone: string; topic: string };

const welcome: Message = { role: "assistant", content: "Hi, I’m Kashif’s AI assistant. Ask about his experience, projects, or availability. I can also help you request a meeting." };

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [emailState, setEmailState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [emailMessage, setEmailMessage] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(text: string) {
    const value = text.trim(); if (!value || loading) return;
    const next = [...messages, { role: "user" as const, content: value }];
    setMessages(next); setInput(""); setLoading(true); setAppointment(null); setEmailState("idle"); setEmailMessage("");
    try {
      const request = () => fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.slice(-10) }) });
      let response: Response;
      try {
        response = await request();
      } catch {
        await new Promise(resolve => window.setTimeout(resolve, 700));
        response = await request();
      }
      const data = await response.json().catch(() => ({ error: "The assistant returned an unreadable response. Please try again." }));
      if (!response.ok) throw new Error(data.error || "Chat is unavailable.");
      setMessages(current => [...current, { role: "assistant", content: data.message }]);
      if (data.appointment) setAppointment(data.appointment);
    } catch (error) {
      const offline = typeof navigator !== "undefined" && !navigator.onLine;
      const detail = error instanceof Error ? error.message : "";
      const content = offline
        ? "You appear to be offline. Reconnect and send your message again."
        : /failed to fetch|networkerror|load failed/i.test(detail)
          ? "The connection was interrupted. Please try again in a moment."
          : detail || "Chat is unavailable right now. Please try again.";
      setMessages(current => [...current, { role: "assistant", content }]);
    } finally { setLoading(false); }
  }

  function submit(event: FormEvent) { event.preventDefault(); void send(input); }
  async function emailAppointment() {
    if (!appointment || emailState === "sending" || emailState === "sent") return;
    setEmailState("sending"); setEmailMessage("");
    try {
      const response = await fetch("/api/appointment", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(appointment) });
      const data = await response.json().catch(() => ({ error: "The email service returned an unreadable response." }));
      if (!response.ok) throw new Error(data.error || "The appointment email could not be sent.");
      setEmailState("sent"); setEmailMessage(`Sent to Kashif and ${appointment.email}.`);
    } catch (error) {
      setEmailState("error"); setEmailMessage(error instanceof Error ? error.message : "The appointment email could not be sent.");
    }
  }

  return <div className={`chat-widget ${open ? "is-open" : ""}`}>
    {open && <section className="chat-panel" aria-label="Chat with Kashif's AI assistant">
      <header><div><span><Sparkles size={14} /> Kashif AI</span><p>Portfolio guide and meeting assistant</p></div><button onClick={() => setOpen(false)} aria-label="Close chat"><X size={19} /></button></header>
      <div className="chat-messages" aria-live="polite">{messages.map((message, index) => <div className={`chat-message ${message.role}`} key={index}>{message.content}</div>)}{loading && <div className="chat-message assistant typing"><i /><i /><i /></div>}<div ref={endRef} /></div>
      {messages.length === 1 && <div className="chat-prompts"><button onClick={() => void send("What makes Kashif a strong senior engineer?")}>Why hire Kashif?</button><button onClick={() => void send("I want to schedule a meeting with Kashif.")}><CalendarDays size={14} /> Schedule a meeting</button></div>}
      {appointment && <><button className={`appointment-action ${emailState}`} type="button" onClick={() => void emailAppointment()} disabled={emailState === "sending" || emailState === "sent"}>{emailState === "sending" ? "Sending appointment email…" : emailState === "sent" ? "Appointment email sent" : "Send appointment email to both"}<CalendarDays size={16} /></button>{emailMessage && <p className={`appointment-status ${emailState}`} role="status">{emailMessage}</p>}</>}
      <form onSubmit={submit}><input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask about Kashif…" aria-label="Message" maxLength={800} /><button disabled={loading || !input.trim()} aria-label="Send message"><Send size={17} /></button></form>
      <small>AI assistant. Confirm important details directly with Kashif.</small>
    </section>}
    <button className="chat-launcher" onClick={() => setOpen(value => !value)} aria-label={open ? "Close AI assistant" : "Open AI assistant"}>{open ? <X size={22} /> : <><MessageCircle size={21} /><span>Ask Kashif AI</span></>}</button>
  </div>;
}
