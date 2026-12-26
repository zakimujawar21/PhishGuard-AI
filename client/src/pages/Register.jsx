import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ShieldCheck,
  ScanSearch,
  GraduationCap,
  History,
  User,
  Mail,
  Lock,
  LoaderCircle,
  CircleAlert,
} from 'lucide-react'
import API from '../services/api'

const features = [
  { icon: ScanSearch, title: 'Check suspicious links', text: 'Assess a URL for risk indicators before you trust it.' },
  { icon: GraduationCap, title: 'Build awareness', text: 'Learn how phishing works and test yourself with quizzes.' },
  { icon: History, title: 'Keep track', text: 'Review the URLs you have scanned in one place.' },
]

const inputClass =
  'h-12 w-full rounded-xl border border-slate-400/20 bg-[#080D1B] pl-11 pr-4 text-slate-100 outline-none transition-colors placeholder:text-slate-500 focus:border-cyan-500'
const iconClass =
  'pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400'

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="rounded-xl bg-gradient-to-b from-[#8B5CF6] to-[#6D28D9] p-2 text-white">
        <ShieldCheck size={24} />
      </div>
      <span className="text-lg font-bold tracking-tight text-slate-100">PhishGuard AI</span>
    </div>
  )
}

function Register() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await API.post('/auth/register', formData)
      navigate('/login', {
        state: { message: 'Registration successful! Please login.' },
      })
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen bg-[#080D1B] text-slate-100 lg:grid-cols-[1.1fr_1fr]">
      {/* Brand panel (desktop) */}
      <aside className="hidden flex-col justify-between gap-12 border-r border-slate-400/10 bg-[#0D1425] p-12 lg:flex xl:p-16">
        <Brand />

        <div className="max-w-md">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Build your defense against phishing.
          </h2>
          <p className="mt-4 text-slate-400">
            Create an account to check links and sharpen your security awareness.
          </p>

          <ul className="mt-10 divide-y divide-slate-400/10 rounded-2xl border border-slate-400/10 bg-[#111B30]">
            {features.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4 p-5">
                <div className="h-fit rounded-lg bg-[#172239] p-2 text-cyan-400">
                  <Icon size={19} />
                </div>
                <div>
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="mt-1 text-sm text-slate-400">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-slate-400">Stay alert. Verify before you trust.</p>
      </aside>

      {/* Form */}
      <main className="flex flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="mb-8 lg:hidden">
          <Brand />
        </div>

        <div className="w-full max-w-md rounded-2xl border border-slate-400/10 bg-[#111B30] p-6 shadow-2xl shadow-black/30 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight">Create Account</h1>
          <p className="mb-7 mt-2 text-sm text-slate-400">
            Join PhishGuard AI and improve your security awareness.
          </p>

          {error && (
            <div role="alert" className="mb-5 flex gap-2.5 rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-sm text-red-400">
              <CircleAlert size={18} className="shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="name" className="text-sm font-medium text-slate-300">
                Full Name
              </label>
              <div className="relative mt-2">
                <User size={18} className={iconClass} />
                <input
                  id="name"
                  type="text"
                  name="name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder="Enter your name"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="text-sm font-medium text-slate-300">
                Email Address
              </label>
              <div className="relative mt-2">
                <Mail size={18} className={iconClass} />
                <input
                  id="email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="text-sm font-medium text-slate-300">
                Password
              </label>
              <div className="relative mt-2">
                <Lock size={18} className={iconClass} />
                <input
                  id="password"
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={8}
                  className={inputClass}
                  placeholder="Minimum 8 characters"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#6D28D9] bg-none font-semibold text-white transition-colors hover:bg-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && <LoaderCircle size={18} className="animate-spin" />}
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-violet-300 hover:text-violet-200">
              Login
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}

export default Register