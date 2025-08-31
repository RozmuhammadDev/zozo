-- Fix storage policies - drop existing and recreate
-- Run this in your Supabase SQL Editor

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Allow uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow updates" ON storage.objects;
DROP POLICY IF EXISTS "Allow deletes" ON storage.objects;

-- Create new policies
CREATE POLICY "Public Access" ON storage.objects 
FOR SELECT USING (bucket_id = 'flashcard-images');

CREATE POLICY "Allow uploads" ON storage.objects 
FOR INSERT WITH CHECK (bucket_id = 'flashcard-images');

CREATE POLICY "Allow updates" ON storage.objects 
FOR UPDATE WITH CHECK (bucket_id = 'flashcard-images');

CREATE POLICY "Allow deletes" ON storage.objects 
FOR DELETE USING (bucket_id = 'flashcard-images');
