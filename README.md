# 🍳 FridgeChef – AI Recipe Generator

A Gen AI mini project. Type the ingredients you have, choose a diet and a time limit, and the AI suggests **3 recipes** with ingredients, step-by-step method, cooking time, difficulty and calories.

- **LLM:** OpenAI GPT-OSS 120B (`openai/gpt-oss-120b`), changeable with the optional `GROQ_MODEL` environment variable
- **API:** [Groq](https://console.groq.com) (very fast inference, free tier)
- **Frontend:** plain HTML + CSS + JavaScript (no framework, no build step)
- **Backend:** one serverless function (`api/recipe.js`) that keeps the API key secret and asks the model for structured JSON
- **Hosting:** Vercel

## Project structure

```
fridgechef/
├── index.html       # landing page + app UI
├── api/recipe.js    # serverless function that calls Groq
├── package.json
├── .env.example
└── README.md
```

## Run locally

1. Get a free API key at https://console.groq.com/keys
2. Install the Vercel CLI: `npm i -g vercel`
3. In this folder run `vercel dev`
4. Add your key as an environment variable named `GROQ_API_KEY` (use `.env.example` as a template, save it as `.env`)
5. Open http://localhost:3000

## Deploy (free) on Vercel

1. Push this folder to a GitHub repository.
2. Go to https://vercel.com → **Add New → Project** → import the repository.
3. Under **Environment Variables** add key `GROQ_API_KEY` with your Groq key as the value.
4. Click **Deploy** to get a live link like `https://your-project.vercel.app`.

## How it works

1. The browser sends `{ ingredients, diet, time }` to `/api/recipe`.
2. The serverless function validates the input, builds a prompt and calls the Groq chat completions API in JSON mode.
3. The 3 recipes are returned and shown as colourful cards.

## Disclaimer

AI-generated recipes can contain mistakes. Check allergies, food safety and cooking times yourself.

## License

MIT
