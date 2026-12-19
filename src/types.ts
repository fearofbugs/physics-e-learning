export type SubjectId = 'physics' | 'chemistry' | 'biology'

export type Simulation =
  | 'mechanical' | 'work' | 'refraction' | 'prism' | 'total'
  | 'lens' | 'ohm' | 'series' | 'parallel' | 'electric'
  | 'induction' | 'ac' | 'earth' | 'renewable'

export type Difficulty = 'nhan-biet' | 'thong-hieu' | 'van-dung'

export type ConceptStep = {
  title: string
  explanation: string
  analogy?: string
  observePrompt?: string
}

export type FormulaItem = {
  label: string
  latex: string
  symbols: string
  condition?: string
}

export type WorkedExample = {
  id: string
  title: string
  problem: string
  hint?: string
  steps: string[]
  finalAnswer: string
}

export type McqExercise = {
  id: string
  kind: 'mcq'
  difficulty: Difficulty
  prompt: string
  options: string[]
  answer: number
  solution: string
}

export type NumericExercise = {
  id: string
  kind: 'numeric'
  difficulty: Difficulty
  prompt: string
  unit: string
  expected: number
  tolerance: number
  placeholder?: string
  solution: string
}

export type EssayExercise = {
  id: string
  kind: 'essay'
  difficulty: Difficulty
  prompt: string
  rubric: string
  sampleSolution: string
}

export type Exercise = McqExercise | NumericExercise | EssayExercise

export type Lesson = {
  id: number
  subject: SubjectId
  title: string
  topic: string
  topicNo: number
  opening: string
  goals: string[]
  prompt: string
  simple: string
  steps: ConceptStep[]
  formulas: FormulaItem[]
  misconceptions: string[]
  recap: string[]
  examples: WorkedExample[]
  exercises: Exercise[]
  simulation: Simulation
  source: string
}

export type Topic = {
  no: number
  subject: SubjectId
  title: string
  color: string
}

export type TopicReview = {
  topicNo: number
  title: string
  summaryPoints: string[]
  keyFormulas: FormulaItem[]
  exercises: Exercise[]
}

export type UserRole = 'student' | 'mentor'

export type Profile = {
  id: string
  email: string
  display_name: string
  role: UserRole
}

export type EssayEvaluation = {
  score: number
  maxScore: number
  feedback: string
  strengths: string[]
  improvements: string[]
  isAutomated: true
  evaluatedAt: string
}

export type EssaySubmission = {
  id?: string
  user_id?: string
  lesson_id: number
  exercise_id: string
  answer_text: string
  ai_evaluation: EssayEvaluation | null
  mentor_feedback: string | null
  mentor_score: number | null
  updated_at: string
}

export type Assignment = {
  id: string
  student_id: string
  mentor_id: string
  lesson_id: number
  title: string
  note: string | null
  due_date: string | null
  status: 'pending' | 'submitted' | 'reviewed'
  created_at: string
}
