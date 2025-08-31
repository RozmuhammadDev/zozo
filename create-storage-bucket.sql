-- Create storage bucket for flashcard images
-- Run this in your Supabase SQL Editor

-- Create the storage bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES ('flashcard-images', 'flashcard-images', true);

-- Set up RLS policies for the bucket
CREATE POLICY "Public Access" ON storage.objects 
FOR SELECT USING (bucket_id = 'flashcard-images');

CREATE POLICY "Allow uploads" ON storage.objects 
FOR INSERT WITH CHECK (bucket_id = 'flashcard-images');

CREATE POLICY "Allow updates" ON storage.objects 
FOR UPDATE WITH CHECK (bucket_id = 'flashcard-images');

CREATE POLICY "Allow deletes" ON storage.objects 
FOR DELETE USING (bucket_id = 'flashcard-images');
