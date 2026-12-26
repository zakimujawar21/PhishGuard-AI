
import { useState } from 'react'
import {
  ClipboardCheck,
  RotateCcw,
  Trophy,
  Check,
  ArrowRight,
  XCircle,
  CheckCircle2,
  BookOpen,
} from 'lucide-react'

const questions = [
  {
    question: 'What is phishing?',
    options: [
      'A computer hardware problem',
      'A social engineering attack',
      'A network connection type',
      'A software update',
    ],
    answer: 1,
    explanation: 'Phishing uses deceptive messages to manipulate people into unsafe actions.',
  },
  {
    question: 'Does HTTPS guarantee that a website is safe?',
    options: [
      'Yes, always',
      'No, not necessarily',
      'Only on mobile',
      'Only for banking',
    ],
    answer: 1,
    explanation: 'HTTPS encrypts the connection, but malicious websites can also use HTTPS.',
  },
  {
    question: 'Which is a warning sign in an email?',
    options: [
      'A familiar sender address',
      'An expected notification',
      'An unexpected request for sensitive information',
      'A normal newsletter',
    ],
    answer: 2,
    explanation: 'Unexpected requests for passwords or verification codes are suspicious.',
  },
  {
    question: 'What should you do with an unexpected suspicious link?',
    options: [
      'Open it immediately',
      'Share it with friends',
      'Enter your password',
      'Avoid opening it and verify the sender independently',
    ],
    answer: 3,
    explanation: 'Verify unexpected messages through a trusted communication channel.',
  },
  {
    question: 'What is MFA?',
    options: [
      'Multi-Factor Authentication',
      'Main File Access',
      'Multiple Firewall Application',
      'Managed File Analysis',
    ],
    answer: 0,
    explanation: 'MFA adds extra verification beyond just a password.',
  },
]

const card =
  'rounded-2xl border border-slate-400/10 bg-[#111B30] shadow-2xl shadow-black/20'

const primary =
  'flex items-center justify-center gap-2 rounded-xl bg-[#6D28D9] font-semibold text-white transition-colors hover:bg-[#7C3AED]'

function Quiz() {
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState(null)
  const [score, setScore] = useState(0)
  const [answers, setAnswers] = useState([])
  const [finished, setFinished] = useState(false)

  const question = questions[current]

  const handleNext = () => {
    const isCorrect = selected === question.answer

    setAnswers((prev) => [...prev, selected])

    if (isCorrect) {
      setScore((prev) => prev + 1)
    }

    if (current === questions.length - 1) {
      setFinished(true)
      return
    }

    setCurrent((prev) => prev + 1)
    setSelected(null)
  }

  const restart = () => {
    setCurrent(0)
    setSelected(null)
    setScore(0)
    setAnswers([])
    setFinished(false)
  }

  if (finished) {
    const percentage = Math.round((score / questions.length) * 100)

    const incorrectAnswers = questions
      .map((q, index) => ({
        ...q,
        questionNumber: index + 1,
        userAnswer: answers[index],
      }))
      .filter((q) => q.userAnswer !== q.answer)

    return (
      <div className="mx-auto max-w-3xl space-y-6 text-slate-100">
        <div className={`${card} p-6 text-center transition-all duration-300 sm:p-10`}>
          <Trophy className="mx-auto mb-3 text-violet-300" size={36} />

          <h1 className="text-2xl font-bold sm:text-3xl">
            Quiz Completed!
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Your cybersecurity awareness result
          </p>

          <div className="relative mx-auto my-7 size-44">
            <svg
              viewBox="0 0 120 120"
              className="size-full -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="#172239"
                strokeWidth="9"
              />

              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="#06B6D4"
                strokeWidth="9"
                pathLength="100"
                strokeDasharray={`${percentage} 100`}
                strokeLinecap={score > 0 ? 'round' : 'butt'}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-4xl font-bold tabular-nums">
                {score}/{questions.length}
              </p>
              <p className="text-xs text-slate-400">correct</p>
            </div>
          </div>

          <p className="mb-2 text-lg font-semibold text-cyan-300">
            {percentage}% Score
          </p>

          <p className="mb-7 text-sm text-slate-400">
            You answered {score} correctly and {incorrectAnswers.length} incorrectly.
          </p>

          {incorrectAnswers.length === 0 ? (
            <div className="mx-auto flex max-w-md items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-left">
              <CheckCircle2 className="shrink-0 text-emerald-400" size={24} />
              <div>
                <p className="font-semibold text-emerald-300">
                  Perfect Score!
                </p>
                <p className="text-sm text-slate-400">
                  Excellent work! You answered every question correctly.
                </p>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-md rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-left">
              <p className="font-semibold text-amber-300">
                Review your incorrect answers below
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Learn from your mistakes and strengthen your cybersecurity knowledge.
              </p>
            </div>
          )}
        </div>

        {incorrectAnswers.length > 0 && (
          <div className={`${card} space-y-5 p-5 sm:p-7`}>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-500/10 p-2.5 text-amber-300">
                <BookOpen size={23} />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  Answer Review
                </h2>
                <p className="text-sm text-slate-400">
                  {incorrectAnswers.length} question(s) need improvement
                </p>
              </div>
            </div>

            {incorrectAnswers.map((item) => (
              <div
                key={item.questionNumber}
                className="rounded-xl border border-slate-400/10 bg-[#080D1B] p-4 sm:p-5"
              >
                <div className="mb-3 flex items-center gap-2">
                  <XCircle size={18} className="text-red-400" />
                  <span className="text-xs font-semibold uppercase tracking-wide text-red-400">
                    Question {item.questionNumber} · Incorrect
                  </span>
                </div>

                <h3 className="mb-4 font-semibold leading-relaxed">
                  {item.question}
                </h3>

                <div className="space-y-3">
                  <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
                    <p className="mb-1 text-xs font-medium text-red-400">
                      Your Answer
                    </p>
                    <p className="text-sm text-slate-200">
                      {item.options[item.userAnswer]}
                    </p>
                  </div>

                  <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
                    <p className="mb-1 flex items-center gap-2 text-xs font-medium text-emerald-400">
                      <CheckCircle2 size={15} />
                      Correct Answer
                    </p>
                    <p className="text-sm text-slate-200">
                      {item.options[item.answer]}
                    </p>
                  </div>

                  <div className="rounded-lg bg-violet-500/10 p-3">
                    <p className="mb-1 text-xs font-medium text-violet-300">
                      Explanation
                    </p>
                    <p className="text-sm leading-relaxed text-slate-300">
                      {item.explanation}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={restart}
          className={`${primary} mx-auto w-full max-w-xs py-3.5`}
        >
          <RotateCcw size={18} />
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl text-slate-100">
      <header className="mb-6 flex items-start gap-4">
        <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
          <ClipboardCheck size={26} />
        </div>

        <div>
          <p className="text-sm font-medium text-cyan-400">
            Test your knowledge
          </p>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Security Quiz
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Test your understanding of phishing and online security.
          </p>
        </div>
      </header>

      <div className={`${card} p-5 sm:p-8`}>
        <p className="mb-3 text-sm font-medium text-slate-400">
          Question {current + 1} of {questions.length}
        </p>

        <div
          aria-hidden="true"
          className="mb-7 h-2 overflow-hidden rounded-full bg-[#172239]"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] transition-all duration-500"
            style={{
              width: `${((current + 1) / questions.length) * 100}%`,
            }}
          />
        </div>

        <div
          key={current}
          className="transition-opacity duration-300 starting:opacity-0"
        >
          <h2 className="mb-5 text-xl font-semibold sm:text-2xl">
            {question.question}
          </h2>

          <div className="space-y-3">
            {question.options.map((option, index) => (
              <button
                key={option}
                onClick={() => setSelected(index)}
                aria-pressed={selected === index}
                className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                  selected === index
                    ? 'border-violet-500 bg-violet-500/15 text-white ring-1 ring-violet-500'
                    : 'border-slate-400/15 bg-[#080D1B] text-slate-300 hover:border-violet-500/50 hover:bg-[#172239]'
                }`}
              >
                <span
                  className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-semibold ${
                    selected === index
                      ? 'bg-[#6D28D9] text-white'
                      : 'bg-[#172239] text-violet-300'
                  }`}
                >
                  {String.fromCharCode(65 + index)}
                </span>

                <span className="min-w-0 flex-1">{option}</span>

                <Check
                  size={18}
                  className={`shrink-0 text-violet-300 ${
                    selected === index ? '' : 'invisible'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <button
          disabled={selected === null}
          onClick={handleNext}
          className={`${primary} mt-7 w-full py-3.5 disabled:cursor-not-allowed disabled:opacity-40`}
        >
          {current === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  )
}

export default Quiz
