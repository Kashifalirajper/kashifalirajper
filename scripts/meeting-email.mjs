// Runs the real /api/appointment handler with a fake mailer and checks who would get the email. Sends nothing.
//   node scripts/meeting-email.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const mailer = "data:text/javascript," + encodeURIComponent("export default { createTransport: () => ({ sendMail: async (m) => { globalThis.sent.push(m); return { messageId: 'test' }; } }) }");
registerHooks({ resolve: (id, ctx, next) => id === "nodemailer" ? { url: mailer, shortCircuit: true } : next(id === "next/server" ? "next/server.js" : id, ctx) });
Object.assign(process.env, { SMTP_USER: "site@example.com", SMTP_APP_PASSWORD: "test", APPOINTMENT_EMAIL: "owner@example.com" });
globalThis.sent = [];

const { POST } = await import("../src/app/api/appointment/route.ts");
const post = (body, type = "application/json") => POST(new Request("http://localhost/api/appointment", { method: "POST", headers: { "Content-Type": type }, body: JSON.stringify(body) }));
const visitor = { name: "Ada", email: "stranger@example.org", date: "tomorrow", time: "3 PM", timezone: "PKT", topic: "An app" };

assert.equal((await post(visitor, "text/plain")).status, 415, "a form on another website");
assert.equal((await post(visitor)).status, 200);
assert.equal(sent.length, 1);
const { to, cc, bcc, replyTo, text } = sent[0];
assert.deepEqual({ to, cc, bcc, replyTo }, { to: "owner@example.com", cc: undefined, bcc: undefined, replyTo: "stranger@example.org" });
assert.match(text, /stranger@example\.org/);
assert.equal((await post(visitor)).status, 429, "the same request twice in a minute");
for (const bad of [null, {}, { ...visitor, email: "nope" }]) assert.equal((await post(bad)).status, 400);
assert.equal(sent.length, 1);
console.log("ok    meeting requests go only to the owner, and replies go to the visitor");
