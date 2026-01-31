/**
 * Quiz Data for Adaptive Learning System
 * 
 * Contains quiz questions mapped to concepts with
 * adaptive content variations based on learner speed profile.
 */

export interface QuizQuestion {
  id: string
  conceptId: string
  question: string
  options: string[]
  correctIndex: number
  // Adaptive content variations
  explanationBrief: string // For fast learners
  explanationDetailed: string // For slow learners
  hint: string
  simplerExample: string
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // Concept 1: Variables & Data Types
  {
    id: 'q1',
    conceptId: 'c1',
    question: 'Which of the following is NOT a primitive data type in JavaScript?',
    options: ['string', 'number', 'array', 'boolean'],
    correctIndex: 2,
    explanationBrief: 'Arrays are objects, not primitives.',
    explanationDetailed: 'In JavaScript, primitive data types include: string, number, boolean, null, undefined, symbol, and bigint. Arrays are actually objects - they are reference types that can hold multiple values. When you declare an array like [1, 2, 3], JavaScript creates an object with numeric keys.',
    hint: 'Think about which data type can hold multiple values...',
    simplerExample: 'Primitives are simple single values like "hello" or 42. Arrays are containers that hold multiple values like a shopping list.',
  },
  {
    id: 'q2',
    conceptId: 'c1',
    question: 'What is the result of: typeof null',
    options: ['"null"', '"undefined"', '"object"', '"boolean"'],
    correctIndex: 2,
    explanationBrief: 'This is a known JavaScript quirk - typeof null returns "object".',
    explanationDetailed: 'This is one of the most famous bugs in JavaScript that has persisted for backwards compatibility. When JavaScript was created, values were represented as a type tag plus the actual value. Objects had a type tag of 0, and null was represented as the NULL pointer (0x00). This caused typeof null to return "object" instead of "null".',
    hint: 'This is a famous JavaScript quirk that has existed since the beginning...',
    simplerExample: 'Imagine labeling boxes: JavaScript accidentally labeled the "empty" box as "stuff" instead of "nothing".',
  },
  // Concept 2: Control Flow
  {
    id: 'q3',
    conceptId: 'c2',
    question: 'What will this code output: for(let i=0; i<3; i++) { console.log(i) }',
    options: ['0, 1, 2', '1, 2, 3', '0, 1, 2, 3', 'undefined'],
    correctIndex: 0,
    explanationBrief: 'Loop starts at 0, runs while i<3, so outputs 0, 1, 2.',
    explanationDetailed: 'Let\'s trace through this loop step by step: 1) Initialize i=0, 2) Check i<3 (0<3 is true), log 0, 3) i++ makes i=1, 4) Check 1<3 (true), log 1, 5) i++ makes i=2, 6) Check 2<3 (true), log 2, 7) i++ makes i=3, 8) Check 3<3 (false), loop ends. The condition i<3 means we stop BEFORE reaching 3.',
    hint: 'Remember: the loop continues WHILE the condition is true, and < means "less than"...',
    simplerExample: 'Think of it like counting: "Start at 0, keep going while under 3, stop at 3"',
  },
  {
    id: 'q4',
    conceptId: 'c2',
    question: 'Which statement correctly describes the difference between == and ===?',
    options: [
      'They are the same',
      '=== compares values only, == compares types',
      '== compares values with type coercion, === compares values and types',
      '=== is faster but less accurate'
    ],
    correctIndex: 2,
    explanationBrief: '=== is strict equality (no type coercion), == is loose equality (with type coercion).',
    explanationDetailed: 'The double equals (==) performs type coercion before comparison, meaning it converts values to the same type first. For example, "5" == 5 is true because the string "5" is converted to number 5. The triple equals (===) is strict equality - it checks both value AND type without any conversion. So "5" === 5 is false because one is a string and one is a number.',
    hint: 'One of these operators tries to "help" by converting types automatically...',
    simplerExample: 'Think of == as a friendly comparison ("5 looks like 5 to me!") and === as a strict comparison ("5 the text is not 5 the number!").',
  },
  // Concept 3: Functions
  {
    id: 'q5',
    conceptId: 'c3',
    question: 'What is a closure in JavaScript?',
    options: [
      'A way to close a browser window',
      'A function that has access to variables from its outer scope',
      'A method to end a loop early',
      'A type of error handling'
    ],
    correctIndex: 1,
    explanationBrief: 'A closure is a function bundled with its lexical environment (outer variables).',
    explanationDetailed: 'A closure occurs when a function is defined inside another function and the inner function references variables from the outer function. Even after the outer function has finished executing, the inner function "remembers" and can access those outer variables. This is possible because JavaScript creates a "closure" - it bundles the function together with references to its surrounding state (the lexical environment).',
    hint: 'Think about a function that "remembers" something from where it was created...',
    simplerExample: 'Imagine a backpack: when you leave home (outer function), you take your backpack (closure) with you. The backpack still contains items from home that you can use anywhere.',
  },
  {
    id: 'q6',
    conceptId: 'c3',
    question: 'What does the arrow function () => {} return by default?',
    options: ['null', 'undefined', '0', 'empty object'],
    correctIndex: 1,
    explanationBrief: 'Functions without explicit return statement return undefined.',
    explanationDetailed: 'In JavaScript, any function (including arrow functions) that does not have an explicit return statement will return undefined by default. The arrow function () => {} has an empty body with no return, so it returns undefined. Note: if you write () => "hello", that implicitly returns "hello", but () => { "hello" } returns undefined because the curly braces create a function body that needs an explicit return.',
    hint: 'What happens when a function finishes without explicitly returning something?',
    simplerExample: 'If you ask someone a question and they just stare at you silently, the answer is "undefined" - they gave you nothing back.',
  },
  // Concept 4: Arrays & Objects
  {
    id: 'q7',
    conceptId: 'c4',
    question: 'What method would you use to add an element to the end of an array?',
    options: ['unshift()', 'push()', 'pop()', 'shift()'],
    correctIndex: 1,
    explanationBrief: 'push() adds to end, unshift() adds to beginning, pop() removes from end, shift() removes from beginning.',
    explanationDetailed: 'JavaScript arrays have four main methods for adding/removing elements: push() adds one or more elements to the END and returns the new length. pop() removes the LAST element and returns it. unshift() adds elements to the BEGINNING and returns the new length. shift() removes the FIRST element and returns it. Memory tip: "push" pushes onto the end, "shift" shifts everything over (from the front).',
    hint: 'Think about which direction you\'re "pushing" the element...',
    simplerExample: 'Imagine a line of people: push() is like someone joining at the back of the line, unshift() is like cutting to the front.',
  },
  {
    id: 'q8',
    conceptId: 'c4',
    question: 'How do you access the property "name" in object: const user = { name: "Alice" }',
    options: ['user[name]', 'user.name or user["name"]', 'user->name', 'user::name'],
    correctIndex: 1,
    explanationBrief: 'Use dot notation (user.name) or bracket notation (user["name"]).',
    explanationDetailed: 'JavaScript objects support two ways to access properties: Dot notation (user.name) is clean and commonly used when you know the exact property name at write-time. Bracket notation (user["name"]) is necessary when the property name is stored in a variable, contains special characters, or is determined at runtime. Both return the same value. Note: user[name] without quotes would look for a variable called "name", not the string "name".',
    hint: 'JavaScript has two syntaxes for accessing object properties...',
    simplerExample: 'Think of dot notation like calling someone by name directly: "Hey Alice!" Bracket notation is like looking up a name in a directory: find["Alice"].',
  },
]

export const getQuestionsByConceptId = (conceptId: string): QuizQuestion[] => {
  return QUIZ_QUESTIONS.filter(q => q.conceptId === conceptId)
}

export const getQuestionById = (questionId: string): QuizQuestion | undefined => {
  return QUIZ_QUESTIONS.find(q => q.id === questionId)
}
