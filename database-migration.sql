-- Migration to add image support to existing flashcards table
-- Run this if you already have data in your flashcards table

ALTER TABLE flashcards ADD COLUMN back_image_url TEXT;
