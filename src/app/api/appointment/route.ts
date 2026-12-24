import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

type Appointment = { name?: string; email?: string; date?: string; time?: string; timezone?: string; topic?: string };

const fields: (keyof Appointment)[] = ["name", "email", "date", "time", "timezone", "topic"];
const recent = new Map<string, number>();

function clean(value: unknown, max = 160) {
  return typeof value === "string" ? value.replace(/[\r\n]+/g, " ").trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return NextResponse.json({ error: "Unsupported request." }, { status: 415 }); // makes browsers ask first when another site posts here, and the answer is no
  if (!process.env.SMTP_USER || !process.env.SMTP_APP_PASSWORD) {
    console.error("appointment: SMTP_USER and SMTP_APP_PASSWORD are not set");
    return NextResponse.json({ error: "Meeting emails are unavailable right now. Please email kashifrajperali@gmail.com instead." }, { status: 503 });
  }

  try {
    const input = await request.json().catch(() => null) as Appointment | null;
    const appointment = Object.fromEntries(fields.map(field => [field, clean(input?.[field])])) as Record<keyof Appointment, string>;
    if (fields.some(field => !appointment[field])) return NextResponse.json({ error: "Some appointment details are missing. Please complete the chat first." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(appointment.email)) return NextResponse.json({ error: "Please provide a valid visitor email address." }, { status: 400 });

    const fingerprint = `${appointment.email}|${appointment.date}|${appointment.time}|${appointment.topic}`.toLowerCase();
    const lastSent = recent.get(fingerprint) || 0;
    if (Date.now() - lastSent < 60_000) return NextResponse.json({ error: "This appointment request was already sent. Please wait a minute before trying again." }, { status: 429 });

    const owner = process.env.APPOINTMENT_EMAIL || "kashifrajperali@gmail.com";
    const text = `Hello Kashif,\n\nA meeting has been requested through Kashif's portfolio.\n\nName: ${appointment.name}\nEmail: ${appointment.email}\nPreferred date: ${appointment.date}\nPreferred time: ${appointment.time}\nTimezone: ${appointment.timezone}\nTopic: ${appointment.topic}\n\nReply to this email to confirm or suggest another time. Your reply goes to the address above.`;
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_APP_PASSWORD,
      },
    });
    const info = await transporter.sendMail({
      from: `Kashif Ali <${process.env.SMTP_USER}>`,
      to: owner, // never the visitor's address: anyone could type a stranger's and use this to send them mail
      replyTo: appointment.email,
      subject: `Meeting request from ${appointment.name}`,
      text,
    });
    recent.set(fingerprint, Date.now());
    return NextResponse.json({ sent: true, id: info.messageId });
  } catch (error) {
    console.error("appointment:", error);
    return NextResponse.json({ error: "The meeting email could not be sent. Please email kashifrajperali@gmail.com instead." }, { status: 500 });
  }
}
