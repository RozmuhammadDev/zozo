import * as React from "react"
import { Upload, X, Image as ImageIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { uploadImage, handlePasteImage, generateFileName, fileToBase64 } from "@/lib/imageUtils"

const ImageUpload = React.forwardRef(({ 
  className, 
  onImageUpload, 
  currentImage, 
  onImageRemove,
  ...props 
}, ref) => {
  const [isDragging, setIsDragging] = React.useState(false)
  const [isUploading, setIsUploading] = React.useState(false)
  const [preview, setPreview] = React.useState(currentImage || null)
  const fileInputRef = React.useRef(null)

  React.useEffect(() => {
    setPreview(currentImage || null)
  }, [currentImage])

  const handleFileUpload = async (file) => {
    if (!file || !file.type.startsWith('image/')) {
      alert('Please select a valid image file')
      return
    }

    setIsUploading(true)
    try {
      // Create preview first
      const previewUrl = await fileToBase64(file)
      setPreview(previewUrl)

      // Upload to Supabase
      const fileName = generateFileName(file.name)
      console.log('Uploading file:', fileName)
      
      const publicUrl = await uploadImage(file, fileName)
      console.log('Upload successful, URL:', publicUrl)
      
      // Verify the URL is valid
      if (!publicUrl || !publicUrl.includes('supabase')) {
        throw new Error('Invalid upload URL received')
      }
      
      onImageUpload?.(publicUrl)
    } catch (error) {
      console.error('Error uploading image:', error)
      alert(`Upload failed: ${error.message}`)
      setPreview(null)
    } finally {
      setIsUploading(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const files = Array.from(e.dataTransfer.files)
    if (files[0]) {
      handleFileUpload(files[0])
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handlePaste = (e) => {
    handlePasteImage(e, handleFileUpload)
  }

  const handleRemove = () => {
    setPreview(null)
    onImageRemove?.()
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  React.useEffect(() => {
    document.addEventListener('paste', handlePaste)
    return () => document.removeEventListener('paste', handlePaste)
  }, [])

  return (
    <div className={cn("space-y-4", className)} {...props} ref={ref}>
      {preview ? (
        <div className="relative">
          <img 
            src={preview} 
            alt="Uploaded image" 
            className="max-w-full h-auto max-h-64 rounded-lg border"
          />
          <Button
            type="button"
            variant="destructive"
            size="icon"
            className="absolute top-2 right-2 h-8 w-8"
            onClick={handleRemove}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div
          className={cn(
            "border-2 border-dashed rounded-lg p-6 text-center transition-colors",
            isDragging ? "border-primary bg-primary/5" : "border-gray-300",
            isUploading && "opacity-50"
          )}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
            className="hidden"
          />
          
          <div className="space-y-4">
            <ImageIcon className="h-12 w-12 mx-auto text-gray-400" />
            <div>
              <p className="text-sm text-gray-600 mb-2">
                {isUploading ? 'Uploading...' : 'Add an image to the back of this card'}
              </p>
              <div className="space-y-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Choose File
                </Button>
                <p className="text-xs text-gray-500">
                  Or drag & drop, or press Ctrl+V to paste from clipboard
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
})

ImageUpload.displayName = "ImageUpload"

export { ImageUpload }
