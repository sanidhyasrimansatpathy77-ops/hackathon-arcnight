const AI_PROVIDER = process.env.AI_PROVIDER || "openrouter";

async function callAI(prompt, systemPrompt = "") {
  if (AI_PROVIDER === "openrouter") {
    return callOpenRouter(prompt, systemPrompt);
  }
  if (AI_PROVIDER === "gemma") {
    return callGemma(prompt, systemPrompt);
  }
  return callOpenAI(prompt, systemPrompt);
}

async function callOpenRouter(prompt, systemPrompt) {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "HTTP-Referer": "http://localhost:3000",
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || "deepseek/deepseek-chat",
      messages: [
        ...(systemPrompt ? [{ role: "system", content: systemPrompt }] : []),
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
    }),
  });
  const data = await res.json();
  return data.choices?.[0]?.message?.content || "";
}

async function callOpenAI(prompt, systemPrompt) {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        ...(systemPrompt ? [{ role: "system", content: systemPrompt }] : []),
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
    }),
  });
  const data = await res.json();
  return data.choices?.[0]?.message?.content || "";
}

async function callGemma(prompt, systemPrompt) {
  const fullPrompt = systemPrompt
    ? `${systemPrompt}\n\n${prompt}`
    : prompt;
  const res = await fetch(process.env.GEMMA_API_URL || "http://localhost:11434/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gemma2:2b",
      prompt: fullPrompt,
      stream: false,
    }),
  });
  const data = await res.json();
  return data.response || "";
}

function parseJSON(text) {
  try {
    const json = text.match(/```(?:json)?\s*([\s\S]*?)```/)?.[1] || text;
    return JSON.parse(json.trim().replace(/^```|```$/g, ""));
  } catch {
    return null;
  }
}

export async function generateSummary(content) {
  const prompt = `Summarize the following notes in 3-5 paragraphs:\n\n${content.slice(0, 8000)}`;
  return callAI(prompt, "You are a helpful tutor. Provide clear, concise summaries.");
}

export async function generateQuiz(content, questionCount = 5) {
  const prompt = `Create a quiz with ${questionCount} multiple-choice questions based on this content:\n\n${content.slice(0, 6000)}\n\nReturn JSON: { "title": string, "questions": [{ "question": string, "options": string[], "answer": string }] }`;

  const systemPrompt = "You are a quiz generator. Return ONLY valid JSON matching the schema.";
  const raw = await callAI(prompt, systemPrompt);
  return (
    parseJSON(raw) || {
      title: "Quiz",
      questions: [{ question: "Failed to generate", options: ["A", "B", "C", "D"], answer: "A" }],
    }
  );
}

export async function generateFlashcards(content, count = 10) {
  const prompt = `Create ${count} flashcards based on this content:\n\n${content.slice(0, 6000)}\n\nReturn JSON array: [{ "front": string, "back": string }]`;

  const raw = await callAI(prompt, "You are a flashcard creator. Return ONLY valid JSON array.");
  return (
    parseJSON(raw) || [
      { front: "Front", back: "Back" },
    ]
  );
}

export async function generateLearningPath(weakTopics) {
  const prompt = `Based on these weak areas: ${weakTopics.join(", ") || "no data yet"}\n\nSuggest a personalized learning path. Return JSON: { "topics": string, "analysis": string }`;

  const raw = await callAI(prompt, "You are a learning path advisor. Return ONLY valid JSON.");
  return (
    parseJSON(raw) || {
      topics: "General review of all topics",
      analysis: "Start with foundational concepts and build up gradually.",
    }
  );
}

export async function chatWithNotes(message, context) {
  const systemPrompt = context
    ? `You are a tutor. Use the following notes to answer questions:\n\n${context.slice(0, 8000)}`
    : "You are a helpful tutor.";
  return callAI(message, systemPrompt);
}
