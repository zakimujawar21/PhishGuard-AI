import { useState } from 'react'
import { ShieldCheck, ShieldAlert, Search, AlertTriangle, LoaderCircle, Globe, ScanSearch } from 'lucide-react'
import API from '../services/api'

const card = 'rounded-2xl border border-slate-400/10 bg-[#111B30]'

function URLScanner() {
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleScan = async () => {
    setError('')
    setResult(null)

    if (!url.trim()) {
      setError('Please enter a URL.')
      return
    }

    let parsedURL

    try {
      parsedURL = new URL(url.trim())

      if (!['http:', 'https:'].includes(parsedURL.protocol)) {
        setError('Only HTTP and HTTPS URLs are supported.')
        return
      }
    } catch {
      setError('Please enter a valid URL, including https:// or http://.')
      return
    }

    const token = localStorage.getItem('token')

    if (!token) {
      setError('Please log in again to scan URLs.')
      return
    }

    setLoading(true)

    try {
      const response = await API.post(
        '/scan',
        { url: parsedURL.href },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      setResult(response.data.data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to analyze URL. Please check that the AI Engine is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  const isPhishing = result?.prediction === 0
  const meterWidth = Math.min(100, Math.max(0, Number(result?.confidence) || 0))

  return (
    <div className="mx-auto max-w-4xl text-slate-100">
      <header className="mb-6 flex items-start gap-4">
        <div className="rounded-xl border border-violet-400/20 bg-violet-500/10 p-3 text-violet-300">
          <ScanSearch size={26} />
        </div>
        <div>
          <p className="text-sm font-medium text-cyan-400">Security tool</p>
          <h1 className="text-2xl font-bold sm:text-3xl">URL Risk Scanner</h1>
          <p className="mt-1 text-sm text-slate-400">
            Analyze URLs for potential phishing indicators.
          </p>
        </div>
      </header>

      <div className={`${card} p-5 shadow-2xl shadow-black/20 sm:p-8`}>
        <label htmlFor="scan-url" className="block text-lg font-semibold">
          Website URL
        </label>
        <p id="scan-help" className="mb-4 mt-1 text-sm text-slate-400">
          Include http:// or https://, then press Enter or select Analyze URL.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Globe size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="scan-url"
              aria-describedby="scan-help"
              inputMode="url"
              autoCapitalize="none"
              spellCheck={false}
              value={url}
              onChange={(e) => {
                setUrl(e.target.value)
                setError('')
                setResult(null)
              }}
              onKeyDown={(e) => e.key === 'Enter' && !loading && handleScan()}
              placeholder="https://example.com"
              disabled={loading}
              className="h-14 w-full rounded-xl border border-slate-400/20 bg-[#080D1B] pl-12 pr-4 outline-none transition-colors focus:border-cyan-500 disabled:opacity-60"
            />
          </div>

          <button
            onClick={handleScan}
            disabled={loading}
            className="flex h-14 items-center justify-center gap-2 rounded-xl bg-[#6D28D9] px-7 font-semibold text-white transition-colors hover:bg-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? <LoaderCircle size={18} className="animate-spin" /> : <Search size={18} />}
            {loading ? 'Analyzing...' : 'Analyze URL'}
          </button>
        </div>

        {error && (
          <div role="alert" className="mt-4 flex gap-2.5 rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-sm text-red-400">
            <AlertTriangle size={18} className="shrink-0" />
            {error}
          </div>
        )}
      </div>

      <div aria-live="polite">
        {loading && (
          <div className={`${card} mt-5 flex items-center gap-4 p-5`}>
            <LoaderCircle size={24} className="shrink-0 animate-spin text-cyan-400" />
            <div className="min-w-0">
              <p className="font-semibold">Analyzing URL text</p>
              <p className="truncate text-sm text-slate-400">{url}</p>
            </div>
          </div>
        )}

        {result && (
          <div
            className={`${card} mt-5 overflow-hidden transition-all duration-300 starting:translate-y-2 starting:opacity-0 ${
              isPhishing ? 'border-red-500/30!' : 'border-green-500/30!'
            }`}
          >
            <div className={`flex items-center gap-4 p-5 sm:p-6 ${isPhishing ? 'bg-red-500/10' : 'bg-green-500/10'}`}>
              {isPhishing ? (
                <ShieldAlert className="shrink-0 text-red-400" size={36} />
              ) : (
                <ShieldCheck className="shrink-0 text-green-400" size={36} />
              )}
              <div>
                <p className="text-sm text-slate-400">AI Analysis Result</p>
                <h2 className={`text-xl font-bold ${isPhishing ? 'text-red-400' : 'text-green-400'}`}>
                  {isPhishing ? 'Potential Phishing URL' : 'Predicted Legitimate URL'}
                </h2>
              </div>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div>
                <div className="mb-2 flex items-baseline justify-between gap-3">
                  <p className="text-sm text-slate-400">Confidence in this prediction</p>
                  <p className="text-2xl font-bold tabular-nums">{result.confidence}%</p>
                </div>
                <div aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-[#172239]">
                  <div
                    className={`h-full origin-left rounded-full transition-transform duration-700 starting:scale-x-0 ${
                      isPhishing ? 'bg-red-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${meterWidth}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl bg-[#080D1B] p-4">
                <p className="mb-1 text-xs text-slate-400">Submitted URL</p>
                <p className="break-all font-mono text-sm">{result.url}</p>
              </div>

              <p className="text-sm text-slate-300">
                Prediction: <strong>{result.prediction}</strong>
              </p>

              <p className="text-sm text-slate-400">{result.message}</p>

              <p className="border-t border-slate-400/10 pt-4 text-xs text-amber-400">
                AI predictions are estimates, not guarantees of website safety.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
        <ShieldAlert className="shrink-0 text-amber-400" size={20} />
        <p className="text-sm text-slate-400">
          Safety notice: This scanner analyzes URL text only. It does not open
          or visit the submitted website.
        </p>
      </div>
    </div>
  )
}

export default URLScanner