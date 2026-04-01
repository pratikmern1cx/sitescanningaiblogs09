import Groq from "groq-sdk";

const apiKey = import.meta.env.VITE_GROQ_API_KEY || '';

export const groq = new Groq({
    apiKey: apiKey,
    dangerouslyAllowBrowser: true, // Needed for Vite frontend integration
});
