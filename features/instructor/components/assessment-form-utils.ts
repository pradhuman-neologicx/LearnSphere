import type { InstructorDraftQuestion } from '@/features/instructor/components/assessment-editor-modal'

export type NormalizedQuestionInput = {
  id?: string
  type: 'mcq' | 'true-false'
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
  points: number
}

export function validateAssessmentDraft({
  title,
  description,
  durationMinutes,
  passingScore,
  selectedStudentIds,
  draftQuestions,
}: {
  title: string
  description: string
  durationMinutes: string
  passingScore: string
  selectedStudentIds: string[]
  draftQuestions: InstructorDraftQuestion[]
}): string | null {
  if (!title.trim()) return 'Please enter an assessment title.'
  if (!description.trim()) return 'Please enter a short description or instructions.'
  const dur = Number(durationMinutes)
  if (Number.isNaN(dur) || dur < 1) return 'Duration must be at least 1 minute.'
  const pass = Number(passingScore)
  if (Number.isNaN(pass) || pass < 1 || pass > 100) {
    return 'Passing score must be between 1% and 100%.'
  }
  if (selectedStudentIds.length === 0) {
    return 'Please assign this assessment to at least one student.'
  }
  if (draftQuestions.length === 0) {
    return 'Add at least one question to the assessment.'
  }

  for (let i = 0; i < draftQuestions.length; i++) {
    const q = draftQuestions[i]
    if (!q.prompt.trim()) return `Question ${i + 1} needs a prompt.`
    const pts = Number(q.points)
    if (Number.isNaN(pts) || pts <= 0) {
      return `Question ${i + 1} points must be greater than 0.`
    }
    if (q.type === 'mcq') {
      const cleaned = q.options.map((o) => o.trim()).filter(Boolean)
      if (cleaned.length < 2) {
        return `Question ${i + 1} needs at least 2 filled options.`
      }
      if (!q.options[q.correctIndex]?.trim()) {
        return `Question ${i + 1}: select a non-empty option as the correct answer.`
      }
    }
  }
  return null
}

export function normalizeDraftQuestions(
  draftQuestions: InstructorDraftQuestion[],
): NormalizedQuestionInput[] {
  return draftQuestions.map((q) => {
    if (q.type === 'true-false') {
      return {
        ...(q.id ? { id: q.id } : {}),
        type: 'true-false' as const,
        prompt: q.prompt.trim(),
        options: ['True', 'False'],
        correctIndex: Math.min(q.correctIndex, 1),
        explanation: q.explanation.trim(),
        points: Math.round(Number(q.points)),
      }
    }
    const keptOptions: string[] = []
    let mappedCorrect = 0
    q.options.forEach((opt, idx) => {
      const trimmed = opt.trim()
      if (!trimmed) return
      if (idx === q.correctIndex) mappedCorrect = keptOptions.length
      keptOptions.push(trimmed)
    })
    return {
      ...(q.id ? { id: q.id } : {}),
      type: 'mcq' as const,
      prompt: q.prompt.trim(),
      options: keptOptions,
      correctIndex: mappedCorrect,
      explanation: q.explanation.trim(),
      points: Math.round(Number(q.points)),
    }
  })
}
