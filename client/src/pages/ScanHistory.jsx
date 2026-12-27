
import { useEffect, useMemo, useState } from 'react'
import {
  History,
  ShieldCheck,
  ShieldAlert,
  LoaderCircle,
  AlertTriangle,
  Search,
  Filter,
  Globe,
  Trash2,
} from 'lucide-react'
import API from '../services/api'

const card = 'rounded-2xl border border-slate-400/10 bg-[#111B30]'
const control =
  'h-11 rounded-xl border bg-[#080D1B] text-sm outline-none transition-colors focus:border-cyan-500'

function RiskBadge({ risk }) {
  const phishing = risk === 'Phishing'
  const Icon = phishing ? ShieldAlert : ShieldCheck

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${phishing
          ? 'border-red-500/30 bg-red-500/10 text-red-400'
          : 'border-green-500/30 bg-green-500/10 text-green-400'
        }`}
    >
      <Icon size={14} />
      {risk}
    </span>
  )
}

function Confidence({ value, risk }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-14 shrink-0 font-semibold tabular-nums">
        {value}%
      </span>

      <div
        aria-hidden="true"
        className="h-1.5 w-20 overflow-hidden rounded-full bg-[#172239]"
      >
        <div
          className={`h-full rounded-full ${risk === 'Phishing' ? 'bg-red-500' : 'bg-green-500'
            }`}
          style={{
            width: `${Math.min(100, Math.max(0, Number(value) || 0))}%`,
          }}
        />
      </div>
    </div>
  )
}

function ScanHistory() {
  const [scans, setScans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [deletingId, setDeletingId] = useState(null)
  const [message, setMessage] = useState('')

  const fetchHistory = async () => {
    try {
      setError('')
      const token = localStorage.getItem('token')

      const response = await API.get('/scan/history', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      setScans(response.data.data || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load scan history.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHistory()
  }, [])

  // Delete individual scan
  const handleDelete = async (scanId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this scan record? This action cannot be undone.'
    )

    if (!confirmed) return

    try {
      setDeletingId(scanId)
      setMessage('')
      setError('')

      const token = localStorage.getItem('token')

      const response = await API.delete(`/scan/${scanId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      // Remove deleted scan from UI
      setScans((previousScans) =>
        previousScans.filter((scan) => scan._id !== scanId)
      )

      setMessage(
        response.data.message || 'Scan deleted successfully.'
      )

      // Notify App.jsx to refresh dashboard statistics
      window.dispatchEvent(new Event('scanDeleted'))
      
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete scan. Please try again.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  const phishingCount = scans.filter(
    (scan) => scan.risk === 'Phishing'
  ).length

  const legitimateCount = scans.filter(
    (scan) => scan.risk === 'Legitimate'
  ).length

  const filteredScans = useMemo(() => {
    return scans.filter((scan) => {
      const matchesSearch = scan.url
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesFilter =
        filter === 'All' || scan.risk === filter

      return matchesSearch && matchesFilter
    })
  }, [scans, search, filter])

  const statistics = [
    {
      label: 'Total Scans',
      value: scans.length,
      icon: Globe,
      tone: 'bg-violet-500/10 text-violet-300',
    },
    {
      label: 'Phishing Detected',
      value: phishingCount,
      icon: ShieldAlert,
      tone: 'bg-red-500/10 text-red-400',
    },
    {
      label: 'Legitimate URLs',
      value: legitimateCount,
      icon: ShieldCheck,
      tone: 'bg-green-500/10 text-green-400',
    },
  ]

  return (
    <div className="mx-auto max-w-6xl text-slate-100">
      <header className="mb-6 flex items-start gap-4">
        <div className="rounded-xl border border-violet-400/20 bg-violet-500/10 p-3 text-violet-300">
          <History size={26} />
        </div>

        <div>
          <p className="text-sm font-medium text-cyan-400">
            Your activity
          </p>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Scan History
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            View and manage your previously analyzed URLs and their AI results.
          </p>
        </div>
      </header>

      {!loading && !error && (
        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {statistics.map(({ label, value, icon: Icon, tone }) => (
            <div
              key={label}
              className={`${card} flex items-center gap-4 p-5 transition-colors hover:border-slate-400/25`}
            >
              <div className={`rounded-xl p-3 ${tone}`}>
                <Icon size={22} />
              </div>

              <div>
                <p className="text-sm text-slate-400">{label}</p>
                <h2 className="text-2xl font-bold tabular-nums">
                  {value}
                </h2>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className={`${card} p-4 sm:p-6`}>
        {loading ? (
          <div
            role="status"
            className="flex flex-col items-center gap-3 py-14 text-sm text-slate-400"
          >
            <LoaderCircle
              className="animate-spin text-cyan-400"
              size={30}
            />
            Loading scan history...
          </div>
        ) : error && scans.length === 0 ? (
          <p
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-400"
          >
            <AlertTriangle size={18} className="shrink-0" />
            {error}
          </p>
        ) : scans.length === 0 ? (
          <div className="py-14 text-center">
            <History
              className="mx-auto mb-4 text-slate-500"
              size={40}
            />
            <h2 className="text-lg font-semibold">
              No scan history yet
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Your completed URL scans will appear here.
            </p>
          </div>
        ) : (
          <>
            {message && (
              <p
                role="status"
                className="mb-4 rounded-xl border border-green-500/25 bg-green-500/10 p-3 text-sm text-green-400"
              >
                {message}
              </p>
            )}

            {error && (
              <p
                role="alert"
                className="mb-4 rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-sm text-red-400"
              >
                {error}
              </p>
            )}

            <div className="mb-4 flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  aria-label="Search scanned URLs"
                  placeholder="Search scanned URLs..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={`${control} w-full pl-11 pr-4 ${search
                      ? 'border-violet-500'
                      : 'border-slate-400/20'
                    }`}
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter
                  size={18}
                  className={
                    filter === 'All'
                      ? 'text-slate-400'
                      : 'text-violet-300'
                  }
                />

                <select
                  aria-label="Filter by result"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className={`${control} flex-1 px-3 sm:w-44 ${filter === 'All'
                      ? 'border-slate-400/20'
                      : 'border-violet-500'
                    }`}
                >
                  <option value="All">All Results</option>
                  <option value="Phishing">Phishing</option>
                  <option value="Legitimate">Legitimate</option>
                </select>
              </div>
            </div>

            <p className="mb-3 text-sm text-slate-400">
              Showing {filteredScans.length} of {scans.length} scans
            </p>

            {filteredScans.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-400/20 py-10 text-center text-sm text-slate-400">
                No matching scan records found.
              </div>
            ) : (
              <>
                {/* Desktop table */}
                <table className="hidden w-full table-fixed text-left text-sm lg:table">
                  <thead className="bg-[#172239] text-xs text-slate-400">
                    <tr>
                      <th className="w-[32%] rounded-l-lg px-4 py-3 font-semibold">
                        URL
                      </th>
                      <th className="w-[16%] px-4 py-3 font-semibold">
                        Risk Result
                      </th>
                      <th className="w-[19%] px-4 py-3 font-semibold">
                        Confidence
                      </th>
                      <th className="w-[23%] px-4 py-3 font-semibold">
                        Date
                      </th>
                      <th className="w-[10%] rounded-r-lg px-4 py-3 text-center font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-400/10">
                    {filteredScans.map((scan) => (
                      <tr
                        key={scan._id}
                        className="transition-colors hover:bg-white/[0.03]"
                      >
                        <td className="break-all px-4 py-4 font-mono text-xs">
                          {scan.url}
                        </td>

                        <td className="px-4 py-4">
                          <RiskBadge risk={scan.risk} />
                        </td>

                        <td className="px-4 py-4">
                          <Confidence
                            value={scan.confidence}
                            risk={scan.risk}
                          />
                        </td>

                        <td className="px-4 py-4 text-xs text-slate-400">
                          {new Date(scan.createdAt).toLocaleString()}
                        </td>

                        <td className="px-4 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleDelete(scan._id)}
                            disabled={deletingId === scan._id}
                            aria-label="Delete scan"
                            title="Delete scan"
                            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {deletingId === scan._id ? (
                              <LoaderCircle
                                size={18}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={18} />
                            )}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Mobile cards */}
                <ul className="space-y-3 lg:hidden">
                  {filteredScans.map((scan) => (
                    <li
                      key={scan._id}
                      className="rounded-xl border border-slate-400/10 bg-[#080D1B] p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="min-w-0 break-all font-mono text-xs">
                          {scan.url}
                        </p>

                        <button
                          type="button"
                          onClick={() => handleDelete(scan._id)}
                          disabled={deletingId === scan._id}
                          aria-label="Delete scan"
                          title="Delete scan"
                          className="shrink-0 rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                        >
                          {deletingId === scan._id ? (
                            <LoaderCircle
                              size={18}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={18} />
                          )}
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                        <RiskBadge risk={scan.risk} />
                        <Confidence
                          value={scan.confidence}
                          risk={scan.risk}
                        />
                      </div>

                      <p className="mt-3 text-xs text-slate-400">
                        {new Date(scan.createdAt).toLocaleString()}
                      </p>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </div>

      <p className="mt-4 text-xs text-amber-400">
        AI predictions are estimates and do not guarantee website safety.
      </p>
    </div>
  )
}

export default ScanHistory
