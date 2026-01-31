'use client'

import { useState } from 'react'
import { BookOpen, Video, FileQuestion, Award } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { VideoPlayer } from '@/components/video-player'
import { QuizPanel } from '@/components/quiz-panel'
import { MasteryTracker } from '@/components/mastery-tracker'
import { AdaptationIndicator } from '@/components/adaptation-indicator'
import { QUIZ_QUESTIONS } from '@/lib/quiz-data'
import { CONCEPTS } from '@/lib/store'

/**
 * Learner Course Page
 * 
 * Main learning interface that demonstrates the adaptive learning system.
 * Includes:
 * - Video player with event tracking
 * - Adaptive quiz with real-time interventions
 * - Mastery tracking visualization
 * - Adaptation status indicator
 */

export function LearnerCourse() {
  const [activeTab, setActiveTab] = useState('video')
  const [quizScore, setQuizScore] = useState<number | null>(null)
  const [videoProgress, setVideoProgress] = useState(0)

  const handleQuizComplete = (score: number) => {
    setQuizScore(score)
  }

  return (
    <div className="space-y-6">
      {/* Course Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="bg-sky-500/10 text-sky-600 border-sky-500/30">
              Introduction to Programming
            </Badge>
            <Badge variant="outline">Module 1</Badge>
          </div>
          <h1 className="text-2xl font-bold">JavaScript Fundamentals</h1>
          <p className="text-muted-foreground">
            Learn the core concepts of JavaScript programming
          </p>
        </div>
        <div className="flex items-center gap-2">
          {quizScore !== null && (
            <Badge className="bg-emerald-500 text-white">
              <Award className="w-3 h-3 mr-1" />
              Quiz Score: {quizScore}/{QUIZ_QUESTIONS.length}
            </Badge>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="video" className="gap-2">
                <Video className="w-4 h-4" />
                <span className="hidden sm:inline">Video</span>
              </TabsTrigger>
              <TabsTrigger value="quiz" className="gap-2">
                <FileQuestion className="w-4 h-4" />
                <span className="hidden sm:inline">Quiz</span>
              </TabsTrigger>
              <TabsTrigger value="concepts" className="gap-2">
                <BookOpen className="w-4 h-4" />
                <span className="hidden sm:inline">Concepts</span>
              </TabsTrigger>
            </TabsList>

            {/* Video Tab */}
            <TabsContent value="video" className="mt-4 space-y-4">
              <VideoPlayer
                title="JavaScript Fundamentals - Lesson 1"
                videoUrl="/videoplayback.mp4"
                onWatchProgress={setVideoProgress}
              />
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Lesson Overview</CardTitle>
                </CardHeader>
                <CardContent className="prose prose-sm max-w-none text-muted-foreground">
                  <p>
                    In this lesson, you will learn the fundamental concepts of JavaScript including:
                  </p>
                  <ul>
                    <li>Variables and data types (primitives vs objects)</li>
                    <li>Control flow with conditionals and loops</li>
                    <li>Functions and closures</li>
                    <li>Working with arrays and objects</li>
                  </ul>
                  <p className="text-sm">
                    After watching the video, proceed to the quiz to test your understanding.
                    The system will adapt the content based on your performance.
                  </p>
                </CardContent>
              </Card>

              {videoProgress > 50 && (
                <Card className="border-sky-500/30 bg-sky-500/5">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <FileQuestion className="w-5 h-5 text-sky-500" />
                      <div>
                        <p className="font-medium text-sky-600">Ready for the quiz?</p>
                        <p className="text-sm text-muted-foreground">
                          You&apos;ve watched {Math.round(videoProgress)}% of the video.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('quiz')}
                        className="ml-auto px-4 py-2 bg-sky-500 text-white rounded-lg text-sm font-medium hover:bg-sky-600 transition-colors"
                      >
                        Start Quiz
                      </button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Quiz Tab */}
            <TabsContent value="quiz" className="mt-4">
              <QuizPanel
                questions={QUIZ_QUESTIONS}
                onComplete={handleQuizComplete}
              />
            </TabsContent>

            {/* Concepts Tab */}
            <TabsContent value="concepts" className="mt-4 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Course Concepts</CardTitle>
                  <CardDescription>
                    Topics covered in this module
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {CONCEPTS.map((concept, index) => (
                      <div
                        key={concept.id}
                        className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                      >
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                          {index + 1}
                        </div>
                        <div>
                          <h3 className="font-medium">{concept.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {concept.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Adaptation Status */}
          <AdaptationIndicator />

          {/* Mastery Tracking */}
          <MasteryTracker />
        </div>
      </div>
    </div>
  )
}
