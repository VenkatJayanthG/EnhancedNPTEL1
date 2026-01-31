'use client'

import { useSyncExternalStore, useMemo } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Users,
  Brain,
  AlertTriangle,
  TrendingUp,
  Clock,
  Target,
  Activity,
  Zap,
} from 'lucide-react'
import {
  getAnalytics,
  getMasteryRecords,
  subscribe,
  getState,
  CONCEPTS,
} from '@/lib/store'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

/**
 * Instructor Analytics Dashboard
 * 
 * Displays comprehensive analytics for instructors including:
 * - Speed profile distribution
 * - Behavior pattern counts (hesitation/guessing)
 * - Mastery curves over time
 * - Recent adaptive interventions
 */

export function InstructorDashboard() {
  // Subscribe to store changes for real-time updates
  useSyncExternalStore(
    subscribe,
    () => getState(),
    () => getState()
  )

  const analytics = getAnalytics()
  const masteryRecords = getMasteryRecords()

  // Prepare speed distribution data for pie chart
  const speedDistributionData = useMemo(() => [
    { name: 'Fast', value: analytics.speedDistribution.fast, color: '#10b981' },
    { name: 'Normal', value: analytics.speedDistribution.normal, color: '#0ea5e9' },
    { name: 'Slow', value: analytics.speedDistribution.slow, color: '#f59e0b' },
  ].filter(d => d.value > 0), [analytics.speedDistribution])

  // Prepare pattern distribution data for bar chart
  const patternData = useMemo(() => [
    { name: 'Fluent', count: analytics.patternCounts.fluent, fill: '#10b981' },
    { name: 'Hesitant', count: analytics.patternCounts.hesitant, fill: '#f59e0b' },
    { name: 'Guessing', count: analytics.patternCounts.guessing, fill: '#ef4444' },
  ], [analytics.patternCounts])

  // Prepare mastery time series data
  const masteryTimeSeriesData = useMemo(() => {
    const allTimestamps = new Set<number>()
    
    masteryRecords.forEach(record => {
      record.history.forEach(h => allTimestamps.add(h.timestamp))
    })
    
    const sortedTimestamps = Array.from(allTimestamps).sort()
    
    return sortedTimestamps.map((timestamp, index) => {
      const dataPoint: Record<string, number | string> = {
        time: index + 1,
        label: `T${index + 1}`,
      }
      
      masteryRecords.forEach((record, conceptId) => {
        const relevantHistory = record.history.filter(h => h.timestamp <= timestamp)
        if (relevantHistory.length > 0) {
          dataPoint[conceptId] = Math.round(relevantHistory[relevantHistory.length - 1].score * 100)
        }
      })
      
      return dataPoint
    })
  }, [masteryRecords])

  // Chart colors
  const conceptColors = {
    c1: '#10b981',
    c2: '#0ea5e9',
    c3: '#8b5cf6',
    c4: '#f59e0b',
  }

  const formatTime = (ms: number) => {
    const seconds = Math.round(ms / 1000)
    return `${seconds}s`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Instructor Dashboard</h1>
        <p className="text-muted-foreground">Real-time learner analytics and adaptive system monitoring</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Responses</p>
                <p className="text-2xl font-bold">{analytics.totalResponses}</p>
              </div>
              <Activity className="w-8 h-8 text-primary/30" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Accuracy</p>
                <p className="text-2xl font-bold">{analytics.accuracy.toFixed(1)}%</p>
              </div>
              <Target className="w-8 h-8 text-emerald-500/30" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Response</p>
                <p className="text-2xl font-bold">{formatTime(analytics.avgResponseTime)}</p>
              </div>
              <Clock className="w-8 h-8 text-sky-500/30" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Interventions</p>
                <p className="text-2xl font-bold">{analytics.interventionCount}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-amber-500/30" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Content */}
      <Tabs defaultValue="patterns" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="patterns">Behavior Patterns</TabsTrigger>
          <TabsTrigger value="mastery">Mastery Curves</TabsTrigger>
          <TabsTrigger value="speed">Speed Profiles</TabsTrigger>
          <TabsTrigger value="interventions">Interventions</TabsTrigger>
        </TabsList>

        {/* Behavior Patterns Tab */}
        <TabsContent value="patterns" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5" />
                Behavior Pattern Distribution
              </CardTitle>
              <CardDescription>
                Count of fluent, hesitant, and guessing responses detected
              </CardDescription>
            </CardHeader>
            <CardContent>
              {analytics.totalResponses > 0 ? (
                <ChartContainer
                  config={{
                    Fluent: { label: 'Fluent', color: '#10b981' },
                    Hesitant: { label: 'Hesitant', color: '#f59e0b' },
                    Guessing: { label: 'Guessing', color: '#ef4444' },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={patternData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="name" className="text-muted-foreground" />
                      <YAxis className="text-muted-foreground" />
                      <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  No data yet. Complete some quiz questions to see patterns.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pattern Breakdown */}
          <div className="grid md:grid-cols-3 gap-4">
            <Card className="border-emerald-500/20">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Fluent Responses</p>
                    <p className="text-xl font-bold text-emerald-600">{analytics.patternCounts.fluent}</p>
                    <p className="text-xs text-muted-foreground">Quick & confident</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-amber-500/20">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Hesitant Responses</p>
                    <p className="text-xl font-bold text-amber-600">{analytics.patternCounts.hesitant}</p>
                    <p className="text-xs text-muted-foreground">Slow or retried</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-rose-500/20">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-rose-500" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Guessing Responses</p>
                    <p className="text-xl font-bold text-rose-600">{analytics.patternCounts.guessing}</p>
                    <p className="text-xs text-muted-foreground">Fast but incorrect</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Mastery Curves Tab */}
        <TabsContent value="mastery" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Mastery Curves Over Time
              </CardTitle>
              <CardDescription>
                Track concept understanding with temporal decay modeling
              </CardDescription>
            </CardHeader>
            <CardContent>
              {masteryTimeSeriesData.length > 1 ? (
                <ChartContainer
                  config={{
                    c1: { label: 'Variables & Data Types', color: conceptColors.c1 },
                    c2: { label: 'Control Flow', color: conceptColors.c2 },
                    c3: { label: 'Functions', color: conceptColors.c3 },
                    c4: { label: 'Arrays & Objects', color: conceptColors.c4 },
                  }}
                  className="h-[350px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={masteryTimeSeriesData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="label" className="text-muted-foreground" />
                      <YAxis domain={[0, 100]} className="text-muted-foreground" />
                      <ChartTooltip content={<ChartTooltipContent labelKey="label" />} />
                      <Legend />
                      {CONCEPTS.map(concept => (
                        <Line
                          key={concept.id}
                          type="monotone"
                          dataKey={concept.id}
                          stroke={conceptColors[concept.id as keyof typeof conceptColors]}
                          strokeWidth={2}
                          dot={{ r: 4 }}
                          name={concept.name}
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>
              ) : (
                <div className="h-[350px] flex items-center justify-center text-muted-foreground">
                  Answer quiz questions to see mastery evolution over time.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Current Mastery Levels */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Current Mastery Levels</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {CONCEPTS.map(concept => {
                  const record = masteryRecords.get(concept.id)
                  const score = record?.score ?? 0.5
                  return (
                    <div key={concept.id} className="flex items-center gap-4">
                      <div className="w-40 text-sm truncate">{concept.name}</div>
                      <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full transition-all"
                          style={{
                            width: `${score * 100}%`,
                            backgroundColor: conceptColors[concept.id as keyof typeof conceptColors],
                          }}
                        />
                      </div>
                      <div className="w-12 text-sm font-medium text-right">
                        {Math.round(score * 100)}%
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Speed Profiles Tab */}
        <TabsContent value="speed" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Speed Profile Distribution
              </CardTitle>
              <CardDescription>
                Classification based on normalized response times
              </CardDescription>
            </CardHeader>
            <CardContent>
              {speedDistributionData.length > 0 ? (
                <div className="flex items-center justify-center">
                  <ChartContainer
                    config={{
                      Fast: { label: 'Fast', color: '#10b981' },
                      Normal: { label: 'Normal', color: '#0ea5e9' },
                      Slow: { label: 'Slow', color: '#f59e0b' },
                    }}
                    className="h-[300px] w-[300px]"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={speedDistributionData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={2}
                          label={({ name }) => name}
                        >
                          {speedDistributionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </div>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  Complete quiz questions to see speed profile distribution.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Speed Profile Explanation */}
          <div className="grid md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6 text-center">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-3">
                  <Zap className="w-6 h-6 text-emerald-500" />
                </div>
                <h3 className="font-semibold text-emerald-600">Fast Learners</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  z-score &lt; -0.5
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Receive condensed explanations
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 text-center">
                <div className="w-12 h-12 rounded-full bg-sky-500/10 flex items-center justify-center mx-auto mb-3">
                  <Users className="w-6 h-6 text-sky-500" />
                </div>
                <h3 className="font-semibold text-sky-600">Normal Learners</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  -0.5 &le; z-score &le; 0.5
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Receive standard explanations
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 text-center">
                <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto mb-3">
                  <Brain className="w-6 h-6 text-amber-500" />
                </div>
                <h3 className="font-semibold text-amber-600">Slow Learners</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  z-score &gt; 0.5
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Receive detailed explanations with examples
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Interventions Tab */}
        <TabsContent value="interventions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Recent Adaptive Interventions
              </CardTitle>
              <CardDescription>
                Micro-interventions triggered by pattern detection
              </CardDescription>
            </CardHeader>
            <CardContent>
              {analytics.recentInterventions.length > 0 ? (
                <div className="space-y-3">
                  {analytics.recentInterventions.map((intervention) => {
                    const concept = CONCEPTS.find(c => c.id === intervention.conceptId)
                    return (
                      <div
                        key={intervention.id}
                        className="flex items-start gap-4 p-4 rounded-lg border bg-card"
                      >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          intervention.pattern === 'hesitant'
                            ? 'bg-amber-500/10'
                            : 'bg-rose-500/10'
                        }`}>
                          {intervention.pattern === 'hesitant' ? (
                            <Clock className={`w-5 h-5 text-amber-500`} />
                          ) : (
                            <AlertTriangle className={`w-5 h-5 text-rose-500`} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="outline" className="capitalize">
                              {intervention.type.replace('_', ' ')}
                            </Badge>
                            <Badge 
                              variant="outline"
                              className={
                                intervention.pattern === 'hesitant'
                                  ? 'bg-amber-500/10 text-amber-600 border-amber-500/30'
                                  : 'bg-rose-500/10 text-rose-600 border-rose-500/30'
                              }
                            >
                              {intervention.pattern}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {intervention.message}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Concept: {concept?.name ?? intervention.conceptId}
                          </p>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(intervention.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                  No interventions triggered yet. They appear when hesitation or guessing is detected.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Video Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Video Engagement Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold">{Math.round(analytics.videoStats.watchTime)}s</p>
                  <p className="text-sm text-muted-foreground">Watch Time</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{analytics.videoStats.pauseCount}</p>
                  <p className="text-sm text-muted-foreground">Pauses</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{analytics.videoStats.seekCount}</p>
                  <p className="text-sm text-muted-foreground">Seeks</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
