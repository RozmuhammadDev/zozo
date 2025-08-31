'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, RotateCcw, ChevronLeft, ChevronRight, CheckCircle, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { supabase } from '@/lib/supabase'

export default function StudyPage() {
  const params = useParams()
  const router = useRouter()
  const setId = params.id

  const [set, setSet] = useState(null)
  const [flashcards, setFlashcards] = useState([])
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [loading, setLoading] = useState(true)
  const [studyStats, setStudyStats] = useState({
    correct: 0,
    incorrect: 0,
    total: 0
  })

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

      // Fetch flashcards and shuffle them
      const { data: cardsData, error: cardsError } = await supabase
        .from('flashcards')
        .select('id, set_id, front, back, back_image_url, created_at, updated_at')
        .eq('set_id', setId)

      if (cardsError) throw cardsError
      
      // Shuffle the cards for study mode
      const shuffledCards = [...(cardsData || [])].sort(() => Math.random() - 0.5)
      setFlashcards(shuffledCards)
      setStudyStats(prev => ({ ...prev, total: shuffledCards.length }))
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const flipCard = () => {
    setIsFlipped(!isFlipped)
  }

  const markAnswer = (isCorrect) => {
    setStudyStats(prev => ({
      ...prev,
      correct: prev.correct + (isCorrect ? 1 : 0),
      incorrect: prev.incorrect + (isCorrect ? 0 : 1)
    }))
    nextCard()
  }

  const nextCard = () => {
    if (currentCardIndex < flashcards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1)
      setIsFlipped(false)
    }
  }

  const previousCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1)
      setIsFlipped(false)
    }
  }

  const resetStudy = () => {
    setCurrentCardIndex(0)
    setIsFlipped(false)
    setStudyStats({ correct: 0, incorrect: 0, total: flashcards.length })
    // Shuffle cards again
    const shuffledCards = [...flashcards].sort(() => Math.random() - 0.5)
    setFlashcards(shuffledCards)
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

  if (!set || flashcards.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {!set ? 'Set not found' : 'No flashcards to study'}
          </h3>
          <p className="text-gray-600 mb-6">
            {!set ? 'The requested set could not be found.' : 'Add some flashcards to this set first.'}
          </p>
          <Button onClick={() => router.push(!set ? '/' : `/sets/${setId}`)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {!set ? 'Back to Sets' : 'Manage Cards'}
          </Button>
        </div>
      </div>
    )
  }

  const currentCard = flashcards[currentCardIndex]
  const isLastCard = currentCardIndex === flashcards.length - 1
  const progress = ((currentCardIndex + 1) / flashcards.length) * 100

  // Study completed
  if (studyStats.correct + studyStats.incorrect === flashcards.length) {
    const accuracy = Math.round((studyStats.correct / flashcards.length) * 100)
    
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <div className="mb-8">
            <Button variant="ghost" onClick={() => router.push(`/sets/${setId}`)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Set
            </Button>
          </div>
          
          <Card className="p-8">
            <CardHeader>
              <CardTitle className="text-3xl mb-4">Study Session Complete! 🎉</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-6xl mb-4">
                {accuracy >= 80 ? '🌟' : accuracy >= 60 ? '👍' : '💪'}
              </div>
              
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{studyStats.correct}</div>
                  <div className="text-sm text-green-600">Correct</div>
                </div>
                <div className="p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{studyStats.incorrect}</div>
                  <div className="text-sm text-red-600">Incorrect</div>
                </div>
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{accuracy}%</div>
                  <div className="text-sm text-blue-600">Accuracy</div>
                </div>
              </div>

              <div className="flex gap-4 justify-center">
                <Button onClick={resetStudy} className="flex-1 max-w-xs">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Study Again
                </Button>
                <Button variant="outline" onClick={() => router.push(`/sets/${setId}`)}>
                  Manage Cards
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" onClick={() => router.push(`/sets/${setId}`)}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Set
        </Button>
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">{set.name}</h1>
          <p className="text-sm text-gray-600">
            Card {currentCardIndex + 1} of {flashcards.length}
          </p>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-600">Progress</div>
          <div className="text-lg font-semibold">{Math.round(progress)}%</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-8">
        <div 
          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      {/* Stats */}
      <div className="flex justify-center gap-6 mb-8">
        <div className="flex items-center gap-2 text-green-600">
          <CheckCircle className="h-5 w-5" />
          <span className="font-semibold">{studyStats.correct}</span>
        </div>
        <div className="flex items-center gap-2 text-red-600">
          <XCircle className="h-5 w-5" />
          <span className="font-semibold">{studyStats.incorrect}</span>
        </div>
      </div>

      {/* Main Card */}
      <div className="max-w-2xl mx-auto">
        <Card 
          className="min-h-[400px] cursor-pointer hover:shadow-lg transition-all"
          onClick={flipCard}
        >
          <CardHeader className="text-center">
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-2">
              <span>{isFlipped ? 'Back' : 'Front'}</span>
              <RotateCcw className="h-4 w-4" />
              <span className="text-xs">Click to flip</span>
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex items-center justify-center p-8">
            <div className="text-center">
              {isFlipped ? (
                <div className="space-y-4">
                  {currentCard.back_image_url && (
                    <img 
                      src={currentCard.back_image_url} 
                      alt="Card back image" 
                      className="max-w-full h-auto max-h-48 rounded-lg mx-auto"
                    />
                  )}
                  <p className="text-2xl leading-relaxed">{currentCard.back}</p>
                </div>
              ) : (
                <p className="text-2xl leading-relaxed">{currentCard.front}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Navigation and Answer Buttons */}
        <div className="flex items-center justify-between mt-6">
          <Button
            variant="outline"
            onClick={previousCard}
            disabled={currentCardIndex === 0}
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>

          {isFlipped && (
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => markAnswer(false)}
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Incorrect
              </Button>
              <Button
                onClick={() => markAnswer(true)}
                className="bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Correct
              </Button>
            </div>
          )}

          <Button
            variant="outline"
            onClick={nextCard}
            disabled={isLastCard}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
        </div>

        {!isFlipped && (
          <div className="text-center mt-4">
            <p className="text-sm text-gray-600">
              Click the card to reveal the answer, then mark if you got it right!
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
