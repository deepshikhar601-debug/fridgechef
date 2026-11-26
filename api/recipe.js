// Vercel serverless function: suggests recipes from the user's ingredients using Groq.
// The API key stays on the server and is never sent to the browser.

const DIETS = ["any", "vegetarian", "vegan", "high-protein", "low-carb"];
const TIMES = [15, 30, 60];

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  let { ingredients, diet, time } = req.body || {};

  ingredients = Array.isArray(ingredients)
    ? ingredients
        .filter((i) => typeof i === "string")
        .map((i) => i.trim().slice(0, 30))
        .filter(Boolean)
        .slice(0, 12)
    : [];
  time = Number(time);

  if (ingredients.length < 2) {
    return res.status(400).json({ error: "Add at least 2 ingredients." });
  }
  if (!DIETS.includes(diet)) diet = "any";
  if (!TIMES.includes(time)) time = 30;
  if (!process.env.GROQ_API_KEY) {
    return res.status(500).json({ error: "Server is missing GROQ_API_KEY." });
  }

  const system = `You are a friendly home-cooking chef. Reply with ONLY valid JSON in exactly this shape:
{
  "recipes": [
    {
      "name": "recipe name",
      "emoji": "one food emoji",
      "description": "one appetising sentence",
      "time": "e.g. 25 min",
      "difficulty": "Easy | Medium | Hard",
      "calories": "approx per serving, e.g. 450 kcal",
      "ingredients": ["quantity + ingredient", "..."],
      "steps": ["short clear step", "..."]
    }
  ]
}
Return exactly 3 different recipes. Mainly use the ingredients the user has; assume only basic pantry items (oil, salt, pepper, water, common spices) are also available. Respect the diet and the maximum cooking time. Keep steps short (4 to 7 steps).`;

  const user = `Ingredients I have: ${ingredients.join(", ")}
Diet: ${diet}
Maximum cooking time: ${time} minutes`;

  try {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        // Model can be changed from Vercel settings (GROQ_MODEL) without editing code.
        model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        temperature: 0.8,
        // gpt-oss is a reasoning model: keep thinking short so replies stay fast.
        reasoning_effort: "low",
        max_tokens: 4000,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });

    const data = await r.json();
    if (!r.ok) {
      return res.status(r.status).json({ error: data?.error?.message || "AI request failed." });
    }

    let out;
    try {
      out = JSON.parse(data.choices[0].message.content);
    } catch {
      return res.status(502).json({ error: "The AI returned an unexpected answer. Please try again." });
    }
    if (!out || !Array.isArray(out.recipes) || out.recipes.length === 0) {
      return res.status(502).json({ error: "The AI returned no recipes. Please try again." });
    }

    return res.status(200).json({ recipes: out.recipes.slice(0, 3) });
  } catch {
    return res.status(500).json({ error: "Could not reach the AI service." });
  }
}
