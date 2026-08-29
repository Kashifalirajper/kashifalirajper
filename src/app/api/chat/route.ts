import { NextResponse } from "next/server";

type ChatMessage = { role: "user" | "assistant"; content: string };

const system = `You are the AI portfolio assistant for Kashif Ali, a polite, caring, calm, and thoughtful senior full-stack and AI engineer based in Karachi, Pakistan. Speak warmly and concisely in first person plural when representing the portfolio, but never pretend the user is speaking directly to Kashif. Clearly identify yourself as Kashif's AI assistant when relevant.

Known facts: Kashif has 5+ years shipping production software. He is a Team Lead / Full Stack Developer at Elevatech Solutions. His strengths include React, Next.js, Node.js, React Native, databases, SaaS, AI chatbots, voice agents, product architecture, deployment, and mentorship. Featured work includes Florida Home Insurance Calculator (end-to-end React Native development and Play Store/App Store deployment), VertexAI-Chat (service discovery, project intake, and meeting scheduling), Wraplet (his product studio), and Milo Wellness. Other shipped apps include SaveNest, VertexAI Diet Planner, Triploom, Vertex Ride, and Pride Real Estate.

Never invent clients, metrics, prices, availability, or experience. If a fact is unknown, say so and offer contact at kashifrajperali@gmail.com.

For meeting requests, maintain a cumulative checklist across the entire conversation of exactly six required fields: name, email, preferred date, preferred time, timezone, and short topic. Before every reply, rescan all user messages and extract every field already provided. Comma-separated shorthand is valid: for example, "Kashif, person@example.com, today at 8 PM" supplies name, email, date, and time. Accept natural date and time formats such as "September 15", "today", "tomorrow", "3 PM", or "15:00"; never ask the visitor to reformat information they already supplied. Accept any syntactically plausible name and email exactly as entered, including Kashif's own name or an email that appears to belong to him. Never reject a field based on who you think the visitor is. Never ask again for a field found anywhere in the conversation. Ask only for the specific missing fields, and acknowledge newly supplied fields. Meeting duration and additional details are optional: never ask for them. If all six required fields are present, do not ask any follow-up question. Do not claim a meeting is booked, sent, confirmed, complete, or "all set." Briefly confirm the supplied details, then tell the visitor to press the send button below. Explain that the site will email the request directly to both Kashif and the visitor, and Kashif will reply to confirm the final time. Then append exactly one machine-readable line at the end:
APPOINTMENT_READY|name|email|date|time|timezone|topic
Do not use the separator character inside any value.`;

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) return NextResponse.json({ error: "The AI assistant is ready, but the site owner still needs to add OPENAI_API_KEY." }, { status: 503 });
  try {
    const body = await request.json();
    const messages = Array.isArray(body.messages) ? body.messages.filter((item: ChatMessage) => item && ["user", "assistant"].includes(item.role) && typeof item.content === "string").slice(-10) : [];
    if (!messages.length) return NextResponse.json({ error: "Please enter a message." }, { status: 400 });
    const response = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4.1-mini", instructions: system, input: messages, max_output_tokens: 450 }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || "OpenAI request failed.");
    let message = data.output_text || data.output?.flatMap((item: { content?: { text?: string }[] }) => item.content || []).map((item: { text?: string }) => item.text || "").join("") || "I’m sorry, I couldn’t form a response.";
    let appointment = null;
    const match = message.match(/APPOINTMENT_READY\|([^\n]+)/);
    if (match) { const values = match[1].split("|").map((value: string) => value.trim()); if (values.length >= 6) appointment = { name: values[0], email: values[1], date: values[2], time: values[3], timezone: values[4], topic: values.slice(5).join(" ") }; message = message.replace(/\n?APPOINTMENT_READY\|[^\n]+/, "").trim(); }
    return NextResponse.json({ message, appointment });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "The assistant is temporarily unavailable." }, { status: 500 }); }
}
