import { useState, useEffect } from 'react'
import {
  BookOpen,
  ShieldAlert,
  Mail,
  Link,
  LockKeyhole,
  ChevronRight,
  CheckCircle2,
  GraduationCap,
  ArrowLeft,
  Clock,
  ShieldCheck,
} from 'lucide-react'
import API from '../services/api'

const lessons = [
  {
    id: 1,
    title: 'Introduction to Phishing',
    category: 'Fundamentals',
    duration: '5 min',
    icon: Mail,
    description: 'Understand phishing attacks and how attackers use deceptive messages.',
    points: [
      'Phishing is a form of social engineering.',
      'Messages may impersonate trusted organizations.',
      'Attackers try to manipulate people into unsafe actions.',
    ],
    sections: [
      {
        heading: 'What is Phishing?',
        content:
          'Phishing is a type of social engineering attack where someone uses deceptive messages to trick people into revealing sensitive information or performing unsafe actions.',
      },
      {
        heading: 'How Does Phishing Work?',
        content:
          'An attacker may pretend to represent a trusted organization, such as a bank or an online service. The message may create urgency and encourage the recipient to click a link or share information.',
      },
      {
        heading: 'Common Warning Signs',
        content:
          'Unexpected messages, unusual sender addresses, urgent language and unexpected requests for sensitive information are common warning signs.',
      },
      {
        heading: 'Example',
        content:
          'Imagine receiving an unexpected email claiming that your account needs immediate verification. Instead of following its instructions, independently visit the official website or contact the organization through a trusted channel.',
      },
    ],
  },
  {
    id: 2,
    title: 'Identifying Suspicious URLs',
    category: 'URL Security',
    duration: '7 min',
    icon: Link,
    description: 'Learn to recognize warning signs in website addresses.',
    points: [
      'Check for misspelled domain names.',
      'Be cautious of unexpected subdomains.',
      'HTTPS alone does not guarantee a website is trustworthy.',
    ],
    sections: [
      {
        heading: 'What is a URL?',
        content:
          'A URL (Uniform Resource Locator) is the address used to locate a resource on the internet. It can contain a protocol, domain name, path and query parameters.',
      },
      {
        heading: 'Check the Domain Name',
        content:
          'The domain name is an important part of a URL. Look carefully for misspellings, unexpected characters and names that imitate trusted organizations.',
      },
      {
        heading: 'Understand Subdomains',
        content:
          'Subdomains appear before the main domain. Always identify the actual registered domain instead of trusting a familiar word appearing somewhere in the address.',
      },
      {
        heading: 'HTTPS and Website Safety',
        content:
          'HTTPS encrypts the connection between your browser and a website. However, it does not prove that the website itself is legitimate or trustworthy.',
      },
      {
        heading: 'Example',
        content:
          'If an unexpected message contains a website address that looks similar to your bank’s official domain, do not trust it based on appearance alone. Verify the address using the bank’s official app or known website.',
      },
    ],
  },
  {
    id: 3,
    title: 'Recognizing Email Threats',
    category: 'Email Security',
    duration: '6 min',
    icon: ShieldAlert,
    description: 'Understand common warning signs found in suspicious emails.',
    points: [
      'Unexpected requests for sensitive information.',
      'Unusual sender addresses.',
      'Unexpected attachments or urgent requests.',
    ],
    sections: [
      {
        heading: 'Understanding Email Threats',
        content:
          'Suspicious emails may attempt to manipulate recipients into sharing information, opening unexpected attachments or visiting untrusted websites.',
      },
      {
        heading: 'Check the Sender',
        content:
          'Look carefully at the complete sender address. A display name may look familiar even when the actual email address belongs to an unrelated domain.',
      },
      {
        heading: 'Watch for Urgency',
        content:
          'Messages that pressure you to act immediately, threaten account closure or promise unexpected rewards deserve additional verification.',
      },
      {
        heading: 'Attachments and Links',
        content:
          'Be cautious with unexpected attachments and links. Verify the message through an independent trusted channel before taking action.',
      },
      {
        heading: 'Example',
        content:
          'An unexpected email claiming to be from a delivery company asks you to provide personal details through a link. Check the delivery status using the company’s official website instead.',
      },
    ],
  },
  {
    id: 4,
    title: 'Password & Account Safety',
    category: 'Account Security',
    duration: '5 min',
    icon: LockKeyhole,
    description: 'Learn good practices for protecting online accounts.',
    points: [
      'Use unique passwords for different accounts.',
      'Enable multi-factor authentication.',
      'Never share passwords or verification codes.',
    ],
    sections: [
      {
        heading: 'Why Password Security Matters',
        content:
          'Passwords help protect personal accounts and information. Reusing the same password across multiple services increases the impact if one account is compromised.',
      },
      {
        heading: 'Use Unique Passwords',
        content:
          'Create a different, strong password for every important account. A reputable password manager can help organize unique passwords.',
      },
      {
        heading: 'Multi-Factor Authentication',
        content:
          'Multi-factor authentication (MFA) adds another verification step beyond a password. It makes unauthorized account access more difficult.',
      },
      {
        heading: 'Protect Verification Codes',
        content:
          'Never share one-time passwords, recovery codes or verification codes with someone who contacts you unexpectedly.',
      },
      {
        heading: 'Example',
        content:
          'If someone calls claiming to be from customer support and asks for your one-time verification code, do not share it. Contact the service through its official support channel.',
      },
    ],
  },
]

const card = 'rounded-2xl border border-slate-400/10 bg-[#111B30]'
const iconBox = 'w-fit rounded-xl bg-violet-500/10 p-3 text-violet-300'
const primary = 'bg-[#6D28D9] text-white hover:bg-[#7C3AED]'

function Learning() {
  const [completed, setCompleted] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [selectedLesson, setSelectedLesson] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const token = localStorage.getItem('token')

        const response = await API.get('/learning/progress', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        setCompleted(response.data.completedLessons || [])
      } catch (err) {
        console.error('Learning progress error:', err)
        setError('Unable to load learning progress. Please refresh.')
      } finally {
        setLoading(false)
      }
    }

    fetchProgress()
  }, [])

  const toggleComplete = async (id) => {
    if (saving) return

    const updatedCompleted = completed.includes(id)
      ? completed.filter((item) => item !== id)
      : [...completed, id]

    setSaving(true)
    setError('')

    try {
      const token = localStorage.getItem('token')

      const response = await API.put(
        '/learning/progress',
        { completedLessons: updatedCompleted },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      setCompleted(response.data.completedLessons || [])
    } catch (err) {
      console.error('Learning save error:', err)
      setError('Unable to save progress. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const progress = Math.round(
    (completed.length / lessons.length) * 100
  )

  if (loading) {
    return (
      <div role="status" className="py-20 text-center text-slate-400">
        <GraduationCap size={32} className="mx-auto mb-3 animate-pulse text-cyan-400" />
        Loading your learning progress...
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl text-slate-100">
      {error && (
        <div role="alert" className="mb-5 rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {selectedLesson ? (
        <div className="mx-auto max-w-3xl">
          <button
            onClick={() => setSelectedLesson(null)}
            className="mb-5 flex items-center gap-2 rounded-md text-sm font-semibold text-violet-300 hover:text-violet-200"
          >
            <ArrowLeft size={18} />
            Back to Learning Center
          </button>

          <article className={`${card} p-5 sm:p-8`}>
            <div className="mb-5 flex items-center gap-3">
              <div className={iconBox}>
                <selectedLesson.icon size={26} />
              </div>
              <div>
                <p className="text-sm font-medium text-cyan-400">{selectedLesson.category}</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                  <Clock size={13} />
                  {selectedLesson.duration}
                </p>
              </div>
            </div>

            <h1 className="text-2xl font-bold sm:text-3xl">{selectedLesson.title}</h1>
            <p className="mb-7 mt-2 border-b border-slate-400/10 pb-6 text-slate-400">
              {selectedLesson.description}
            </p>

            <div className="space-y-7">
              {selectedLesson.sections.map((section, index) => (
                <section key={index}>
                  <h2 className="mb-2 text-lg font-semibold">
                    <span className="mr-2 text-violet-400">{index + 1}.</span>
                    {section.heading}
                  </h2>
                  <p className="leading-7 text-slate-300">{section.content}</p>
                </section>
              ))}
            </div>

            <div className="mt-8 rounded-xl border border-cyan-500/20 bg-[#172239] p-5">
              <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
                <ShieldCheck className="text-cyan-400" size={20} />
                Key Takeaways
              </h2>
              <ul className="space-y-3">
                {selectedLesson.points.map((point) => (
                  <li key={point} className="flex gap-2 text-sm text-slate-300">
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-cyan-400" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-400/10 pt-6">
              {completed.includes(selectedLesson.id) ? (
                <span className="flex items-center gap-2 text-green-400">
                  <CheckCircle2 size={19} />
                  Lesson Completed
                </span>
              ) : (
                <span className="text-sm text-slate-400">
                  Finished reading? Mark this lesson complete.
                </span>
              )}

              <button
                onClick={() => toggleComplete(selectedLesson.id)}
                disabled={saving}
                className={`rounded-xl px-5 py-3 text-sm font-semibold transition-colors disabled:opacity-50 ${
                  completed.includes(selectedLesson.id)
                    ? 'border border-slate-400/20 bg-[#172239] text-white hover:border-slate-400/40'
                    : primary
                }`}
              >
                {saving
                  ? 'Saving...'
                  : completed.includes(selectedLesson.id)
                    ? 'Undo Completion'
                    : 'Mark as Complete'}
              </button>
            </div>
          </article>
        </div>
      ) : (
        <div>
          <header className="mb-6 flex items-start gap-4">
            <div className={iconBox}>
              <BookOpen size={26} />
            </div>
            <div>
              <p className="text-sm font-medium text-cyan-400">Knowledge hub</p>
              <h1 className="text-2xl font-bold sm:text-3xl">Learning Center</h1>
              <p className="mt-1 text-sm text-slate-400">
                Build your cybersecurity awareness one lesson at a time.
              </p>
            </div>
          </header>

          <div className={`${card} mb-5 p-5 sm:p-6`}>
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">Your Learning Progress</h2>
                <p className="mt-1 text-sm text-slate-400">
                  {completed.length} of {lessons.length} lessons completed
                </p>
              </div>
              <p className="text-3xl font-bold tabular-nums text-cyan-400">
                {progress}%<span className="sr-only"> completed</span>
              </p>
            </div>
            <div aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-[#172239]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {lessons.map((lesson) => {
              const Icon = lesson.icon
              const isComplete = completed.includes(lesson.id)

              return (
                <div
                  key={lesson.id}
                  className={`flex flex-col rounded-2xl border bg-[#111B30] p-5 shadow-lg shadow-black/20 transition-colors sm:p-6 ${
                    isComplete
                      ? 'border-green-500/30 hover:border-green-500/50'
                      : 'border-slate-400/10 hover:border-violet-500/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className={iconBox}>
                      <Icon size={22} />
                    </div>
                    {isComplete && (
                      <span className="flex items-center gap-1 rounded-full bg-green-500/10 px-2.5 py-1 text-xs font-semibold text-green-400">
                        <CheckCircle2 size={14} />
                        Completed
                      </span>
                    )}
                  </div>

                  <p className="mt-4 text-xs font-medium text-cyan-400">{lesson.category}</p>
                  <h3 className="mt-1 text-lg font-semibold">{lesson.title}</h3>
                  <p className="mb-5 mt-2 text-sm text-slate-400">{lesson.description}</p>

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-400/10 pt-4">
                    <span className="flex items-center gap-2 text-xs text-slate-400">
                      <Clock size={15} />
                      {lesson.duration}
                    </span>
                    <button
                      onClick={() => setSelectedLesson(lesson)}
                      className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                        isComplete ? 'border border-slate-400/20 bg-[#172239] text-white hover:border-slate-400/40' : primary
                      }`}
                    >
                      {isComplete ? 'Review Lesson' : 'Start Lesson'}
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default Learning