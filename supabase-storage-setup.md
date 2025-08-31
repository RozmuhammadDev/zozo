# Supabase Storage Setup for Images

To enable image uploads, you need to set up a storage bucket in Supabase:

## Steps:

1. **Go to your Supabase project dashboard**
2. **Navigate to Storage** in the left sidebar
3. **Create a new bucket**:
   - Name: `flashcard-images`
   - Set as Public: ✅ (checked)
   - File size limit: 50MB (or your preference)
   - Allowed MIME types: `image/*`

4. **Set up RLS policies** (if needed):
   ```sql
   -- Allow public access to read images
   CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'flashcard-images');
   
   -- Allow authenticated users to upload images
   CREATE POLICY "Allow uploads" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'flashcard-images');
   ```

5. **Alternative: Use the SQL Editor** to create the bucket:
   ```sql
   INSERT INTO storage.buckets (id, name, public) VALUES ('flashcard-images', 'flashcard-images', true);
   ```

Once this is set up, the image upload functionality will work properly!
