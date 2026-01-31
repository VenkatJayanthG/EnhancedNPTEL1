/**
 * Adaptive Learning System - State Store
 * 
 * This module manages all learner interaction data, mastery tracking,
 * and adaptive learning state using in-memory storage with event-driven updates.
 */

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export type SpeedProfile = 'fast' | 'normal' | 'slow'
export type BehaviorPattern = 'fluent' | 'hesitant' | 'guessing'
export type InterventionType = 'hint' | 'simpler_example' | 'diagnostic_message'

export interface LearnerEvent {
  id: string
  type: 'video_play' | 'video_pause' | 'video_seek' | 'quiz_answer' | 'quiz_retry'
  timestamp: number
  data: Record<string, unknown>
}

export interface QuizResponse {
  questionId: string
  conceptId: string
  responseTimeMs: number
  isCorrect: boolean
  retryCount: number
  selectedAnswer: string
  timestamp: number
}

export interface Concept {
  id: string
  name: string
  description: string
}

export interface MasteryRecord {
  conceptId: string
  score: number // 0-1
  lastUpdated: number
  history: { timestamp: number; score: number }[]
}

export interface Intervention {
  id: string
  type: InterventionType
  questionId: string
  conceptId: string
  message: string
  timestamp: number
  pattern: BehaviorPattern
}

export interface LearnerState {
  events: LearnerEvent[]
  quizResponses: QuizResponse[]
  masteryRecords: Map<string, MasteryRecord>
  speedProfile: SpeedProfile
  interventions: Intervention[]
  currentPattern: BehaviorPattern
  videoWatchTime: number
  videoPauseCount: number
  videoSeekCount: number
}

// ============================================================================
// INITIAL STATE & CONCEPTS
// ============================================================================

export const CONCEPTS: Concept[] = [
  { id: 'c1', name: 'Variables & Data Types', description: 'Understanding basic data types and variable declaration' },
  { id: 'c2', name: 'Control Flow', description: 'If statements, loops, and conditional logic' },
  { id: 'c3', name: 'Functions', description: 'Function declaration, parameters, and return values' },
  { id: 'c4', name: 'Arrays & Objects', description: 'Working with collections and structured data' },
]

const createInitialMasteryRecords = (): Map<string, MasteryRecord> => {
  const records = new Map<string, MasteryRecord>()
  CONCEPTS.forEach(concept => {
    records.set(concept.id, {
      conceptId: concept.id,
      score: 0.5, // Start at 50% mastery
      lastUpdated: Date.now(),
      history: [{ timestamp: Date.now(), score: 0.5 }]
    })
  })
  return records
}

let state: LearnerState = {
  events: [],
  quizResponses: [],
  masteryRecords: createInitialMasteryRecords(),
  speedProfile: 'normal',
  interventions: [],
  currentPattern: 'fluent',
  videoWatchTime: 0,
  videoPauseCount: 0,
  videoSeekCount: 0,
}

// Event listeners for real-time updates
type Listener = () => void
const listeners: Set<Listener> = new Set()

export const subscribe = (listener: Listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const notify = () => {
  listeners.forEach(l => l())
}

// ============================================================================
// STATE ACCESSORS
// ============================================================================

export const getState = (): LearnerState => state

export const getEvents = (): LearnerEvent[] => state.events

export const getQuizResponses = (): QuizResponse[] => state.quizResponses

export const getMasteryRecords = (): Map<string, MasteryRecord> => state.masteryRecords

export const getSpeedProfile = (): SpeedProfile => state.speedProfile

export const getInterventions = (): Intervention[] => state.interventions

export const getCurrentPattern = (): BehaviorPattern => state.currentPattern

// ============================================================================
// EVENT LOGGING
// ============================================================================

export const logEvent = (type: LearnerEvent['type'], data: Record<string, unknown>) => {
  const event: LearnerEvent = {
    id: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type,
    timestamp: Date.now(),
    data,
  }
  
  state = { ...state, events: [...state.events, event] }
  
  // Update video stats
  if (type === 'video_pause') {
    state = { ...state, videoPauseCount: state.videoPauseCount + 1 }
  } else if (type === 'video_seek') {
    state = { ...state, videoSeekCount: state.videoSeekCount + 1 }
  } else if (type === 'video_play' && typeof data.watchTime === 'number') {
    state = { ...state, videoWatchTime: state.videoWatchTime + data.watchTime }
  }
  
  notify()
}

// ============================================================================
// QUIZ RESPONSE PROCESSING
// ============================================================================

export const recordQuizResponse = (response: Omit<QuizResponse, 'timestamp'>) => {
  const fullResponse: QuizResponse = {
    ...response,
    timestamp: Date.now(),
  }
  
  state = { ...state, quizResponses: [...state.quizResponses, fullResponse] }
  
  // Log as event
  logEvent('quiz_answer', {
    questionId: response.questionId,
    conceptId: response.conceptId,
    responseTimeMs: response.responseTimeMs,
    isCorrect: response.isCorrect,
    retryCount: response.retryCount,
  })
  
  // Update mastery
  updateMastery(response.conceptId, response.isCorrect, response.responseTimeMs)
  
  // Update speed profile
  updateSpeedProfile()
  
  // Detect patterns
  detectBehaviorPattern(fullResponse)
  
  notify()
}

// ============================================================================
// SPEED-BASED ADAPTATION ENGINE
// ============================================================================

/**
 * Speed Profile Calculation
 * 
 * We compute the learner's average quiz response time and normalize it
 * using z-scores to classify into speed buckets:
 * - fast: z-score < -0.5 (faster than average)
 * - normal: -0.5 <= z-score <= 0.5
 * - slow: z-score > 0.5 (slower than average)
 */

const BASELINE_RESPONSE_TIME_MS = 15000 // 15 seconds baseline
const RESPONSE_TIME_STD_MS = 8000 // 8 seconds standard deviation

export const updateSpeedProfile = () => {
  const responses = state.quizResponses
  if (responses.length < 2) return
  
  // Calculate average response time
  const avgResponseTime = responses.reduce((sum, r) => sum + r.responseTimeMs, 0) / responses.length
  
  // Calculate z-score relative to baseline
  const zScore = (avgResponseTime - BASELINE_RESPONSE_TIME_MS) / RESPONSE_TIME_STD_MS
  
  let newProfile: SpeedProfile = 'normal'
  if (zScore < -0.5) {
    newProfile = 'fast'
  } else if (zScore > 0.5) {
    newProfile = 'slow'
  }
  
  state = { ...state, speedProfile: newProfile }
  notify()
}

export const getAdaptedContent = (baseContent: string, detailedContent: string): string => {
  switch (state.speedProfile) {
    case 'fast':
      return baseContent // Condensed for fast learners
    case 'slow':
      return detailedContent // Detailed for slow learners
    default:
      return baseContent // Normal content
  }
}

// ============================================================================
// MICRO-PATTERN DETECTION
// ============================================================================

/**
 * Behavior Pattern Detection
 * 
 * Rule-based classification:
 * - fluent: Quick responses, few retries, good accuracy
 * - hesitant: Long response times, moderate retries
 * - guessing: Very fast responses with poor accuracy
 * 
 * FUTURE EXTENSION: Replace with LSTM-based sequence modeling
 * for more sophisticated temporal pattern recognition.
 */

const HESITATION_THRESHOLD_MS = 20000 // 20 seconds
const GUESSING_THRESHOLD_MS = 3000 // 3 seconds

export const detectBehaviorPattern = (response: QuizResponse): BehaviorPattern => {
  const { responseTimeMs, isCorrect, retryCount } = response
  
  let pattern: BehaviorPattern = 'fluent'
  
  // Guessing: Very fast + incorrect
  if (responseTimeMs < GUESSING_THRESHOLD_MS && !isCorrect) {
    pattern = 'guessing'
  }
  // Hesitant: Slow response or multiple retries
  else if (responseTimeMs > HESITATION_THRESHOLD_MS || retryCount >= 2) {
    pattern = 'hesitant'
  }
  
  state = { ...state, currentPattern: pattern }
  
  // Trigger intervention if needed
  if (pattern !== 'fluent') {
    triggerIntervention(response, pattern)
  }
  
  notify()
  return pattern
}

// ============================================================================
// MICRO-INTERVENTIONS
// ============================================================================

const INTERVENTION_MESSAGES: Record<InterventionType, string[]> = {
  hint: [
    "Take a moment to review the concept before answering.",
    "Consider what you learned in the video about this topic.",
    "Think about the key principles we discussed.",
  ],
  simpler_example: [
    "Here's a simpler way to think about it...",
    "Let's break this down into smaller steps.",
    "Consider this basic example first.",
  ],
  diagnostic_message: [
    "It looks like you might be uncertain. That's okay!",
    "Don't worry if this feels challenging - let's work through it.",
    "Take your time. Understanding is more important than speed.",
  ],
}

export const triggerIntervention = (response: QuizResponse, pattern: BehaviorPattern) => {
  let interventionType: InterventionType
  
  switch (pattern) {
    case 'hesitant':
      interventionType = response.retryCount >= 2 ? 'hint' : 'diagnostic_message'
      break
    case 'guessing':
      interventionType = 'simpler_example'
      break
    default:
      return // No intervention needed
  }
  
  const messages = INTERVENTION_MESSAGES[interventionType]
  const message = messages[Math.floor(Math.random() * messages.length)]
  
  const intervention: Intervention = {
    id: `int_${Date.now()}`,
    type: interventionType,
    questionId: response.questionId,
    conceptId: response.conceptId,
    message,
    timestamp: Date.now(),
    pattern,
  }
  
  state = { ...state, interventions: [...state.interventions, intervention] }
  notify()
  
  return intervention
}

// ============================================================================
// TEMPORAL MASTERY TRACKING
// ============================================================================

/**
 * Mastery Score Calculation
 * 
 * For each concept:
 * - Correct answer: mastery += 0.1 * (1 - current_mastery)
 * - Incorrect answer: mastery -= 0.15
 * - Time decay: mastery *= e^(-λt) where λ is the decay rate
 * 
 * FUTURE EXTENSION: Use Bayesian Knowledge Tracing (BKT) or
 * Deep Knowledge Tracing (DKT) for more accurate modeling.
 */

const MASTERY_GAIN = 0.15
const MASTERY_LOSS = 0.1
const DECAY_RATE = 0.00001 // Per millisecond (~0.864 per day)

export const updateMastery = (conceptId: string, isCorrect: boolean, responseTimeMs: number) => {
  const records = new Map(state.masteryRecords)
  const record = records.get(conceptId)
  
  if (!record) return
  
  // Apply time decay first
  const timeSinceLastUpdate = Date.now() - record.lastUpdated
  let newScore = record.score * Math.exp(-DECAY_RATE * timeSinceLastUpdate)
  
  // Apply learning effect
  if (isCorrect) {
    // Bonus for fast correct answers
    const speedBonus = responseTimeMs < 10000 ? 0.05 : 0
    newScore = Math.min(1, newScore + MASTERY_GAIN + speedBonus)
  } else {
    newScore = Math.max(0, newScore - MASTERY_LOSS)
  }
  
  const updatedRecord: MasteryRecord = {
    ...record,
    score: newScore,
    lastUpdated: Date.now(),
    history: [...record.history, { timestamp: Date.now(), score: newScore }]
  }
  
  records.set(conceptId, updatedRecord)
  state = { ...state, masteryRecords: records }
  notify()
}

export const applyMasteryDecay = () => {
  const records = new Map(state.masteryRecords)
  const now = Date.now()
  
  records.forEach((record, conceptId) => {
    const timeSinceLastUpdate = now - record.lastUpdated
    const decayedScore = record.score * Math.exp(-DECAY_RATE * timeSinceLastUpdate)
    
    if (Math.abs(decayedScore - record.score) > 0.001) {
      records.set(conceptId, {
        ...record,
        score: decayedScore,
        lastUpdated: now,
        history: [...record.history, { timestamp: now, score: decayedScore }]
      })
    }
  })
  
  state = { ...state, masteryRecords: records }
  notify()
}

export const getConceptsNeedingRevision = (threshold = 0.4): Concept[] => {
  const needsRevision: Concept[] = []
  
  state.masteryRecords.forEach((record, conceptId) => {
    if (record.score < threshold) {
      const concept = CONCEPTS.find(c => c.id === conceptId)
      if (concept) needsRevision.push(concept)
    }
  })
  
  return needsRevision
}

// ============================================================================
// ANALYTICS AGGREGATION
// ============================================================================

export const getAnalytics = () => {
  const responses = state.quizResponses
  const totalResponses = responses.length
  const correctResponses = responses.filter(r => r.isCorrect).length
  
  // Speed profile distribution (simulated with current + history)
  const speedDistribution = {
    fast: state.speedProfile === 'fast' ? 1 : 0,
    normal: state.speedProfile === 'normal' ? 1 : 0,
    slow: state.speedProfile === 'slow' ? 1 : 0,
  }
  
  // Pattern counts
  const patternCounts = {
    fluent: 0,
    hesitant: 0,
    guessing: 0,
  }
  
  responses.forEach(r => {
    if (r.responseTimeMs < GUESSING_THRESHOLD_MS && !r.isCorrect) {
      patternCounts.guessing++
    } else if (r.responseTimeMs > HESITATION_THRESHOLD_MS || r.retryCount >= 2) {
      patternCounts.hesitant++
    } else {
      patternCounts.fluent++
    }
  })
  
  // Average response time
  const avgResponseTime = totalResponses > 0
    ? responses.reduce((sum, r) => sum + r.responseTimeMs, 0) / totalResponses
    : 0
  
  return {
    totalResponses,
    correctResponses,
    accuracy: totalResponses > 0 ? (correctResponses / totalResponses) * 100 : 0,
    avgResponseTime,
    speedDistribution,
    patternCounts,
    interventionCount: state.interventions.length,
    recentInterventions: state.interventions.slice(-10),
    videoStats: {
      watchTime: state.videoWatchTime,
      pauseCount: state.videoPauseCount,
      seekCount: state.videoSeekCount,
    },
  }
}

// ============================================================================
// RESET / DEMO UTILITIES
// ============================================================================

export const resetState = () => {
  state = {
    events: [],
    quizResponses: [],
    masteryRecords: createInitialMasteryRecords(),
    speedProfile: 'normal',
    interventions: [],
    currentPattern: 'fluent',
    videoWatchTime: 0,
    videoPauseCount: 0,
    videoSeekCount: 0,
  }
  notify()
}

// ============================================================================
// FUTURE EXTENSIONS (STUBS)
// ============================================================================

/**
 * FUTURE: Reinforcement Learning Agent
 * 
 * export const initRLAgent = () => {
 *   // Initialize RL agent for optimal content sequencing
 *   // State: learner mastery vector, recent performance
 *   // Actions: content recommendations, difficulty adjustments
 *   // Reward: learning gains, engagement metrics
 * }
 */

/**
 * FUTURE: LSTM-based Sequence Modeling
 * 
 * export const trainLSTMModel = (sequences: QuizResponse[][]) => {
 *   // Train LSTM on interaction sequences for:
 *   // - Dropout prediction
 *   // - Performance forecasting
 *   // - Optimal intervention timing
 * }
 */

/**
 * FUTURE: Multimodal Fusion
 * 
 * export const fuseModalSignals = (
 *   videoSignals: VideoSignal[],
 *   quizSignals: QuizSignal[],
 *   mouseSignals: MouseSignal[]
 * ) => {
 *   // Combine multiple modalities for richer learner modeling
 *   // - Eye tracking (future)
 *   // - Facial expression analysis (future)
 *   // - Physiological signals (future)
 * }
 */
