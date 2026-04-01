/**
 * Extracts and cleans website content.
 * Note: Direct scraping from client-side usually fails due to CORS.
 * In a real production environment, this should be handled by a backend or a service like Jina Reader.
 */

export async function fetchWebsiteContent(url: string): Promise<string> {
    try {
        // Use a CORS-friendly reader service like r.jina.ai (free tier available)
        const response = await fetch(`https://r.jina.ai/${url}`);
        
        if (!response.ok) {
            throw new Error(`Failed to fetch content from ${url}`);
        }

        const text = await response.text();
        return cleanContent(text);
    } catch (error) {
        console.error("Scraping error:", error);
        throw error;
    }
}

function cleanContent(text: string): string {
    // Basic cleaning logic
    let cleaned = text
        .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, "")
        .replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gim, "")
        .replace(/(<([^>]+)>)/gi, "") // Basic HTML tag removal
        .replace(/\s+/g, " ") // Collapse whitespace
        .trim();

    // Return the first 5000 characters if it's too large to stay within context limits
    return cleaned.slice(0, 8000);
}
