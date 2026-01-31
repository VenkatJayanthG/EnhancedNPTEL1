'use client'

import { useSyncExternalStore, useMemo } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { AlertTriangle, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react'
import {
  getMasteryRecords,
  getConceptsNeedingRevision,
  subscribe,
  getState,
  CONCEPTS,
} from '@/lib/store'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

export function MasteryTracker() {
  // Subscribe to store changes
  const state = useSyncExternalStore(
    subscribe,
    () => getState(),
    () => getState()
  )

  const masteryRecords = getMasteryRecords()
  const conceptsNeedingRevision = getConceptsNeedingRevision()

  // Prepare chart data
  const chartData = useMemo(() => {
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
        // Find the most recent score at or before this timestamp
        const relevantHistory = record.history.filter(h => h.timestamp <= timestamp)
        if (relevantHistory.length > 0) {
          dataPoint[conceptId] = Math.round(relevantHistory[relevantHistory.length - 1].score * 100)
        }
      })
      
      return dataPoint
    })
  }, [masteryRecords])

  const getMasteryColor = (score: number) => {
    if (score >= 0.7) return 'text-emerald-600'
    if (score >= 0.4) return 'text-amber-600'
    return 'text-rose-600'
  }

  const getMasteryBgColor = (score: number) => {
    if (score >= 0.7) return 'bg-emerald-500'
    if (score >= 0.4) return 'bg-amber-500'
    return 'bg-rose-500'
  }

  const getTrend = (history: { timestamp: number; score: number }[]) => {
    if (history.length < 2) return 'stable'
    const recent = history.slice(-3)
    const avgRecent = recent.reduce((s, h) => s + h.score, 0) / recent.length
    const first = history[0].score
    if (avgRecent > first + 0.1) return 'up'
    if (avgRecent < first - 0.1) return 'down'
    return 'stable'
  }

  // Chart colors - computed in JS as required
  const chartColors = {
    c1: '#10b981', // emerald-500
    c2: '#0ea5e9', // sky-500
    c3: '#8b5cf6', // violet-500
    c4: '#f59e0b', // amber-500
  }

  return (
    <div className="space-y-4">
      {/* Revision Alert */}
      {conceptsNeedingRevision.length > 0 && (
        <Card className="border-amber-500/50 bg-amber-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-amber-600">
              <AlertTriangle className="w-4 h-4" />
              Concepts Needing Revision
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {conceptsNeedingRevision.map(concept => (
                <Badge
                  key={concept.id}
                  variant="outline"
                  className="bg-amber-500/10 text-amber-600 border-amber-500/30"
                >
                  <RefreshCw className="w-3 h-3 mr-1" />
                  {concept.name}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Mastery Scores */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Concept Mastery</CardTitle>
          <CardDescription>Your current understanding of each topic</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {CONCEPTS.map(concept => {
            const record = masteryRecords.get(concept.id)
            if (!record) return null
            
            const score = record.score
            const trend = getTrend(record.history)
            
            return (
              <div key={concept.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{concept.name}</span>
                    {trend === 'up' && (
                      <TrendingUp className="w-3 h-3 text-emerald-500" />
                    )}
                    {trend === 'down' && (
                      <TrendingDown className="w-3 h-3 text-rose-500" />
                    )}
                  </div>
                  <span className={`text-sm font-bold ${getMasteryColor(score)}`}>
                    {Math.round(score * 100)}%
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${getMasteryBgColor(score)}`}
                    style={{ width: `${score * 100}%` }}
                  />
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* Mastery Over Time Chart */}
      {chartData.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Mastery Over Time</CardTitle>
            <CardDescription>Track how your understanding evolves</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                c1: { label: 'Variables & Data Types', color: chartColors.c1 },
                c2: { label: 'Control Flow', color: chartColors.c2 },
                c3: { label: 'Functions', color: chartColors.c3 },
                c4: { label: 'Arrays & Objects', color: chartColors.c4 },
              }}
              className="h-[200px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="label" 
                    tick={{ fontSize: 12 }}
                    className="text-muted-foreground"
                  />
                  <YAxis 
                    domain={[0, 100]} 
                    tick={{ fontSize: 12 }}
                    className="text-muted-foreground"
                  />
                  <ChartTooltip content={<ChartTooltipContent labelKey="label" />} />
                  {CONCEPTS.map(concept => (
                    <Line
                      key={concept.id}
                      type="monotone"
                      dataKey={concept.id}
                      stroke={chartColors[concept.id as keyof typeof chartColors]}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      name={concept.name}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
