# 🤖 AI Blogger Automation Agent

An advanced React/Vite automation agent that scans websites, extracts meaningful content, and generates SEO-optimized, human-like blog posts using the **Groq SDK** and **Supabase**.

## 🚀 Getting Started

### 1. Prerequisite API Keys
- [**Groq API Key**](https://console.groq.com/keys)
- [**Supabase URL & Anon Key**](https://supabase.com/)

### 2. Environment Setup
Create a `.env` file in the root directory (refer to `.env.example`):
```bash
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GROQ_API_KEY=your_groq_api_key
VITE_FREEPIK_API_KEY=your_freepik_api_key  # Optional: For AI-generated feature images
```

**Note about Images:**
- Feature images are automatically generated using [Freepik AI API](https://www.freepik.com/api)
- If `VITE_FREEPIK_API_KEY` is not set, blogs will be created without images
- Images are generated asynchronously and may take 10-30 seconds per blog
- Check browser console (F12) for image generation status

### 3. Database Schema
Run the provided SQL script in your Supabase SQL Editor:
- [supabase_schema.sql](./supabase_schema.sql)

### 4. Install & Run
```bash
npm install
npm run dev
```

## 🧩 System Workflow

1. **Scan URL**: Scrapes content via Jina Reader (CORS-friendly).
2. **Clean & Prepare**: Removes junk, collapses whitespace, focuses on main headers/body.
3. **AI Generation**: Powered by `llama-3.3-70b-versatile` (via Groq) to ensure human-like tone, 800-1500 words.
4. **Duplicate Prevention**: Checks Supabase before generating to save credits.
5. **Human-like Tone**: Advanced prompts eliminate typical AI patterns ("In conclusion", etc.) and focus on value-added unique insights.

## 🎨 Premium Features
- **AI-Generated Images**: Automatic feature image and content visuals via Freepik AI
- **Glassmorphic UI**: High-end aesthetic with blur effects and smooth gradients
- **Micro-animations**: Subtle hover states and fade-in transitions
- **Dark Mode First**: Sleek, modern interface tailored for premium productivity
- **Fully Responsive**: Works on all screen sizes
- **Image Loading States**: Shimmer effects and graceful fallbacks for missing images

## 🔗 Integration Notes
- **AI Model**: Groq llama-3.3-70b/llama-3.1-8b models for ultra-fast, high-quality responses.
- **Database**: Supabase PostgreSQL for persistent storage and scalability.
- **Scraper**: Integrates with [r.jina.ai](https://r.jina.ai/) for seamless web extraction.
