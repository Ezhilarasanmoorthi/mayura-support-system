import { SUGGESTED_QUESTIONS } from '@/utils/chatConfig'

interface SuggestedQuestionsProps {
  onSelect: (question: string) => void
  disabled?: boolean
}

export function SuggestedQuestions({
  onSelect,
  disabled = false,
}: SuggestedQuestionsProps) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {SUGGESTED_QUESTIONS.map((question) => (
        <button
          key={question}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(question)}
          className="rounded-full border bg-background px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-50"
        >
          {question}
        </button>
      ))}
    </div>
  )
}