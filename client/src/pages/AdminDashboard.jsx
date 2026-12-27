
import { useEffect, useState } from 'react'
import {
  Users,
  ShieldCheck,
  AlertTriangle,
  Activity,
  RefreshCw,
  Search,
  UserCheck,
  UserX,
  UserPlus,
  ShieldAlert,
  Settings,
  Save,
} from 'lucide-react'
import API from '../services/api'

const card =
  'rounded-2xl border border-slate-400/10 bg-[#111B30] p-5 sm:p-6'

const muted = 'py-6 text-center text-sm text-slate-400'

const pill =
  'inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold'

function StatusBadge({ user }) {
  const inactive = user.isActive === false

  return (
    <span
      className={`${pill} ${
        inactive
          ? 'border-amber-400/30 bg-amber-500/10 text-amber-300'
          : 'border-green-400/30 bg-green-500/10 text-green-300'
      }`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {inactive ? 'Inactive' : 'Active'}
    </span>
  )
}

function RoleBadge({ role }) {
  return (
    <span
      className={`${pill} border-violet-400/30 bg-violet-500/10 text-violet-300`}
    >
      {role}
    </span>
  )
}

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    totalScans: 0,
    phishingURLs: 0,
    legitimateURLs: 0,
    recentUsers: [],
    recentScans: [],
  })

  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingUser, setUpdatingUser] = useState(null)

  // ADMIN PROFILE STATE
  const [profile, setProfile] = useState({
    currentPassword: '',
    newName: '',
    newEmail: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [profileLoading, setProfileLoading] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')
  const [profileError, setProfileError] = useState('')

  // FETCH DASHBOARD DATA
  const fetchData = async () => {
    try {
      setLoading(true)
      setError('')

      const token = localStorage.getItem('token')

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }

      const [statsResponse, usersResponse] = await Promise.all([
        API.get('/admin/stats', config),
        API.get('/admin/users', config),
      ])

      setStats(statsResponse.data.data)
      setUsers(usersResponse.data.users)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load admin information.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // ACTIVATE / DEACTIVATE USER
  const toggleUserStatus = async (user) => {
    const newStatus = user.isActive === false

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus ? 'activate' : 'deactivate'
      } ${user.name}'s account?`
    )

    if (!confirmed) return

    try {
      setUpdatingUser(user._id)
      setError('')

      const token = localStorage.getItem('token')

      await API.patch(
        `/admin/users/${user._id}/status`,
        { isActive: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      await fetchData()
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to update user status.'
      )
    } finally {
      setUpdatingUser(null)
    }
  }

  // UPDATE ADMIN PROFILE
  
const handleProfileUpdate = async (e) => {
  e.preventDefault()

  try {
    if (!profile.currentPassword) {
      setProfileMessage('Current password is required.')
      return
    }

    if (profile.newName && profile.newName.trim().length < 2) {
      setProfileMessage('Name must contain at least 2 characters.')
      return
    }

    if (profile.newPassword && profile.newPassword.length < 8) {
      setProfileMessage('New password must be at least 8 characters.')
      return
    }

    if (profile.newPassword !== profile.confirmPassword) {
      setProfileMessage('New passwords do not match.')
      return
    }

    if (
      !profile.newName.trim() &&
      !profile.newEmail.trim() &&
      !profile.newPassword
    ) {
      setProfileMessage('Enter at least one field to update.')
      return
    }

    const token = localStorage.getItem('token')

    const response = await API.put(
      '/auth/update-profile',
      {
        currentPassword: profile.currentPassword,
        newName: profile.newName.trim(),
        newEmail: profile.newEmail.trim(),
        newPassword: profile.newPassword,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    // Save updated token and user information
    localStorage.setItem('token', response.data.token)
    localStorage.setItem('user', JSON.stringify(response.data.user))

    setProfileMessage(response.data.message)

    setProfile({
      currentPassword: '',
      newName: '',
      newEmail: '',
      newPassword: '',
      confirmPassword: '',
    })

    await fetchData()

    // Refresh the page so App.jsx reads the updated user
    window.location.reload()

  } catch (error) {
    setProfileMessage(
      error.response?.data?.message || 'Profile update failed.'
    )
  }
}


  // SEARCH USERS
  const filteredUsers = users.filter((user) =>
    `${user.name} ${user.email} ${user.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  // STATISTICS CARDS
  const cards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-violet-500/10 text-violet-300',
    },
    {
      title: 'Active Users',
      value: stats.activeUsers,
      icon: UserCheck,
      color: 'bg-green-500/10 text-green-400',
    },
    {
      title: 'Inactive Users',
      value: stats.inactiveUsers,
      icon: UserX,
      color: 'bg-amber-500/10 text-amber-400',
    },
    {
      title: 'Total Scans',
      value: stats.totalScans,
      icon: ShieldCheck,
      color: 'bg-cyan-500/10 text-cyan-400',
    },
    {
      title: 'Phishing Detected',
      value: stats.phishingURLs,
      icon: AlertTriangle,
      color: 'bg-red-500/10 text-red-400',
    },
    {
      title: 'Legitimate URLs',
      value: stats.legitimateURLs,
      icon: Activity,
      color: 'bg-green-500/10 text-green-400',
    },
  ]

  const phishingPercentage =
    stats.totalScans > 0
      ? (stats.phishingURLs / stats.totalScans) * 100
      : 0

  const legitimatePercentage =
    stats.totalScans > 0
      ? (stats.legitimateURLs / stats.totalScans) * 100
      : 0

  const analytics = [
    {
      label: 'Potentially Phishing',
      icon: ShieldAlert,
      count: stats.phishingURLs,
      percent: phishingPercentage,
      text: 'text-red-400',
      bar: 'bg-red-500',
    },
    {
      label: 'Predicted Legitimate',
      icon: ShieldCheck,
      count: stats.legitimateURLs,
      percent: legitimatePercentage,
      text: 'text-green-400',
      bar: 'bg-green-500',
    },
  ]

  const renderAction = (user) =>
    user.role === 'admin' ? (
      <span className="text-xs text-slate-400">
        Protected
      </span>
    ) : (
      <button
        onClick={() => toggleUserStatus(user)}
        disabled={updatingUser === user._id}
        className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors disabled:opacity-50 ${
          user.isActive === false
            ? 'border-green-500/30 text-green-400 hover:bg-green-500/10'
            : 'border-red-500/30 text-red-400 hover:bg-red-500/10'
        }`}
      >
        {user.isActive === false ? (
          <UserCheck size={15} />
        ) : (
          <UserX size={15} />
        )}

        {updatingUser === user._id
          ? 'Updating...'
          : user.isActive === false
            ? 'Activate'
            : 'Deactivate'}
      </button>
    )

  return (
    <div className="mx-auto max-w-7xl space-y-5 text-slate-100">

      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
            <ShieldCheck size={26} />
          </div>

          <div>
            <p className="text-sm font-medium text-cyan-400">
              Administration
            </p>

            <h1 className="text-2xl font-bold sm:text-3xl">
              Admin Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              Platform overview and user management.
            </p>
          </div>
        </div>

        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-400/20 bg-[#172239] px-4 py-2.5 text-sm font-semibold transition-colors hover:border-violet-500/50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </header>

      {error && (
        <div
          role="alert"
          className="flex gap-2.5 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-400"
        >
          <AlertTriangle size={18} className="shrink-0" />
          {error}
        </div>
      )}

      {/* ADMIN ACCOUNT SETTINGS */}
      <section className={card}>
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
            <Settings size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold">
              Admin Account Settings
            </h2>

            <p className="text-sm text-slate-400">
              Update your administrator name, email and password.
            </p>
          </div>
        </div>

        {profileMessage && (
          <div className="mb-4 rounded-xl border border-green-500/25 bg-green-500/10 p-3 text-sm text-green-400">
            {profileMessage}
          </div>
        )}

        {profileError && (
          <div className="mb-4 rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-sm text-red-400">
            {profileError}
          </div>
        )}

        <form
          onSubmit={handleProfileUpdate}
          className="space-y-4"
        >
          {/* NEW NAME */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              New Name
            </label>

            <input
              type="text"
              autoComplete="name"
              value={profile.newName}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  newName: e.target.value,
                })
              }
              placeholder="Enter new name"
              className="h-11 w-full rounded-xl border border-slate-400/20 bg-[#080D1B] px-4 text-sm outline-none focus:border-violet-500"
            />
          </div>

          {/* NEW EMAIL */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              New Email
            </label>

            <input
              type="email"
              autoComplete="email"
              value={profile.newEmail}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  newEmail: e.target.value,
                })
              }
              placeholder="Enter new email"
              className="h-11 w-full rounded-xl border border-slate-400/20 bg-[#080D1B] px-4 text-sm outline-none focus:border-violet-500"
            />
          </div>

          {/* NEW PASSWORD */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              New Password
            </label>

            <input
              type="password"
              autoComplete="new-password"
              value={profile.newPassword}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  newPassword: e.target.value,
                })
              }
              placeholder="Minimum 8 characters"
              className="h-11 w-full rounded-xl border border-slate-400/20 bg-[#080D1B] px-4 text-sm outline-none focus:border-violet-500"
            />
          </div>

          {/* CONFIRM PASSWORD */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Confirm New Password
            </label>

            <input
              type="password"
              autoComplete="new-password"
              value={profile.confirmPassword}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  confirmPassword: e.target.value,
                })
              }
              placeholder="Confirm new password"
              className="h-11 w-full rounded-xl border border-slate-400/20 bg-[#080D1B] px-4 text-sm outline-none focus:border-violet-500"
            />
          </div>

          {/* CURRENT PASSWORD */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Current Password *
            </label>

            <input
              type="password"
              autoComplete="current-password"
              value={profile.currentPassword}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  currentPassword: e.target.value,
                })
              }
              required
              placeholder="Enter current password"
              className="h-11 w-full rounded-xl border border-slate-400/20 bg-[#080D1B] px-4 text-sm outline-none focus:border-violet-500"
            />
          </div>

          {/* SAVE BUTTON */}
          <button
            type="submit"
            disabled={profileLoading}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-50"
          >
            <Save size={17} />
            {profileLoading ? 'Updating...' : 'Save Changes'}
          </button>
        </form>
      </section>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ title, value, icon: Icon, color }) => (
          <div
            key={title}
            className={`${card} flex items-center justify-between gap-3 transition-colors hover:border-slate-400/25`}
          >
            <div>
              <p className="text-sm text-slate-400">
                {title}
              </p>

              <p className="mt-1 text-3xl font-bold tabular-nums">
                {loading ? '...' : value}
              </p>
            </div>

            <div className={`rounded-xl p-3 ${color}`}>
              <Icon size={22} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">

        {/* SCAN ANALYTICS */}
        <section className={card}>
          <h2 className="text-lg font-semibold">
            Scan Analytics
          </h2>

          <p className="mb-5 mt-1 text-sm text-slate-400">
            Distribution of URL scan predictions.
          </p>

          {loading ? (
            <p className={muted}>
              Loading analytics...
            </p>
          ) : stats.totalScans === 0 ? (
            <p className={muted}>
              No scan data available yet.
            </p>
          ) : (
            <div className="space-y-6">
              {analytics.map(
                ({ label, icon: Icon, count, percent, text, bar }) => (
                  <div key={label}>
                    <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm">
                      <span className={`flex items-center gap-2 ${text}`}>
                        <Icon size={16} />
                        {label}
                      </span>

                      <span className="tabular-nums">
                        {count} ({percent.toFixed(1)}%)
                      </span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-[#172239]">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${bar}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </section>

        {/* RECENT REGISTRATIONS */}
        <section className={card}>
          <h2 className="mb-3 text-lg font-semibold">
            Recent Registrations
          </h2>

          {loading ? (
            <p className={muted}>
              Loading registrations...
            </p>
          ) : !stats.recentUsers?.length ? (
            <p className={muted}>
              No registrations found.
            </p>
          ) : (
            <ul className="divide-y divide-slate-400/10">
              {stats.recentUsers.map((user) => (
                <li
                  key={user._id}
                  className="flex flex-wrap items-center gap-3 py-3"
                >
                  <div className="rounded-full bg-[#172239] p-2.5 text-violet-300">
                    <UserPlus size={17} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-medium">
                      {user.name}
                    </p>

                    <p className="break-all text-xs text-slate-400">
                      {user.email}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <p className="text-xs text-slate-400">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </p>

                    <StatusBadge user={user} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* USER MANAGEMENT */}
      <section className={card}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">
              User Management
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Manage registered platform accounts.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              aria-label="Search users"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users..."
              className="h-11 w-full rounded-xl border border-slate-400/20 bg-[#080D1B] pl-10 pr-4 text-sm outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {loading ? (
          <p className={muted}>
            Loading users...
          </p>
        ) : filteredUsers.length === 0 ? (
          <p className={muted}>
            No users found.
          </p>
        ) : (
          <>
            <table className="hidden w-full table-fixed text-left text-sm xl:table">
              <thead className="bg-[#172239] text-xs text-slate-400">
                <tr>
                  <th className="w-[18%] rounded-l-lg p-3">
                    Name
                  </th>
                  <th className="w-[27%] p-3">
                    Email
                  </th>
                  <th className="w-[11%] p-3">
                    Role
                  </th>
                  <th className="w-[13%] p-3">
                    Status
                  </th>
                  <th className="w-[14%] p-3">
                    Joined
                  </th>
                  <th className="w-[17%] rounded-r-lg p-3">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-400/10">
                {filteredUsers.map((user) => (
                  <tr
                    key={user._id}
                    className="transition-colors hover:bg-white/[0.03]"
                  >
                    <td className="break-words p-3 font-medium">
                      {user.name}
                    </td>

                    <td className="break-all p-3 text-slate-400">
                      {user.email}
                    </td>

                    <td className="p-3">
                      <RoleBadge role={user.role} />
                    </td>

                    <td className="p-3">
                      <StatusBadge user={user} />
                    </td>

                    <td className="p-3 text-slate-400">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>

                    <td className="p-3">
                      {renderAction(user)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <ul className="grid gap-3 md:grid-cols-2 xl:hidden">
              {filteredUsers.map((user) => (
                <li
                  key={user._id}
                  className="min-w-0 rounded-xl border border-slate-400/10 bg-[#080D1B] p-4"
                >
                  <p className="break-words font-medium">
                    {user.name}
                  </p>

                  <p className="break-all text-sm text-slate-400">
                    {user.email}
                  </p>

                  <div className="my-3 flex flex-wrap items-center gap-2">
                    <RoleBadge role={user.role} />
                    <StatusBadge user={user} />

                    <span className="text-xs text-slate-400">
                      Joined {new Date(user.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {renderAction(user)}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {/* RECENT PLATFORM SCANS */}
      <section className={card}>
        <h2 className="mb-3 text-lg font-semibold">
          Recent Platform Scans
        </h2>

        {loading ? (
          <p className={muted}>
            Loading scans...
          </p>
        ) : !stats.recentScans?.length ? (
          <p className={muted}>
            No scans found.
          </p>
        ) : (
          <ul className="divide-y divide-slate-400/10">
            {stats.recentScans.map((scan) => (
              <li
                key={scan._id}
                className="py-4"
              >
                <p className="break-all font-mono text-xs">
                  {scan.url}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
                  <span
                    className={
                      scan.risk === 'Phishing'
                        ? 'font-semibold text-red-400'
                        : 'font-semibold text-green-400'
                    }
                  >
                    {scan.risk}
                  </span>

                  <span>
                    Confidence: {scan.confidence}%
                  </span>

                  <span>
                    {new Date(scan.createdAt).toLocaleString()}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default AdminDashboard
