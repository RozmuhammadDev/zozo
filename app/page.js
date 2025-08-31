'use client'

import { useState, useEffect } from 'react'
import { Plus, BookOpen, Trash2, Edit, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { supabase } from '@/lib/supabase'
import { deleteMultipleImages } from '@/lib/imageUtils'

export default function Home() {
  const [sets, setSets] = useState([])
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [newSetName, setNewSetName] = useState('')
  const [newSetDescription, setNewSetDescription] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSets()
  }, [])

  const fetchSets = async () => {
    try {
      const { data, error } = await supabase
        .from('sets')
        .select(`
          *,
          flashcards(count)
        `)
        .order('created_at', { ascending: false })

      if (error) throw error
      setSets(data || [])
    } catch (error) {
      console.error('Error fetching sets:', error)
    } finally {
      setLoading(false)
    }
  }

  const createSet = async () => {
    if (!newSetName.trim()) return

    try {
      const { data, error } = await supabase
        .from('sets')
        .insert([
          {
            name: newSetName.trim(),
            description: newSetDescription.trim()
          }
        ])
        .select()

      if (error) throw error

      setNewSetName('')
      setNewSetDescription('')
      setIsCreateDialogOpen(false)
      fetchSets()
    } catch (error) {
      console.error('Error creating set:', error)
    }
  }

  const deleteSet = async (setId) => {
    if (!confirm('Are you sure you want to delete this set? This will also delete all flashcards and images in it.')) {
      return
    }

    try {
      // First, get all flashcards with images to delete from storage
      const { data: flashcards, error: fetchError } = await supabase
        .from('flashcards')
        .select('back_image_url')
        .eq('set_id', setId)
        .not('back_image_url', 'is', null)

      if (fetchError) throw fetchError

      // Delete images from storage
      if (flashcards && flashcards.length > 0) {
        const imageUrls = flashcards.map(card => card.back_image_url)
        await deleteMultipleImages(imageUrls)
      }

      // Delete the set (flashcards will be deleted automatically due to CASCADE)
      const { error } = await supabase
        .from('sets')
        .delete()
        .eq('id', setId)

      if (error) throw error
      fetchSets()
    } catch (error) {
      console.error('Error deleting set:', error)
    }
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

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Flashcard Sets</h1>
          <p className="text-gray-600">Organize your learning with flashcard sets</p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Create New Set
        </Button>
      </div>

      {/* Sets Grid */}
      {sets.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No flashcard sets yet</h3>
          <p className="text-gray-600 mb-6">Create your first set to start learning!</p>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Your First Set
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sets.map((set) => (
            <Card key={set.id} className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-1">{set.name}</CardTitle>
                    <CardDescription className="text-sm">
                      {set.flashcards?.[0]?.count || 0} cards
                    </CardDescription>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation()
                        window.location.href = `/sets/${set.id}/study`
                      }}
                      className="h-8 w-8"
                    >
                      <Play className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteSet(set.id)
                      }}
                      className="h-8 w-8 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {set.description && (
                  <p className="text-sm text-gray-600 mb-3">{set.description}</p>
                )}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => window.location.href = `/sets/${set.id}`}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Manage Cards
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Set Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Flashcard Set</DialogTitle>
            <DialogDescription>
              Give your flashcard set a name and optional description.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Set Name</label>
              <Input
                placeholder="e.g., Spanish Vocabulary, Biology Terms..."
                value={newSetName}
                onChange={(e) => setNewSetName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && createSet()}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Description (Optional)</label>
              <Textarea
                placeholder="Brief description of what this set covers..."
                value={newSetDescription}
                onChange={(e) => setNewSetDescription(e.target.value)}
                rows={3}
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button onClick={createSet} disabled={!newSetName.trim()} className="flex-1">
                Create Set
              </Button>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
