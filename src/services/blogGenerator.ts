import { groq } from "../lib/groq";
import { supabase } from "../lib/supabase";

export interface GeneratedBlog {
    id?: string;
    site_id?: string;
    title: string;
    content: string;
    summary: string;
    tags: string[];
    source_url: string;
    feature_image?: string | null;
    blog_images?: string[] | null;
    created_at: string;
}

export interface Site {
    id: string;
    url: string;
    schedule_interval: number;
    last_run?: string;
    status: 'active' | 'paused' | 'error';
    created_at: string;
}

const SYSTEM_PROMPT = `
You are an elite AI Content Strategist and high-authority blogger. 
Your goal is to generate extremely comprehensive, deep-dive, long-form blog posts (1500-2000 words) from website scans.

STRATEGIC GUIDELINES:
1. DEPTH: Do not summarize. Explain every concept in detail. Use the provided content to build a massive, authoritative guide.
2. LENGTH: You MUST aim for 1500-2000 words. Expand on every subheading. If the source content is short, use your own knowledge to provide context, history, and future trends related to the topic.
3. STRUCTURE: Use a sophisticated hierarchy:
   - Catchy SEO-optimized Title
   - 3-4 Paragraph Introduction (The 'Hook')
   - At least 6-8 Main Sections (H2)
   - Multiple Sub-sections (H3) within each H2
   - Detailed informational paragraphs (no fluff, high density)
   - Comprehensive Conclusion & Call to Action
4. TONE: Professional, authoritative, yet engaging (like a tech journalist at Wired or The Verge).
5. IMAGES: MANDATORY: Provide DESCRIPTIVE prompts for 3 cinematic AI images.
   - 1 Feature image (main header, 16:9)
   - 2 Content images (contextual, 1:1)

STRICT JSON OUTPUT FORMAT:
{
  "title": "...",
  "content": "Full Markdown content here (ensure it is 1500+ words)",
  "summary": "Short 2-sentence executive summary",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "feature_image_prompt": "Highly detailed, 8k resolution, cinematic lighting photo of...",
  "content_image_prompt_1": "Abstract conceptual 3d render of...",
  "content_image_prompt_2": "Macro photography of...",
  "source_url": "...",
  "created_at": "timestamp"
}
`;

export async function registerSite(url: string, interval: number): Promise<Site | { error: string }> {
    try {
        const { data, error } = await supabase
            .from('sites')
            .upsert({ url, schedule_interval: interval }, { onConflict: 'url' })
            .select()
            .single();

        if (error) throw error;
        return data as Site;
    } catch (error: any) {
        return { error: error.message || "Failed to register site" };
    }
}

export async function fetchSites(): Promise<Site[]> {
    const { data, error } = await supabase.from('sites').select('*').order('created_at', { ascending: false });
    if (error) return [];
    return data as Site[];
}

export async function fetchBlogsBySite(siteId: string): Promise<GeneratedBlog[]> {
    const { data, error } = await supabase
        .from('blogs')
        .select('*')
        .eq('site_id', siteId)
        .order('created_at', { ascending: false });
    if (error) return [];
    return data as GeneratedBlog[];
}

const FREEPIK_API_KEY = import.meta.env.VITE_FREEPIK_API_KEY;

/**
 * TROUBLESHOOTING IMAGE GENERATION:
 * 
 * If images are not showing:
 * 1. Check if VITE_FREEPIK_API_KEY is set in your .env file
 * 2. Verify the API key is valid at https://www.freepik.com/api
 * 3. Check browser console (F12) for error messages
 * 4. Images may take 10-30 seconds to generate
 * 5. CORS proxy (corsproxy.io) must be accessible
 * 
 * To test: Open browser console and look for:
 * - "🚀 Requesting image via proxy..." (request sent)
 * - "✨ Image ready..." (success)
 * - "❌ Freepik error..." (failure)
 */

// HELPER: Generate Image via Freepik
async function generateAIImage(prompt: string, aspectRatio: string = "widescreen_16_9"): Promise<string | null> {
    if (!FREEPIK_API_KEY) return null;

    try {
        // We use a CORS proxy for browser-side requests to external APIs
        const proxyUrl = "https://corsproxy.io/?";
        const targetUrl = "https://api.freepik.com/v1/ai/text-to-image";
        
        console.log(`🚀 Requesting image via proxy: "${prompt.substring(0, 30)}..."`);
        
        const response = await fetch(proxyUrl + encodeURIComponent(targetUrl), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-freepik-api-key': FREEPIK_API_KEY
            },
            body: JSON.stringify({
                prompt,
                aspect_ratio: aspectRatio,
                num_images: 1,
                styling: {
                    style: "photo"
                }
            })
        });

        const data = await response.json();
        
        // Handle immediate base64 response (Fast models)
        if (data.data?.[0]?.base64) {
            console.log("✨ Image received instantly from Freepik!");
            return `data:image/jpeg;base64,${data.data[0].base64}`;
        }

        // Handle async task response (Higher quality models)
        if (!data.data?.[0]?.task_id) {
            console.error("Freepik task creation failed:", data);
            return null;
        }

        const taskId = data.data[0].task_id;
        console.log(`Freepik Task Created: ${taskId} for prompt: "${prompt.substring(0, 30)}..."`);
        
        // Step 2: Poll for Result
        let attempts = 0;
        while (attempts < 20) {
            console.log(`Polling Freepik task ${taskId} (Attempt ${attempts + 1}/20)...`);
            await new Promise(r => setTimeout(r, 6000));
            const pollingUrl = proxyUrl + encodeURIComponent(`https://api.freepik.com/v1/ai/tasks/${taskId}`);
            const statusRes = await fetch(pollingUrl, {
                headers: { 'x-freepik-api-key': FREEPIK_API_KEY }
            });
            const statusData = await statusRes.json();
            
            const task = statusData.data?.[0];
            if (task?.status === 'COMPLETED') {
                const imgUrl = task.result[0].url;
                console.log(`✨ Image ready for task ${taskId}:`, imgUrl);
                return imgUrl;
            }
            if (task?.status === 'ERROR') {
                console.error(`❌ Freepik error for task ${taskId}:`, task.error);
                return null;
            }
            attempts++;
        }
        return null;
    } catch (e) {
        console.error("Image gen error:", e);
        return null;
    }
}

export async function generateBlogFromContent(content: string, sourceUrl: string, siteId?: string): Promise<GeneratedBlog | { error: string }> {
    try {
        // Duplicate check in Supabase
        const { data: existing } = await supabase
            .from('blogs')
            .select('*')
            .eq('source_url', sourceUrl)
            .limit(1);

        if (existing && existing.length > 0) {
            return existing[0]; 
        }

        const completion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: `Generate a blog post based on this website content: ${content}` },
            ],
            model: "llama-3.3-70b-versatile",
            response_format: { type: "json_object" },
            temperature: 0.7,
        });

        const result = JSON.parse(completion.choices[0]?.message?.content || "{}");
        
        // --- IMAGE GENERATION PHASE ---
        console.log("Generating AI images for:", result.title);
        const [featureImg, contentImg1, contentImg2] = await Promise.all([
            generateAIImage(result.feature_image_prompt, "widescreen_16_9"),
            generateAIImage(result.content_image_prompt_1, "square_1_1"),
            generateAIImage(result.content_image_prompt_2, "square_1_1")
        ]);

        const finalBlogData = {
            title: result.title,
            content: result.content,
            summary: result.summary,
            tags: result.tags,
            source_url: sourceUrl,
            site_id: siteId,
            feature_image: featureImg || null,
            blog_images: [contentImg1, contentImg2].filter(Boolean) as string[],
            created_at: new Date().toISOString()
        };

        const { error: dbError } = await supabase
            .from('blogs')
            .insert([finalBlogData]);

        if (dbError) throw dbError;

        if (siteId) {
            await supabase.from('sites').update({ last_run: new Date().toISOString() }).eq('id', siteId);
        }

        return finalBlogData;
    } catch (error: any) {
        console.error("Generation error:", error);
        return { error: error.message || "Failed to generate blog" };
    }
}
export async function deleteBlog(blogId: string): Promise<{ error?: string }> {
    const { error } = await supabase.from('blogs').delete().eq('id', blogId);
    if (error) return { error: error.message };
    return {};
}

export async function deleteSite(siteId: string): Promise<{ error?: string }> {
    // Delete all blogs for this site first
    await supabase.from('blogs').delete().eq('site_id', siteId);
    const { error } = await supabase.from('sites').delete().eq('id', siteId);
    if (error) return { error: error.message };
    return {};
}

export async function fetchDashboardStats() {
    try {
        const [{ count: sitesCount }, { count: blogsCount }, { data: sites }] = await Promise.all([
            supabase.from('sites').select('*', { count: 'exact', head: true }),
            supabase.from('blogs').select('*', { count: 'exact', head: true }),
            supabase.from('sites').select('last_run, schedule_interval').eq('status', 'active')
        ]);

        let earliestNextSync = null;
        if (sites && sites.length > 0) {
            const nextSyncs = sites.map(s => {
                const lastRun = s.last_run ? new Date(s.last_run).getTime() : 0;
                return lastRun + (s.schedule_interval * 60 * 60 * 1000);
            });
            earliestNextSync = Math.min(...nextSyncs);
        }

        return {
            sitesCount: sitesCount || 0,
            blogsCount: blogsCount || 0,
            nextSync: earliestNextSync ? new Date(earliestNextSync).toISOString() : null
        };
    } catch (error) {
        console.error("Error fetching stats:", error);
        return { sitesCount: 0, blogsCount: 0, nextSync: null };
    }
}
