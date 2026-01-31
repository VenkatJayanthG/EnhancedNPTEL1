'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { CheckCircle2, XCircle, Lightbulb, AlertCircle, Clock, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { type QuizQuestion } from '@/lib/quiz-data'
import {
  recordQuizResponse,
  getSpeedProfile,
  getCurrentPattern,
  getInterventions,
  type SpeedProfile,
  type BehaviorPattern,
  type Intervention,
} from '@/lib/store'

interface QuizPanelProps {
  questions: QuizQuestion[]
  onComplete?: (score: number) => void
}

export function QuizPanel({ questions, onComplete }: QuizPanelProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [retryCount, setRetryCount] = useState(0)
  const [score, setScore] = useState(0)
  const [showIntervention, setShowIntervention] = useState(false)
  const [currentIntervention, setCurrentIntervention] = useState<Intervention | null>(null)
  
  // Timing
  const startTimeRef = useRef<number>(Date.now())
  const [elapsedTime, setElapsedTime] = useState(0)
  
  // Adaptive state
  const [speedProfile, setSpeedProfile] = useState<SpeedProfile>('normal')
  const [behaviorPattern, setBehaviorPattern] = useState<BehaviorPattern>('fluent')

  const currentQuestion = questions[currentIndex]
  const isComplete = currentIndex >= questions.length
  const isCorrect = selectedAnswer === currentQuestion?.correctIndex

  // Timer effect
  useEffect(() => {
    if (hasSubmitted || isComplete) return
    
    const timer = setInterval(() => {
      setElapsedTime(Date.now() - startTimeRef.current)
    }, 100)
    
    return () => clearInterval(timer)
  }, [hasSubmitted, isComplete])

  // Check for interventions
  useEffect(() => {
    const interventions = getInterventions()
    if (interventions.length > 0) {
      const latest = interventions[interventions.length - 1]
      if (latest.questionId === currentQuestion?.id && !showIntervention) {
        setCurrentIntervention(latest)
        setShowIntervention(true)
      }
    }
  }, [currentQuestion?.id, showIntervention])

  // Update adaptive state
  const updateAdaptiveState = useCallback(() => {
    setSpeedProfile(getSpeedProfile())
    setBehaviorPattern(getCurrentPattern())
  }, [])

  const handleAnswerSelect = (index: number) => {
    if (hasSubmitted) return
    setSelectedAnswer(index)
  }

  const handleSubmit = () => {
    if (selectedAnswer === null) return
    
    const responseTimeMs = Date.now() - startTimeRef.current
    const correct = selectedAnswer === currentQuestion.correctIndex
    
    // Record the response
    recordQuizResponse({
      questionId: currentQuestion.id,
      conceptId: currentQuestion.conceptId,
      responseTimeMs,
      isCorrect: correct,
      retryCount,
      selectedAnswer: currentQuestion.options[selectedAnswer],
    })
    
    setHasSubmitted(true)
    
    if (correct) {
      setScore(prev => prev + 1)
    }
    
    // Update adaptive state
    updateAdaptiveState()
  }

  const handleRetry = () => {
    setRetryCount(prev => prev + 1)
    setSelectedAnswer(null)
    setHasSubmitted(false)
    startTimeRef.current = Date.now()
    setElapsedTime(0)
    setShowIntervention(false)
    setCurrentIntervention(null)
  }

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      onComplete?.(score)
    } else {
      setCurrentIndex(prev => prev + 1)
      setSelectedAnswer(null)
      setHasSubmitted(false)
      setRetryCount(0)
      startTimeRef.current = Date.now()
      setElapsedTime(0)
      setShowIntervention(false)
      setCurrentIntervention(null)
    }
  }

  const getSpeedProfileColor = (profile: SpeedProfile) => {
    switch (profile) {
      case 'fast': return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
      case 'slow': return 'bg-amber-500/10 text-amber-600 border-amber-500/20'
      default: return 'bg-sky-500/10 text-sky-600 border-sky-500/20'
    }
  }

  const getPatternColor = (pattern: BehaviorPattern) => {
    switch (pattern) {
      case 'fluent': return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
      case 'hesitant': return 'bg-amber-500/10 text-amber-600 border-amber-500/20'
      case 'guessing': return 'bg-rose-500/10 text-rose-600 border-rose-500/20'
    }
  }

  // Get adaptive explanation based on speed profile
  const getExplanation = () => {
    if (speedProfile === 'fast') {
      return currentQuestion.explanationBrief
    }
    return currentQuestion.explanationDetailed
  }

  if (isComplete) {
    return (
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Quiz Complete!</CardTitle>
          <CardDescription>
            You scored {score} out of {questions.length}
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <div className="text-5xl font-bold mb-4">
            {Math.round((score / questions.length) * 100)}%
          </div>
          <Progress value={(score / questions.length) * 100} className="h-3 mb-6" />
          <div className="flex gap-4 justify-center">
            <Badge variant="outline" className={getSpeedProfileColor(speedProfile)}>
              Speed: {speedProfile}
            </Badge>
            <Badge variant="outline" className={getPatternColor(behaviorPattern)}>
              Pattern: {behaviorPattern}
            </Badge>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <Badge variant="outline">
            Question {currentIndex + 1} of {questions.length}
          </Badge>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={getSpeedProfileColor(speedProfile)}>
              {speedProfile}
            </Badge>
            {retryCount > 0 && (
              <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20">
                <RotateCcw className="w-3 h-3 mr-1" />
                Retry #{retryCount}
              </Badge>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <Clock className="w-4 h-4" />
          <span>{(elapsedTime / 1000).toFixed(1)}s</span>
        </div>
        
        <Progress value={((currentIndex + 1) / questions.length) * 100} className="h-1" />
        
        <CardTitle className="mt-4 text-lg leading-relaxed">
          {currentQuestion.question}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Intervention Alert */}
        {showIntervention && currentIntervention && (
          <Alert className="border-amber-500/50 bg-amber-500/5">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            <AlertTitle className="text-amber-600">
              {currentIntervention.type === 'hint' && 'Hint'}
              {currentIntervention.type === 'simpler_example' && 'Simpler Example'}
              {currentIntervention.type === 'diagnostic_message' && 'Encouragement'}
            </AlertTitle>
            <AlertDescription className="text-amber-700/80">
              {currentIntervention.message}
            </AlertDescription>
          </Alert>
        )}

        {/* Answer Options */}
        <div className="space-y-2">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedAnswer === index
            const isCorrectAnswer = index === currentQuestion.correctIndex
            const showCorrect = hasSubmitted && isCorrectAnswer
            const showIncorrect = hasSubmitted && isSelected && !isCorrectAnswer
            
            return (
              <button
                key={index}
                type="button"
                onClick={() => handleAnswerSelect(index)}
                disabled={hasSubmitted}
                className={`w-full p-4 text-left rounded-lg border transition-all ${
                  showCorrect
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700'
                    : showIncorrect
                    ? 'border-rose-500 bg-rose-500/10 text-rose-700'
                    : isSelected
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50 hover:bg-muted/50'
                } ${hasSubmitted ? 'cursor-default' : 'cursor-pointer'}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium ${
                    showCorrect
                      ? 'bg-emerald-500 text-white'
                      : showIncorrect
                      ? 'bg-rose-500 text-white'
                      : isSelected
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}>
                    {showCorrect ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : showIncorrect ? (
                      <XCircle className="w-4 h-4" />
                    ) : (
                      String.fromCharCode(65 + index)
                    )}
                  </div>
                  <span className="flex-1">{option}</span>
                </div>
              </button>
            )
          })}
        </div>

        {/* Explanation after submission */}
        {hasSubmitted && (
          <Alert className={isCorrect ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-rose-500/50 bg-rose-500/5'}>
            {isCorrect ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-500" />
            )}
            <AlertTitle className={isCorrect ? 'text-emerald-600' : 'text-rose-600'}>
              {isCorrect ? 'Correct!' : 'Not quite right'}
            </AlertTitle>
            <AlertDescription className={isCorrect ? 'text-emerald-700/80' : 'text-rose-700/80'}>
              {getExplanation()}
              {speedProfile !== 'normal' && (
                <span className="block mt-2 text-xs opacity-70">
                  (Explanation adapted for {speedProfile} learner profile)
                </span>
              )}
            </AlertDescription>
          </Alert>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          {!hasSubmitted ? (
            <Button
              onClick={handleSubmit}
              disabled={selectedAnswer === null}
              className="flex-1"
            >
              Submit Answer
            </Button>
          ) : (
            <>
              {!isCorrect && retryCount < 2 && (
                <Button
                  variant="outline"
                  onClick={handleRetry}
                  className="flex-1 bg-transparent"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
              )}
              <Button
                onClick={handleNext}
                className="flex-1"
              >
                {currentIndex + 1 >= questions.length ? 'Finish' : 'Next Question'}
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
