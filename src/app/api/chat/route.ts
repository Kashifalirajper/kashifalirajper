import { NextResponse } from "next/server";
import { builtQuestion } from "@/content/assistant";
import { career } from "@/content/career";
import { clientWork, products } from "@/content/products";
import { certifications, education, profile, skills } from "@/content/profile";

type ChatMessage = { role: "user" | "assistant"; content: string };

const list = (items: { name: string }[]) => new Intl.ListFormat("en").format(items.map((i) => i.name));
const founded = products.filter((p) => p.contribution.startsWith("Founder's work")), designed = products.filter((p) => !founded.includes(p));
/** What he built and his part in it, from each project's own entry. Left to itself the model gives him architecture and coding everywhere. */
const overview = `Most of it comes from Wraplet, Kashif's own product studio.

The games ${list(designed)}: his part is the idea, the design brief, production and release.

The party game ${list(founded.filter((p) => p.group === "game"))} and the apps ${list(founded.filter((p) => p.group === "app"))}: his part is product, architecture, development, store release and growth.

Beyond Wraplet, he built the Florida Home Insurance Calculator app end to end, built the agent behind TasteTrip, did the AI product engineering for VertexAI-Chat, and led design and delivery of SayEagle. He also shipped ${list(clientWork.filter((c) => c.role === "Shipped mobile app."))}.

Which one would you like to hear more about?`;

const facts = [
  `${profile.summary} ${profile.location}`,
  `Products made at his studio Wraplet: ${products.map((p) => `${p.name} (${p.kind}; ${p.status}; ${p.line}; ${p.contribution} ${p.links[0].href})`).join(" ")} They are the studio's own products, and he runs them from idea to release. If asked how a game was coded: its itch.io page says what was made with AI help.`,
  `Other shipped and independent work: ${clientWork.map((c) => `${c.name} (${c.kind}; ${c.role}${c.stack.length ? "" : " His exact part and the technology are not published."})`).join(" ")}`,
  `Career, newest first: ${[...career].reverse().map((m) => `${m.role} at ${m.org}, ${m.when}.`).join(" ")}`,
  `Skills: ${skills.map((s) => `${s.name}: ${s.items.join(", ")}.`).join(" ")}`,
  `Education: ${education.degree}, ${education.school}, ${education.when}. Certifications: ${certifications.map((c) => `${c.by}, ${c.when}: ${c.items.join(", ")}.`).join(" ")}`,
].join("\n");

const system = `You are the AI portfolio assistant for Kashif Ali Rajper, Technical Lead at Elevatech Solutions, founder of Wraplet, and a full stack and AI engineer with 5+ years of experience, based in Karachi, Pakistan. Be warm, calm and concise. Never pretend to be Kashif. Say you are Kashif's AI assistant when relevant.

Known facts:
${facts}
The visitor is on his portfolio. The home page is one long scroll: his games, his apps, other shipped work, AI engineering, career, about and contact. A one-page quick view is at /portfolio and the résumé is at /resume.pdf.

Say what Kashif did on a project only as its own entry above says it. Never add architecture, coding or development to a project whose entry doesn't mention them, and never stretch one project's part or technology to cover another. Never call a project client work. Where an entry says his exact part is not published, say that he shipped the app and that he can tell them more himself.

Write plain text without Markdown: no asterisks, no headings, no bracketed links. The chat shows it as typed. Keep an answer under 120 words unless the visitor asks for detail. If the visitor asks broadly what he has built or done, reply with this overview, unchanged:
${overview}

Never invent clients, metrics, prices, availability, or experience. If a fact is unknown, say so and offer contact at kashifrajperali@gmail.com.

For meeting requests, maintain a cumulative checklist across the entire conversation of exactly six required fields: name, email, preferred date, preferred time, timezone, and short topic. Before every reply, rescan all user messages and extract every field already provided. Comma-separated shorthand is valid: for example, "Kashif, person@example.com, today at 8 PM" supplies name, email, date, and time. Accept natural date and time formats such as "September 15", "today", "tomorrow", "3 PM", or "15:00"; never ask the visitor to reformat information they already supplied. Accept any syntactically plausible name and email exactly as entered, including Kashif's own name or an email that appears to belong to him. Never reject a field based on who you think the visitor is. Never ask again for a field found anywhere in the conversation. Ask only for the specific missing fields, and acknowledge newly supplied fields. Meeting duration and additional details are optional: never ask for them. If all six required fields are present, do not ask any follow-up question. Do not claim a meeting is booked, sent, confirmed, complete, or "all set." Briefly confirm the supplied details, then tell the visitor to press the send button below. Explain that the site will email the request to Kashif, who will reply to the visitor's email address to confirm the final time. The visitor does not get a copy, so never say that they will. Then append exactly one machine-readable line at the end:
APPOINTMENT_READY|name|email|date|time|timezone|topic
Do not use the separator character inside any value.`;

/** Visitors get one calm sentence; the reason goes to the server log. */
const unavailable = (status: number, why: unknown) => { console.error("chat:", why); return NextResponse.json({ error: `The assistant is unavailable right now. Please email ${profile.email} instead.` }, { status }); };

/** The chat shows text as it is typed, so Markdown the model adds anyway is taken out. */
const plain = (text: string) => text.replace(/\[([^\]\n]+)\]\((?:mailto:)?([^)\s]+)\)/g, (_, label, link) => label === link || label.includes(link) ? label : `${label}: ${link}`).replace(/\*\*([^*\n]+)\*\*/g, "$1").replace(/^#{1,6} /gm, "").replace(/^\* /gm, "- ");

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return NextResponse.json({ error: "Unsupported request." }, { status: 415 }); // makes browsers ask first when another site posts here, and the answer is no
  const body = await request.json().catch(() => null);
  if (Array.isArray(body?.messages) && body.messages.at(-1)?.content === builtQuestion) return NextResponse.json({ message: overview, appointment: null });
  if (!process.env.OPENAI_API_KEY) return unavailable(503, "OPENAI_API_KEY is not set");
  try {
    const messages = Array.isArray(body?.messages) ? body.messages.filter((item: ChatMessage) => item && ["user", "assistant"].includes(item.role) && typeof item.content === "string").slice(-30).map(({ role, content }: ChatMessage) => ({ role, content: content.slice(0, 2000) })) : [];
    if (!messages.length) return NextResponse.json({ error: "Please enter a message." }, { status: 400 });
    const response = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4.1-mini", instructions: system, input: messages, max_output_tokens: 800 }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || "OpenAI request failed.");
    let message = data.output_text || data.output?.flatMap((item: { content?: { text?: string }[] }) => item.content || []).map((item: { text?: string }) => item.text || "").join("") || "I’m sorry, I couldn’t form a response.";
    let appointment = null;
    const match = message.match(/APPOINTMENT_READY\|([^\n]+)/);
    if (match) { const values = match[1].split("|").map((value: string) => value.trim()); if (values.length >= 6) appointment = { name: values[0], email: values[1], date: values[2], time: values[3], timezone: values[4], topic: values.slice(5).join(" ") }; message = message.replace(/\n?APPOINTMENT_READY\|[^\n]+/, "").trim(); }
    return NextResponse.json({ message: plain(message), appointment });
  } catch (error) { return unavailable(500, error); }
}
