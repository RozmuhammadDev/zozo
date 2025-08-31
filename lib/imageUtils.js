import { supabase } from './supabase'

// Convert file to base64
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result)
    reader.onerror = error => reject(error)
  })
}

// Upload image to Supabase Storage
export const uploadImage = async (file, fileName) => {
  try {
    // First, try to create the bucket if it doesn't exist
    const { data: buckets } = await supabase.storage.listBuckets()
    const bucketExists = buckets?.some(bucket => bucket.name === 'flashcard-images')
    
    if (!bucketExists) {
      const { error: bucketError } = await supabase.storage.createBucket('flashcard-images', {
        public: true,
        fileSizeLimit: 52428800, // 50MB
        allowedMimeTypes: ['image/*']
      })
      if (bucketError) {
        console.error('Error creating bucket:', bucketError)
        // Continue anyway, bucket might exist but not be visible
      }
    }

    const { data, error } = await supabase.storage
      .from('flashcard-images')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: true
      })

    if (error) {
      console.error('Upload error:', error)
      throw error
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('flashcard-images')
      .getPublicUrl(fileName)

    return publicUrl
  } catch (error) {
    console.error('Error uploading image:', error)
    throw error
  }
}

// Handle paste from clipboard
export const handlePasteImage = (event, callback) => {
  const items = event.clipboardData?.items
  if (!items) return

  for (let i = 0; i < items.length; i++) {
    const item = items[i]
    if (item.type.indexOf('image') !== -1) {
      const file = item.getAsFile()
      if (file) {
        callback(file)
        event.preventDefault()
        return true
      }
    }
  }
  return false
}

// Delete image from Supabase Storage
export const deleteImage = async (imageUrl) => {
  try {
    if (!imageUrl) return

    // Extract filename from URL
    const urlParts = imageUrl.split('/')
    const fileName = urlParts[urlParts.length - 1]

    const { error } = await supabase.storage
      .from('flashcard-images')
      .remove([fileName])

    if (error) {
      console.error('Error deleting image:', error)
    }
  } catch (error) {
    console.error('Error deleting image:', error)
  }
}

// Delete multiple images
export const deleteMultipleImages = async (imageUrls) => {
  try {
    const fileNames = imageUrls
      .filter(url => url) // Filter out null/empty URLs
      .map(url => {
        const urlParts = url.split('/')
        return urlParts[urlParts.length - 1]
      })

    if (fileNames.length === 0) return

    const { error } = await supabase.storage
      .from('flashcard-images')
      .remove(fileNames)

    if (error) {
      console.error('Error deleting multiple images:', error)
    }
  } catch (error) {
    console.error('Error deleting multiple images:', error)
  }
}

// Generate unique filename
export const generateFileName = (originalName = 'image') => {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2)
  const extension = originalName.split('.').pop() || 'png'
  return `${timestamp}-${random}.${extension}`
}
