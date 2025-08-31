'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Plus, ArrowLeft, Trash2, Edit3, Play, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ImageUpload } from '@/components/ui/image-upload'
import { supabase } from '@/lib/supabase'
import { deleteImage } from '@/lib/imageUtils'

export default function SetPage() {
  const params = useParams()
  const router = useRouter()
  const setId = params.id

  const [set, setSet] = useState(null)
  const [flashcards, setFlashcards] = useState([])
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingCard, setEditingCard] = useState(null)
  const [newCardFront, setNewCardFront] = useState('')
  const [newCardBack, setNewCardBack] = useState('')
  const [newCardImage, setNewCardImage] = useState('')
  const [loading, setLoading] = useState(true)
  const [flippedCards, setFlippedCards] = useState(new Set())

  useEffect(() => {
    if (setId) {
      fetchSetAndCards()
    }
  }, [setId])

  const fetchSetAndCards = async () => {
    try {
      // Fetch set details
      const { data: setData, error: setError } = await supabase
        .from('sets')
        .select('*')
        .eq('id', setId)
        .single()

      if (setError) throw setError
      setSet(setData)

      // Fetch flashcards
      const { data: cardsData, error: cardsError } = await supabase
        .from('flashcards')
        .select('id, set_id, front, back, back_image_url, created_at, updated_at')
        .eq('set_id', setId)
        .order('created_at', { ascending: false })

      if (cardsError) throw cardsError
      setFlashcards(cardsData || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const createFlashcard = async () => {
    if (!newCardFront.trim() || !newCardBack.trim()) return

    try {
      const { data, error } = await supabase
        .from('flashcards')
        .insert([
          {
            set_id: setId,
            front: newCardFront.trim(),
            back: newCardBack.trim(),
            back_image_url: newCardImage || null
          }
        ])
        .select()

      if (error) throw error

      setNewCardFront('')
      setNewCardBack('')
      setNewCardImage('')
      setIsCreateDialogOpen(false)
      fetchSetAndCards()
    } catch (error) {
      console.error('Error creating flashcard:', error)
    }
  }

  const updateFlashcard = async () => {
    if (!editingCard || !newCardFront.trim() || !newCardBack.trim()) return

    try {
      const { error } = await supabase
        .from('flashcards')
        .update({
          front: newCardFront.trim(),
          back: newCardBack.trim(),
          back_image_url: newCardImage || null
        })
        .eq('id', editingCard.id)

      if (error) throw error

      setNewCardFront('')
      setNewCardBack('')
      setNewCardImage('')
      setIsEditDialogOpen(false)
      setEditingCard(null)
      fetchSetAndCards()
    } catch (error) {
      console.error('Error updating flashcard:', error)
    }
  }

  const deleteFlashcard = async (cardId) => {
    if (!confirm('Are you sure you want to delete this flashcard?')) return

    try {
      // First, get the flashcard to check if it has an image
      const { data: flashcard, error: fetchError } = await supabase
        .from('flashcards')
        .select('back_image_url')
        .eq('id', cardId)
        .single()

      if (fetchError) throw fetchError

      // Delete image from storage if it exists
      if (flashcard?.back_image_url) {
        await deleteImage(flashcard.back_image_url)
      }

      // Delete the flashcard from database
      const { error } = await supabase
        .from('flashcards')
        .delete()
        .eq('id', cardId)

      if (error) throw error
      fetchSetAndCards()
    } catch (error) {
      console.error('Error deleting flashcard:', error)
    }
  }

  const openEditDialog = (card) => {
    setEditingCard(card)
    setNewCardFront(card.front)
    setNewCardBack(card.back)
    setNewCardImage(card.back_image_url || '')
    setIsEditDialogOpen(true)
  }

  const toggleCardFlip = (cardId) => {
    const newFlipped = new Set(flippedCards)
    if (newFlipped.has(cardId)) {
      newFlipped.delete(cardId)
    } else {
      newFlipped.add(cardId)
    }
    setFlippedCards(newFlipped)
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-lg text-muted-foreground">Loading...</div>
        </div>
      </div>
    )
  }

  if (!set) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Set not found</h3>
          <Button onClick={() => router.push('/')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Sets
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => router.push('/')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">{set.name}</h1>
            <p className="text-gray-600">
              {flashcards.length} card{flashcards.length !== 1 ? 's' : ''}
              {set.description && ` • ${set.description}`}
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          {flashcards.length > 0 && (
            <Button onClick={() => router.push(`/sets/${setId}/study`)}>
              <Play className="h-4 w-4 mr-2" />
              Study Mode
            </Button>
          )}
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Card
          </Button>
        </div>
      </div>

      {/* Flashcards Grid */}
      {flashcards.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📚</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No flashcards yet</h3>
          <p className="text-gray-600 mb-6">Add your first flashcard to start building this set!</p>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Card
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {flashcards.map((card) => (
            <Card 
              key={card.id} 
              className="hover:shadow-lg transition-all cursor-pointer min-h-[200px] relative"
              onClick={() => toggleCardFlip(card.id)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="text-xs text-muted-foreground">
                      {flippedCards.has(card.id) ? 'Back' : 'Front'}
                    </div>
                    <RotateCcw className="h-3 w-3 text-muted-foreground" />
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation()
                        openEditDialog(card)
                      }}
                      className="h-8 w-8"
                    >
                      <Edit3 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteFlashcard(card.id)
                      }}
                      className="h-8 w-8 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  {flippedCards.has(card.id) ? (
                    <div className="space-y-3">
                      {card.back_image_url && (
                        <img 
                          src={card.back_image_url} 
                          alt="Card back image" 
                          className="max-w-full h-auto max-h-32 rounded mx-auto"
                        />
                      )}
                      <p className="text-lg leading-relaxed">{card.back}</p>
                    </div>
                  ) : (
                    <p className="text-lg leading-relaxed">{card.front}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Flashcard Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Flashcard</DialogTitle>
            <DialogDescription>
              Create a new flashcard for the "{set.name}" set.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Front (Question/Term)</label>
              <Textarea
                placeholder="Enter the question or term..."
                value={newCardFront}
                onChange={(e) => setNewCardFront(e.target.value)}
                rows={3}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Back (Answer/Definition)</label>
              <Textarea
                placeholder="Enter the answer or definition..."
                value={newCardBack}
                onChange={(e) => setNewCardBack(e.target.value)}
                rows={3}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Back Image (Optional)</label>
              <ImageUpload
                currentImage={newCardImage}
                onImageUpload={setNewCardImage}
                onImageRemove={() => setNewCardImage('')}
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button 
                onClick={createFlashcard} 
                disabled={!newCardFront.trim() || !newCardBack.trim()} 
                className="flex-1"
              >
                Add Card
              </Button>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Flashcard Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Flashcard</DialogTitle>
            <DialogDescription>
              Update the content of this flashcard.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Front (Question/Term)</label>
              <Textarea
                placeholder="Enter the question or term..."
                value={newCardFront}
                onChange={(e) => setNewCardFront(e.target.value)}
                rows={3}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Back (Answer/Definition)</label>
              <Textarea
                placeholder="Enter the answer or definition..."
                value={newCardBack}
                onChange={(e) => setNewCardBack(e.target.value)}
                rows={3}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Back Image (Optional)</label>
              <ImageUpload
                currentImage={newCardImage}
                onImageUpload={setNewCardImage}
                onImageRemove={() => setNewCardImage('')}
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button 
                onClick={updateFlashcard} 
                disabled={!newCardFront.trim() || !newCardBack.trim()} 
                className="flex-1"
              >
                Update Card
              </Button>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
