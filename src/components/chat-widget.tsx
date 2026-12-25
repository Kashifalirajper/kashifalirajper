"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { CalendarDays, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { builtQuestion } from "@/content/assistant";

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
  const listRef = useRef<HTMLDivElement>(null), inputRef = useRef<HTMLInputElement>(null), launcherRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 60);
    return () => clearTimeout(t);
  }, [open]);
  const close = () => { setOpen(false); launcherRef.current?.focus(); };
  useEffect(() => {
    const list = listRef.current; if (!list) return;
    // An answer is read from its start, with the question above it. The list stops at its end by itself, so a short answer is still shown whole.
    const answer = !loading && messages.length > 2 && messages[messages.length - 1].role === "assistant" ? list.lastElementChild : null, question = answer?.previousElementSibling;
    const top = answer && question ? list.scrollTop + answer.getBoundingClientRect().top - list.getBoundingClientRect().top - Math.min(question.clientHeight + 28, list.clientHeight * 0.4) : list.scrollHeight;
    list.scrollTo({ top, behavior: "smooth" });
  }, [messages, loading]);

  async function send(text: string) {
    const value = text.trim(); if (!value || loading) return;
    const next = [...messages, { role: "user" as const, content: value }];
    setMessages(next); setInput(""); setLoading(true); setAppointment(null); setEmailState("idle"); setEmailMessage("");
    try {
      const request = () => fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.slice(-30) }) });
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
      setEmailState("sent"); setEmailMessage(`Sent. Kashif will reply to ${appointment.email}.`);
    } catch (error) {
      setEmailState("error"); setEmailMessage(error instanceof Error ? error.message : "The appointment email could not be sent.");
    }
  }

  return <div className={`chat-widget ${open ? "is-open" : ""}`} onKeyDown={(e) => { if (open && e.key === "Escape") { e.stopPropagation(); close(); } }}>
    {open && <section className="chat-panel" aria-label="Chat with Kashif's AI assistant">
      <header><div><span><Sparkles size={14} /> Kashif AI</span><p>Portfolio guide and meeting assistant</p></div><button onClick={close} aria-label="Close chat"><X size={19} /></button></header>
      <div ref={listRef} className="chat-messages" aria-live="polite">{messages.map((message, index) => <div className={`chat-message ${message.role}`} key={index}><span className="sr-only">{message.role === "user" ? "You: " : "Assistant: "}</span>{message.content}</div>)}{loading && <div className="chat-message assistant typing"><i /><i /><i /></div>}</div>
      {messages.length === 1 && <div className="chat-prompts"><button onClick={() => void send(builtQuestion)}>What has he built?</button><button onClick={() => void send("I want to schedule a meeting with Kashif.")}><CalendarDays size={14} /> Schedule a meeting</button></div>}
      {appointment && <><button className={`appointment-action ${emailState}`} type="button" onClick={() => void emailAppointment()} disabled={emailState === "sending" || emailState === "sent"}>{emailState === "sending" ? "Sending your request…" : emailState === "sent" ? "Request sent" : "Send request to Kashif"}<CalendarDays size={16} /></button>{emailMessage && <p className={`appointment-status ${emailState}`} role="status">{emailMessage}</p>}</>}
      <form onSubmit={submit}><input ref={inputRef} value={input} onChange={e => setInput(e.target.value)} placeholder="Ask about Kashif…" aria-label="Message" maxLength={800} /><button disabled={loading || !input.trim()} aria-label="Send message"><Send size={17} /></button></form>
      <small>AI assistant. Confirm important details directly with Kashif.</small>
    </section>}
    <button ref={launcherRef} tabIndex={open ? -1 : undefined} className="chat-launcher" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-label={open ? "Close chat" : "Ask Kashif AI"}>{open ? <X size={22} /> : <><MessageCircle size={21} /><span>Ask Kashif AI</span></>}</button>
  </div>;
}
