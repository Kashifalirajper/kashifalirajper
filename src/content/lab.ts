export type LabExhibit = { id: string; name: string; body: string; points: string[]; where: string };

export const lab: LabExhibit[] = [
  {
    id: "agent", name: "Tool-using agents",
    body: "An agent is a loop: read the request, pick a tool, look at what came back, decide again. The engineering is in the edges: which tools it may call, how many times, and what happens when it's wrong.",
    points: ["The model chooses the tools; the server decides which ones exist.", "Every run has a call budget, and the server caps how many run at once.", "The answer is checked against tool results before anyone sees it."],
    where: "TasteTrip, built for the Qloo Agentic Hackathon.",
  },
  {
    id: "mcp", name: "MCP & tool calling",
    body: "The Model Context Protocol gives an agent one standard socket for many tools. Swap the tool and the agent's loop stays the same.",
    points: ["Node.js and Express backend with a Gemini function-calling loop.", "Qloo's MCP server attached over stdio, limited to read-only workflows.", "Tool calls streamed to the browser as they happen."],
    where: "TasteTrip. The source is public on GitHub.",
  },
  {
    id: "voice", name: "AI voice agents",
    body: "A voice agent is three systems pretending to be one: speech-to-text, a model holding the conversation, and text-to-speech.",
    points: ["Speech-to-text and text-to-speech around an LLM.", "Prompt design and conversation context.", "Built with the OpenAI and Gemini APIs."],
    where: "Elevatech Solutions.",
  },
  {
    id: "models", name: "OpenAI & Gemini",
    body: "Two providers, one product. The model is a part you should be able to change, so the application around it owns the prompts, the limits and the fallbacks.",
    points: ["LLM integrations with the OpenAI and Google Gemini APIs.", "SaveNest falls back to offline insights when the cloud AI is unavailable.", "The assistant on this site runs on the OpenAI API."],
    where: "Elevatech Solutions, TasteTrip and this site.",
  },
  {
    id: "chat", name: "Conversational AI",
    body: "Good chat products finish something. The conversation collects what's needed, asks only for what's missing, then hands over to a real action.",
    points: ["VertexAI-Chat: explore services, start a project or book a meeting in one conversation.", "The assistant on this site can collect a meeting request and email it to me."],
    where: "VertexAI-Chat on Google Play, and the chat button on this page.",
  },
  {
    id: "bench", name: "AI product engineering",
    body: "Shipping AI means measuring it. At Mercor I spent months grading model output; now I build the checks into the product.",
    points: ["Prompts and evaluation pipelines for code generation.", "TasteTrip labels any stop it can't match to a tool result as “Not verified”.", "Pip Talk checks speech on the phone, offline, so a child's voice never leaves it."],
    where: "Mercor Intelligence, TasteTrip, Pip Talk.",
  },
];

/**
 * The simulated run in the agent chapter. It mirrors the real TasteTrip flow (tool names, grounding check),
 * but nothing here calls a model: the steps and their results are scripted, and labelled as such in the UI.
 */
export const agentRun = {
  request: "Two days in Lisbon. I love Khruangbin, ramen and record stores.",
  steps: [
    { id: "request", station: "Request", log: "Request received", detail: "Two days in Lisbon. I love Khruangbin, ramen and record stores." },
    { id: "think", station: "Model", log: "Model plans the run", detail: "Taste words need tags first, then places that match them." },
    { id: "tags", station: "Tool", log: "qloo_find_tags", detail: "“ramen”, “record store” → 2 tags" },
    { id: "places", station: "Tool", log: "qloo_recommend", detail: "Lisbon, places, 2 tags + 1 artist → 9 candidates" },
    { id: "check", station: "Check", log: "Grounding check", detail: "Every stop in the plan is matched against the tool results. 7 of 8 match, 1 is labelled “Not verified”." },
    { id: "result", station: "Result", log: "Itinerary returned", detail: "2 days, 8 stops, each with its evidence attached." },
  ],
} as const;
