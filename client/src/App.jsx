
import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from 'react-router-dom'

import {
  LayoutDashboard,
  ScanSearch,
  GraduationCap,
  ClipboardCheck,
  ShieldCheck,
  Bell,
  UserCircle,
  ArrowUpRight,
  ShieldAlert,
  Activity,
  Link,
  LogOut,
  History,
  Menu,
  X,
} from 'lucide-react'

import API from './services/api'

import Learning from './pages/Learning'
import URLScanner from './pages/URLScanner'
import ScanHistory from './pages/ScanHistory'
import Quiz from './pages/Quiz'
import AdminDashboard from './pages/AdminDashboard'
import Login from './pages/Login'
import Register from './pages/Register'

const card = 'rounded-2xl border border-slate-400/10 bg-[#111B30]'
const textLink =
  'inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-violet-300 transition-colors hover:text-violet-200'
const iconButton =
  'rounded-lg p-2 text-slate-400 transition-colors hover:bg-[#172239] hover:text-slate-100'

function ProtectedRoute({ children, adminOnly = false }) {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  if (!token) return <Navigate to="/login" replace />

  if (adminOnly && user?.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}

function DashboardLayout() {
  const navigate = useNavigate()
  const [activePage, setActivePage] = useState('Dashboard')
  const [menuOpen, setMenuOpen] = useState(false)

  const [stats, setStats] = useState({
    totalScans: 0,
    legitimateURLs: 0,
    phishingURLs: 0,
    averageConfidence: 0,
  })

  const [statsLoading, setStatsLoading] = useState(true)

  const user = JSON.parse(localStorage.getItem('user') || 'null')

  // Fetch dashboard statistics
  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token')

      const response = await API.get('/scan/stats', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      setStats(response.data.data)
    } catch (error) {
      console.error('Dashboard stats error:', error)
    } finally {
      setStatsLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  // Listen for scan deletion events
  useEffect(() => {
    const handleScanDeleted = () => {
      fetchStats()
    }

    window.addEventListener('scanDeleted', handleScanDeleted)

    return () => {
      window.removeEventListener('scanDeleted', handleScanDeleted)
    }
  }, [])

  // Check account status
  useEffect(() => {
    let isLoggingOut = false

    const checkAccountStatus = async () => {
      if (isLoggingOut) return

      const token = localStorage.getItem('token')

      if (!token) {
        navigate('/login', { replace: true })
        return
      }

      try {
        await API.get('/protected', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
      } catch (error) {
        const status = error.response?.status

        if (status === 401 || status === 403) {
          isLoggingOut = true

          localStorage.removeItem('token')
          localStorage.removeItem('user')

          window.alert(
            'Your account has been deactivated. Contact the administrator.'
          )

          navigate('/login', { replace: true })
        }
      }
    }

    const interval = setInterval(checkAccountStatus, 3000)

    return () => clearInterval(interval)
  }, [navigate])

  const navigation = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'URL Scanner', icon: ScanSearch },
    { name: 'Scan History', icon: History },
    { name: 'Learning Center', icon: GraduationCap },
    { name: 'Security Quiz', icon: ClipboardCheck },
  ]

  if (user?.role === 'admin') {
    navigation.push({ name: 'Admin Dashboard', icon: ShieldCheck })
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen bg-[#080D1B] text-slate-100">
      {menuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col overflow-y-auto border-r border-slate-400/10 bg-[#0D1425] px-4 py-5 transition-all duration-200 md:visible md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          menuOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'
        }`}
      >
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="rounded-xl bg-gradient-to-b from-[#8B5CF6] to-[#6D28D9] p-2 text-white">
            <ShieldCheck size={22} />
          </div>

          <div>
            <p className="font-bold leading-tight tracking-tight">
              PhishGuard AI
            </p>
            <p className="text-xs text-slate-400">
              Security Platform
            </p>
          </div>

          <button
            onClick={() => setMenuOpen(false)}
            className={`${iconButton} ml-auto md:hidden`}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <p className="mb-2 px-3 text-xs font-medium text-slate-400">
          Main menu
        </p>

        <nav className="space-y-1">
          {navigation.map(({ name, icon: Icon }) => (
            <div
              key={name}
              className={
                name === 'Admin Dashboard'
                  ? 'mt-4 border-t border-slate-400/10 pt-4'
                  : ''
              }
            >
              <button
                onClick={() => {
                  setActivePage(name)
                  setMenuOpen(false)
                }}
                aria-current={activePage === name ? 'page' : undefined}
                className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  activePage === name
                    ? 'bg-violet-500/15 text-white'
                    : 'text-slate-400 hover:bg-[#172239] hover:text-slate-100'
                }`}
              >
                {activePage === name && (
                  <span className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-[#8B5CF6]" />
                )}

                <Icon
                  size={18}
                  className={
                    activePage === name ? 'text-violet-300' : ''
                  }
                />

                {name}
              </button>
            </div>
          ))}
        </nav>

        <div className="mt-auto pt-6">
          <div className="rounded-xl border border-slate-400/10 bg-[#111B30] p-4">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <ShieldCheck className="text-cyan-400" size={17} />
              Stay Protected
            </p>

            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Learn to recognize suspicious links and online threats.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="min-w-0 flex-1">
        {/* Header */}
        <header className="sticky top-0 z-20 flex h-18 items-center justify-between gap-3 border-b border-slate-400/10 bg-[#080D1B]/90 px-4 backdrop-blur sm:px-6 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              className={`${iconButton} md:hidden`}
              aria-label="Open menu"
              aria-expanded={menuOpen}
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0">
              <p className="text-xs text-slate-400">Workspace</p>
              <h2 className="truncate text-lg font-semibold">
                {activePage}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-3">
            <button className={iconButton} aria-label="Notifications">
              <Bell size={19} />
            </button>

            <div className="flex items-center gap-2 border-l border-slate-400/15 pl-2 sm:pl-4">
              <UserCircle size={28} className="text-violet-400" />

              <span className="hidden max-w-40 truncate text-sm font-medium sm:block">
                {user?.name || 'User'}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg p-2 text-sm text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
              title="Logout"
            >
              <LogOut size={18} />
              <span className="hidden sm:block">Logout</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <section className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-10">
          {activePage === 'URL Scanner' ? (
            <URLScanner />
          ) : activePage === 'Scan History' ? (
            <ScanHistory />
          ) : activePage === 'Learning Center' ? (
            <Learning />
          ) : activePage === 'Security Quiz' ? (
            <Quiz />
          ) : activePage === 'Admin Dashboard' && user?.role === 'admin' ? (
            <AdminDashboard />
          ) : (
            <>
              {/* Dashboard Heading */}
              <div className="mb-8">
                <p className="text-sm font-medium text-cyan-400">
                  Welcome back!
                </p>

                <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                  Security Overview
                </h1>

                <p className="mt-2 text-sm text-slate-400">
                  Monitor your cybersecurity awareness and activity.
                </p>
              </div>

              {/* Live Statistics Cards */}
              <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: 'URLs Scanned',
                    value: stats.totalScans,
                    icon: Link,
                    tone: 'bg-violet-500/10 text-violet-300',
                  },
                  {
                    label: 'Safe URLs',
                    value: stats.legitimateURLs,
                    icon: ShieldCheck,
                    tone: 'bg-green-500/10 text-green-400',
                  },
                  {
                    label: 'Risky URLs',
                    value: stats.phishingURLs,
                    icon: ShieldAlert,
                    tone: 'bg-red-500/10 text-red-400',
                  },
                  {
                    label: 'Average Confidence',
                    value: `${stats.averageConfidence}%`,
                    icon: Activity,
                    tone: 'bg-cyan-500/10 text-cyan-400',
                  },
                ].map(({ label, value, icon: Icon, tone }) => (
                  <div
                    key={label}
                    className={`${card} p-5 transition-colors hover:border-slate-400/25`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-slate-400">
                        {label}
                      </p>

                      <div className={`rounded-lg p-2 ${tone}`}>
                        <Icon size={18} />
                      </div>
                    </div>

                    <h3 className="mt-3 text-3xl font-bold tabular-nums">
                      {statsLoading ? (
                        <span className="animate-pulse text-slate-500">
                          ...
                        </span>
                      ) : (
                        value
                      )}
                    </h3>

                    <p className="mt-1 text-xs text-slate-400">
                      Based on your saved URL scans
                    </p>
                  </div>
                ))}
              </div>

              {/* Quick Scan and Learning */}
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                <div className={`${card} p-5 sm:p-6 xl:col-span-2`}>
                  <div className="mb-5 flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold">
                        Quick URL Scan
                      </h3>

                      <p className="mt-1 text-sm text-slate-400">
                        Check a URL for potential risk indicators.
                      </p>
                    </div>

                    <div className="rounded-lg bg-violet-500/10 p-2.5 text-violet-300">
                      <ScanSearch size={22} />
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                      type="text"
                      aria-label="URL to analyze"
                      placeholder="Enter a URL to analyze..."
                      className="min-w-0 flex-1 rounded-xl border border-slate-400/20 bg-[#080D1B] px-4 py-3 outline-none focus:border-cyan-500"
                    />

                    <button
                      onClick={() => setActivePage('URL Scanner')}
                      className="flex items-center justify-center gap-2 rounded-xl bg-[#6D28D9] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#7C3AED]"
                    >
                      Scan URL
                      <ArrowUpRight size={18} />
                    </button>
                  </div>

                  <p className="mt-3 text-xs text-slate-400">
                    Open the URL Scanner to analyze a website address.
                  </p>
                </div>

                <div className={`${card} flex flex-col items-start p-5 sm:p-6`}>
                  <div className="mb-4 rounded-lg bg-cyan-500/10 p-2.5 text-cyan-400">
                    <GraduationCap size={22} />
                  </div>

                  <h3 className="text-lg font-semibold">
                    Security Learning
                  </h3>

                  <p className="mt-1 mb-5 text-sm text-slate-400">
                    Improve your awareness of phishing and online threats.
                  </p>

                  <button
                    onClick={() => setActivePage('Learning Center')}
                    className={`${textLink} mt-auto`}
                  >
                    Explore Learning <ArrowUpRight size={16} />
                  </button>
                </div>
              </div>

              {/* Recent Activity */}
              <div className={`${card} mt-4 flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:p-6`}>
                <div className="rounded-lg bg-[#172239] p-2.5 text-slate-300">
                  <History size={22} />
                </div>

                <div className="flex-1">
                  <h3 className="text-lg font-semibold">
                    Recent Activity
                  </h3>

                  <p className="text-sm text-slate-400">
                    Your URL scan records are available in Scan History.
                  </p>
                </div>

                <button
                  onClick={() => setActivePage('Scan History')}
                  className={textLink}
                >
                  View Scan History <ArrowUpRight size={16} />
                </button>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
