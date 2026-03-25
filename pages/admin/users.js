import Head from 'next/head'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import { FaUsers, FaTrophy, FaHeart, FaChartBar, FaCrown, FaBars, FaSearch } from 'react-icons/fa'
import AdminSidebar from '../../components/AdminSidebar'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function AdminUsers() {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [users, setUsers] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [editingUser, setEditingUser] = useState(null)

  useEffect(() => { checkAdmin() }, [])

  useEffect(() => {
    if (search) {
      setFiltered(users.filter(u =>
        u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase())
      ))
    } else {
      setFiltered(users)
    }
  }, [search, users])

  const checkAdmin = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth/login'); return }
    const { data: profile } = await supabase
      .from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') { router.push('/dashboard'); return }
    await fetchUsers()
    setLoading(false)
  }

  const fetchUsers = async () => {
    const { data } = await supabase
      .from('profiles').select('*').order('created_at', { ascending: false })
    setUsers(data || [])
    setFiltered(data || [])
  }

  const updateUser = async (userId, updates) => {
    await supabase.from('profiles').update(updates).eq('id', userId)
    await fetchUsers()
    setEditingUser(null)
  }

  if (loading) return <LoadingSpinner />

  return (
    <>
      <Head><title>Users — Admin GolfGive</title></Head>
      <main className="min-h-screen bg-gray-950 text-white flex">
        <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex-1 min-w-0">
          {/* Mobile Top Bar */}
          <div className="md:hidden flex items-center justify-between px-4 py-4 border-b border-gray-800 bg-gray-900">
            <button onClick={() => setSidebarOpen(true)} className="text-gray-300 hover:text-white p-2">
              <FaBars className="text-xl" />
            </button>
            <div className="text-lg font-bold text-emerald-400">⛳ Users</div>
            <div className="w-10" />
          </div>

          <div className="p-4 md:p-8">
            <div className="mb-6 md:mb-8">
              <h1 className="text-2xl md:text-3xl font-black">User Management</h1>
              <p className="text-gray-400 mt-1">{users.length} total users</p>
            </div>

            {/* Search */}
            <div className="relative mb-6 max-w-md">
              <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search users..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>

            {/* Mobile Cards View */}
            <div className="md:hidden space-y-4">
              {filtered.map((user) => (
                <div key={user.id} className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="font-bold">{user.full_name || 'N/A'}</div>
                      <div className="text-gray-400 text-sm">{user.email}</div>
                    </div>
                    <button
                      onClick={() => setEditingUser(user)}
                      className="text-emerald-400 text-sm font-semibold"
                    >Edit</button>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${user.role === 'admin' ? 'bg-purple-500/20 text-purple-400' : 'bg-gray-500/20 text-gray-400'
                      }`}>{user.role}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${user.subscription_status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                      }`}>{user.subscription_status}</span>
                    <span className="text-gray-500 text-xs px-2 py-1">
                      {new Date(user.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-gray-400 text-sm border-b border-gray-800 bg-gray-800/50">
                      <th className="text-left px-6 py-4">Name</th>
                      <th className="text-left px-6 py-4">Email</th>
                      <th className="text-left px-6 py-4">Role</th>
                      <th className="text-left px-6 py-4">Subscription</th>
                      <th className="text-left px-6 py-4">Joined</th>
                      <th className="text-left px-6 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((user) => (
                      <tr key={user.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition">
                        <td className="px-6 py-4 font-medium">{user.full_name || 'N/A'}</td>
                        <td className="px-6 py-4 text-gray-400">{user.email}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${user.role === 'admin' ? 'bg-purple-500/20 text-purple-400' : 'bg-gray-500/20 text-gray-400'
                            }`}>{user.role}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${user.subscription_status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                            }`}>{user.subscription_status}</span>
                        </td>
                        <td className="px-6 py-4 text-gray-400 text-sm">
                          {new Date(user.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <button onClick={() => setEditingUser(user)}
                            className="text-emerald-400 hover:text-emerald-300 text-sm font-semibold">
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Modal */}
        {editingUser && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
            <div className="bg-gray-900 rounded-2xl p-6 md:p-8 border border-gray-800 w-full max-w-md">
              <h2 className="text-xl font-bold mb-6">Edit User</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Full Name</label>
                  <input type="text" value={editingUser.full_name || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, full_name: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Role</label>
                  <select value={editingUser.role}
                    onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500">
                    <option value="subscriber">Subscriber</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Subscription Status</label>
                  <select value={editingUser.subscription_status}
                    onChange={(e) => setEditingUser({ ...editingUser, subscription_status: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500">
                    <option value="inactive">Inactive</option>
                    <option value="active">Active</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => updateUser(editingUser.id, {
                    full_name: editingUser.full_name,
                    role: editingUser.role,
                    subscription_status: editingUser.subscription_status,
                  })}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-white py-3 rounded-lg font-bold transition">
                  Save Changes
                </button>
                <button onClick={() => setEditingUser(null)}
                  className="flex-1 bg-gray-800 hover:bg-gray-700 text-white py-3 rounded-lg font-bold transition">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  )
}