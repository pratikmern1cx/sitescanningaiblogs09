-- TABLES: sites and blogs
-- Purpose: Sites management and their generated blog posts

-- 1. SITES TABLE
CREATE TABLE IF NOT EXISTS public.sites (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    url TEXT UNIQUE NOT NULL,
    schedule_interval INTEGER DEFAULT 24, -- in hours
    last_run TIMESTAMPTZ,
    status TEXT DEFAULT 'active', -- active, paused, error
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. MIGRATION: Add site_id to existing blogs table if missing
-- Run this block to ensure existing tables are updated correctly
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='blogs' AND column_name='site_id') THEN
        ALTER TABLE public.blogs ADD COLUMN site_id UUID REFERENCES public.sites(id) ON DELETE CASCADE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='blogs' AND column_name='feature_image') THEN
        ALTER TABLE public.blogs ADD COLUMN feature_image TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='blogs' AND column_name='blog_images') THEN
        ALTER TABLE public.blogs ADD COLUMN blog_images TEXT[];
    END IF;
END $$;

-- 3. BLOGS TABLE (Base Schema)
CREATE TABLE IF NOT EXISTS public.blogs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    site_id UUID REFERENCES public.sites(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    summary TEXT,
    tags TEXT[],
    source_url TEXT NOT NULL,
    feature_image TEXT,
    blog_images TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. INDEXES
CREATE INDEX IF NOT EXISTS idx_blogs_site_id ON public.blogs(site_id);
CREATE INDEX IF NOT EXISTS idx_blogs_source_url ON public.blogs(source_url);

-- 5. SETTINGS
CREATE TABLE IF NOT EXISTS public.settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    groq_api_key TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
