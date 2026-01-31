# Adaptive Learning Prototype

A sophisticated, production-ready prototype demonstrating real-time adaptive learning inspired by NPTEL/MOOC platforms. This system intelligently tracks learner behavior, detects comprehension patterns, and dynamically adjusts content delivery to optimize learning outcomes.

## 🎯 Overview

This prototype implements a complete adaptive learning system that goes beyond simple content delivery. It analyzes learner interactions in real-time, detects behavioral patterns (hesitation, guessing, fluency), maintains temporal mastery scores, and triggers interventions automatically—all while providing instructors with real-time analytics dashboards.

### Key Innovation: Behavioral Pattern Detection

Unlike traditional learning platforms that only track correctness, this system identifies **micro-patterns** in learner behavior:

- **Hesitation**: Slow response times, multiple pauses, high retry counts
- **Guessing**: Quick responses followed by errors, inconsistent performance
- **Fluency**: Consistent, quick correct responses

These patterns trigger intelligent interventions (hints, simpler examples, diagnostic messages) that adapt to the learner's current state.

## 🏗️ Architecture

### Technology Stack

- **Framework**: [Next.js 16](https://nextjs.org/) with React 19
- **Language**: TypeScript with strict type safety
- **UI Components**: [Radix UI](https://www.radix-ui.com/) primitives + custom styling
- **Styling**: Tailwind CSS with dark/light theme support
- **State Management**: Event-driven in-memory store with subscription pattern
- **Theme**: [Next Themes](https://github.com/pacocur/next-themes) for theme persistence

### Project Structure

```
adaptive-learning-prototype/
├── app/
│   ├── layout.tsx          # Root layout with theme provider
│   ├── page.tsx            # Main page with learner/instructor view switcher
│   └── globals.css         # Global styles
├── components/
│   ├── learner-course.tsx           # Main learning interface
│   ├── instructor-dashboard.tsx     # Analytics & monitoring
│   ├── quiz-panel.tsx               # Adaptive quiz component
│   ├── video-player.tsx             # Video player with event tracking
│   ├── mastery-tracker.tsx          # Mastery visualization
│   ├── adaptation-indicator.tsx     # Real-time adaptation feedback
│   ├── theme-provider.tsx           # Theme configuration
│   └── ui/                          # Radix UI component library
├── lib/
│   ├── store.ts            # Core state management & algorithms
│   ├── quiz-data.ts        # Quiz questions with adaptive content
│   └── utils.ts            # Utility functions
├── hooks/
│   ├── use-mobile.ts       # Mobile detection hook
│   └── use-toast.ts        # Toast notification hook
├── public/                 # Static assets
└── styles/                 # Additional stylesheets
```

## 🧠 Core Algorithms

### 1. Speed Profile Calculation

```typescript
// Determines learner's typical response speed
if (avgResponseTime < THRESHOLDS.fast) -> 'fast'
if (avgResponseTime < THRESHOLDS.normal) -> 'normal'
else -> 'slow'
```

The system tracks response times across all quiz attempts and classifies learners into speed profiles. This feeds into content adaptation strategies.

### 2. Behavior Pattern Detection

Three-factor analysis combining:

- **Response Time**: Compared against individual learner baseline
- **Retry Count**: Number of attempts before correct answer
- **Consistency**: Variance in response accuracy across similar concepts

```typescript
BehaviorPattern = {
  fluent: Quick responses, high accuracy, low retries
  hesitant: Slow responses, accurate eventually, multiple retries
  guessing: Rapid responses, poor accuracy, inconsistent
}
```

### 3. Temporal Mastery Tracking

Maintains mastery scores (0-1) with exponential decay:

$$M_{t} = M_{t-1} \cdot (1 - \text{decayRate}) + \text{newEvidence}$$

**Key Features:**

- Initial score from quiz performance
- Decays over time (learners forget without review)
- Updated immediately on new attempts
- Historical tracking for trend analysis

### 4. Intervention Engine

Automatic intervention triggers based on:

| Pattern  | Condition                    | Intervention    | Content                       |
| -------- | ---------------------------- | --------------- | ----------------------------- |
| Hesitant | Response > 90th percentile   | Hint            | Targeted guidance             |
| Hesitant | Multiple retries             | Simpler Example | Concrete illustration         |
| Guessing | Low accuracy + fast response | Diagnostic      | Conceptual gap identification |
| Any      | Mastery < 0.3                | All three       | Intensive support             |

## 📊 Features

### For Learners

**Interactive Learning Interface**

- Video player with granular event tracking (play, pause, seek)
- Adaptive quiz with real-time feedback
- Visual mastery tracker showing concept progression
- Real-time adaptation indicator showing system interventions

**Intelligent Content Adaptation**

- Brief vs. detailed explanations based on response speed
- Progressive difficulty scaling
- Contextual hints triggered automatically
- Alternative examples for struggling concepts

### For Instructors

**Real-Time Analytics Dashboard**

- Learner activity stream (all events timestamped)
- Speed profile distribution
- Behavior pattern breakdown
- Mastery heatmap across concepts
- Intervention history and effectiveness
- Peak performance indicators

**Data Export & Insights**

- Event-based analytics
- Cohort-level pattern identification
- Concept difficulty assessment
- Learner at-risk alerts (low mastery, guessing behavior)

## 🚀 Getting Started

### Prerequisites

- **Node.js 18+** - [Download from nodejs.org](https://nodejs.org/)
- **pnpm** - Fast, disk space efficient package manager (see installation below)

### What is pnpm?

**pnpm** (performant npm) is a fast, space-efficient package manager that improves upon npm and yarn:

- **Faster**: Parallel installation and cached dependencies
- **Space-Efficient**: Uses a content-addressable file system instead of duplicating packages
- **Strict**: Enforces module boundaries, reducing hidden dependencies
- **Monorepo Support**: Built-in workspaces support for complex projects

Think of it as a smarter version of npm that saves disk space and installation time.

### Installing pnpm

#### Option 1: Using npm (Recommended - after installing Node.js)

Open your terminal/command prompt and run:

```bash
npm install -g pnpm
```

#### Option 2: Using Homebrew (macOS/Linux only)

```bash
brew install pnpm
```

#### Option 3: Using Standalone Script

```bash
# macOS/Linux
curl -fsSL https://get.pnpm.io/install.sh | sh -

# Windows (PowerShell)
iwr https://get.pnpm.io/install.ps1 -useb | iex
```

**Verify Installation:**

Open a new terminal/command prompt and run:

```bash
pnpm --version
```

You should see a version number (e.g., `v8.10.0`). If not, restart your terminal or system.

### Installation & Setup

#### Step 1: Clone the Repository

**On macOS/Linux:**

```bash
git clone https://github.com/your-username/adaptive-learning-prototype.git
cd adaptive-learning-prototype
```

**On Windows (Command Prompt):**

```cmd
git clone https://github.com/your-username/adaptive-learning-prototype.git
cd adaptive-learning-prototype
```

**On Windows (PowerShell):**

```powershell
git clone https://github.com/your-username/adaptive-learning-prototype.git
cd adaptive-learning-prototype
```

#### Step 2: Install Dependencies

**Using pnpm (Recommended):**

```bash
pnpm install
```

**Alternative - Using npm:**

```bash
npm install
```

**Alternative - Using yarn:**

```bash
yarn install
```

#### Step 3: Run Development Server

**Using pnpm:**

```bash
pnpm dev
```

**Using npm:**

```bash
npm run dev
```

**Using yarn:**

```bash
yarn dev
```

Expected output:

```
> adaptive-learning-prototype@0.1.0 dev
> next dev

  ▲ Next.js 16.0.10
  - Local:        http://localhost:3000
  - Environments: .env.local

✓ Ready in 2.1s
```

**Open in Browser:** Navigate to `http://localhost:3000` to see the prototype running.

### Development Commands

#### Build for Production

**Using pnpm:**

```bash
pnpm build
```

**Using npm:**

```bash
npm run build
```

#### Start Production Server

**Using pnpm:**

```bash
pnpm start
```

**Using npm:**

```bash
npm start
```

#### Run Linter

**Using pnpm:**

```bash
pnpm lint
```

**Using npm:**

```bash
npm run lint
```

### Quick Terminal Cheat Sheet

| Task                 | pnpm                | npm                   | yarn                |
| -------------------- | ------------------- | --------------------- | ------------------- |
| Install dependencies | `pnpm install`      | `npm install`         | `yarn install`      |
| Run dev server       | `pnpm dev`          | `npm run dev`         | `yarn dev`          |
| Build                | `pnpm build`        | `npm run build`       | `yarn build`        |
| Start production     | `pnpm start`        | `npm start`           | `yarn start`        |
| Add package          | `pnpm add <pkg>`    | `npm install <pkg>`   | `yarn add <pkg>`    |
| Remove package       | `pnpm remove <pkg>` | `npm uninstall <pkg>` | `yarn remove <pkg>` |

### Learner Experience (Prototype Demo)

1. **Watch Video Phase**
   - Video player tracks: play events, pause events, seek behavior
   - System records video watch time and pause frequency
2. **Take Quiz**
   - Answer questions; system tracks response time and retry count
   - Immediate feedback with adaptive content (hint/example)
3. **Trigger Adaptation**
   - System detects hesitation pattern (slow + retries)
   - Automatically provides simpler example
   - Updates mastery score
4. **View Analytics**
   - Switch to instructor view
   - Real-time dashboard shows all events and pattern analysis
   - See mastery scores update as quiz progresses

### Key Moments to Watch

- ⏸️ **Pause Multiple Times**: Watch system detect hesitation
- ❌ **Answer Incorrectly**: See adaptive hint trigger
- ⚡ **Answer Quickly**: Observe different content delivery
- 📊 **Switch Views**: See instructor dashboard update in real-time

## 📈 Data Model

### LearnerState

```typescript
interface LearnerState {
  events: LearnerEvent[]; // All user actions
  quizResponses: QuizResponse[]; // Quiz attempt data
  masteryRecords: Map<string, MasteryRecord>; // Mastery per concept
  speedProfile: SpeedProfile; // Learner classification
  interventions: Intervention[]; // All interventions applied
  currentPattern: BehaviorPattern; // Current behavioral state
  videoWatchTime: number; // Total video watch time
  videoPauseCount: number; // Pause frequency
  videoSeekCount: number; // Seek frequency
}
```

### Quiz Response Anatomy

Each quiz response captures:

- **Temporal Data**: Exact timestamp, response time in milliseconds
- **Content Data**: Question ID, selected answer, correctness
- **Behavioral Data**: Retry count, concept being tested
- **Metadata**: Unique response ID for audit trails

This granular data enables powerful retrospective analysis and personalization.

## 🔧 Customization Guide

### Adding New Concepts

Edit [lib/store.ts](lib/store.ts#L72):

```typescript
export const CONCEPTS: Concept[] = [
  // ... existing concepts
  {
    id: "c5",
    name: "Your Concept",
    description: "Description here",
  },
];
```

### Creating Quiz Questions

Edit [lib/quiz-data.ts](lib/quiz-data.ts):

```typescript
{
  id: 'q7',
  conceptId: 'c5',
  question: 'Your question?',
  options: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
  correctIndex: 0,
  explanationBrief: 'Quick explanation',
  explanationDetailed: 'Detailed explanation',
  hint: 'A hint',
  simplerExample: 'A simpler example',
}
```

### Adjusting Thresholds

Edit [lib/store.ts](lib/store.ts#L200):

```typescript
const THRESHOLDS = {
  fast: 3000, // Response < 3s = fast
  normal: 8000, // Response < 8s = normal
  masteryHigh: 0.7, // Score > 0.7 = high mastery
  masteryLow: 0.3, // Score < 0.3 = intervention needed
  // ... more thresholds
};
```

## 🧪 Testing Scenarios

### Test Scenario 1: Hesitation Detection

1. Take quiz
2. Answer each question slowly (5+ seconds)
3. Make some mistakes and retry
4. **Expected**: System shows "Hesitant" pattern, offers simpler examples

### Test Scenario 2: Speed Profile Recognition

1. Answer first 3 questions very quickly (< 2 seconds) and correctly
2. **Expected**: Speed profile changes to 'fast', explanations become briefer

### Test Scenario 3: Mastery Decay

1. Complete quiz and achieve high mastery
2. Return to course after 10+ minutes
3. **Expected**: Mastery scores decay slightly over time (visible in mastery tracker)

### Test Scenario 4: Intervention Tracking

1. Trigger multiple interventions across different questions
2. Switch to instructor view
3. **Expected**: All interventions logged with timestamps and effectiveness

## 🔐 Production Considerations

### Scalability

Current implementation uses in-memory state. For production:

- **Persistence**: Integrate with PostgreSQL/MongoDB for event storage
- **Real-time Sync**: Add WebSocket support for multi-device sync
- **Caching**: Implement Redis for mastery calculations

### Performance Optimization

- **Code Splitting**: Already configured with Next.js dynamic imports
- **State Management**: Consider Redux/Zustand if scale increases
- **Analytics**: Add event debouncing for high-frequency events

### Security

- Add authentication (OAuth/JWT) for user identity
- Encrypt sensitive learner data
- Implement rate limiting on quiz endpoints
- Add CORS configuration for API access

### Privacy

- Comply with GDPR/FERPA data retention policies
- Anonymize analytics for research use cases
- Provide learner data export/deletion capabilities

## 🤝 Contributing

This is a prototype demonstrating adaptive learning concepts. For contributions:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📚 References & Inspiration

- **Adaptive Learning Research**: [Shute & Psotka (1996)](https://www.learningtogethering.org/) - foundational work on adaptive systems
- **MOOC Platforms**: NPTEL's approach to large-scale adaptive learning
- **Learning Science**: Concept-based mastery tracking influenced by Bloom's taxonomy
- **Behavior Analytics**: Response time analysis based on cognitive psychology

## 📝 License

This project is licensed under the MIT License - see LICENSE file for details.

## 💡 Future Enhancements

- [ ] ML-based pattern detection (beyond rule-based thresholds)
- [ ] Multi-learner cohort analysis
- [ ] A/B testing framework for intervention effectiveness
- [ ] Learner goal-setting and personalized pathways
- [ ] Integration with video platforms (YouTube, Vimeo)
- [ ] Mobile app with offline support
- [ ] Gamification elements (badges, leaderboards)
- [ ] AI-powered hint generation

## 📞 Support

For questions or issues, please open an issue on GitHub or contact the development team.

---

**Last Updated**: January 2026 | **Version**: 0.1.0
