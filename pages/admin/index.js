import Head from 'next/head'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import { FaUsers, FaTrophy, FaHeart, FaChartBar, FaCrown, FaBars } from 'react-icons/fa'
import AdminSidebar from '../../components/AdminSidebar'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function AdminDashboard() {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeSubscribers: 0,
    totalCharities: 0,
    totalDraws: 0,
    totalWinners: 0,
  })
  const [loading, setLoading] = useState(true)
  const [recentUsers, setRecentUsers] = useState([])

  useEffect(() => { checkAdmin() }, [])

  const checkAdmin = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth/login'); return }
    const { data: profile } = await supabase
      .from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') { router.push('/dashboard'); return }
    await fetchStats()
    setLoading(false)
  }

  const fetchStats = async () => {
    const [users, subscribers, charities, draws, winners] = await Promise.all([
      supabase.from('profiles').select('*', { count: 'exact' }),
      supabase.from('profiles').select('*', { count: 'exact' }).eq('subscription_status', 'active'),
      supabase.from('charities').select('*', { count: 'exact' }),
      supabase.from('draws').select('*', { count: 'exact' }),
      supabase.from('winners').select('*', { count: 'exact' }),
    ])
    setStats({
      totalUsers: users.count || 0,
      activeSubscribers: subscribers.count || 0,
      totalCharities: charities.count || 0,
      totalDraws: draws.count || 0,
      totalWinners: winners.count || 0,
    })
    const { data: recent } = await supabase
      .from('profiles').select('*').order('created_at', { ascending: false }).limit(5)
    setRecentUsers(recent || [])
  }

  if (loading) return <LoadingSpinner />

  return (
    <>
      <Head><title>Admin Dashboard — GolfGive</title></Head>
      <main className="min-h-screen bg-gray-950 text-white flex">
        <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex-1 min-w-0">
          {/* Mobile Top Bar */}
          <div className="md:hidden flex items-center justify-between px-4 py-4 border-b border-gray-800 bg-gray-900">
            <button onClick={() => setSidebarOpen(true)} className="text-gray-300 hover:text-white p-2">
              <FaBars className="text-xl" />
            </button>
            <div className="text-lg font-bold text-emerald-400">⛳ Admin</div>
            <div className="w-10" />
          </div>

          <div className="p-4 md:p-8">
            <div className="mb-8">
              <h1 className="text-2xl md:text-3xl font-black">Admin Dashboard</h1>
              <p className="text-gray-400 mt-1">Platform overview and management</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-6 mb-8 md:mb-10">
              {[
                { label: 'Total Users', value: stats.totalUsers, icon: <FaUsers />, color: 'blue' },
                { label: 'Subscribers', value: stats.activeSubscribers, icon: <FaCrown />, color: 'emerald' },
                { label: 'Charities', value: stats.totalCharities, icon: <FaHeart />, color: 'pink' },
                { label: 'Draws', value: stats.totalDraws, icon: <FaTrophy />, color: 'yellow' },
                { label: 'Winners', value: stats.totalWinners, icon: <FaChartBar />, color: 'purple' },
              ].map((stat, i) => (
                <div key={i} className="bg-gray-900 rounded-2xl p-4 md:p-6 border border-gray-800">
                  <div className={`text-${stat.color}-400 mb-2 md:mb-3`}>{stat.icon}</div>
                  <div className="text-2xl md:text-3xl font-black">{stat.value}</div>
                  <div className="text-gray-400 text-xs md:text-sm mt-1">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Recent Users — scrollable on mobile */}
            <div className="bg-gray-900 rounded-2xl p-4 md:p-8 border border-gray-800 mb-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg md:text-xl font-bold">Recent Users</h2>
                <Link href="/admin/users" className="text-emerald-400 hover:underline text-sm">View all →</Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[500px]">
                  <thead>
                    <tr className="text-gray-400 text-sm border-b border-gray-800">
                      <th className="text-left pb-3">Name</th>
                      <th className="text-left pb-3">Email</th>
                      <th className="text-left pb-3">Status</th>
                      <th className="text-left pb-3">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentUsers.map((user) => (
                      <tr key={user.id} className="border-b border-gray-800/50">
                        <td className="py-3 font-medium">{user.full_name || 'N/A'}</td>
                        <td className="py-3 text-gray-400 text-sm">{user.email}</td>
                        <td className="py-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${user.subscription_status === 'active'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-gray-500/20 text-gray-400'
                            }`}>{user.subscription_status}</span>
                        </td>
                        <td className="py-3 text-gray-400 text-sm">
                          {new Date(user.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
              {[
                { title: 'Manage Draws', desc: 'Create and run monthly draws', href: '/admin/draws', icon: '🎯' },
                { title: 'Manage Charities', desc: 'Add or edit charity listings', href: '/admin/charities', icon: '❤️' },
                { title: 'Verify Winners', desc: 'Review and approve winners', href: '/admin/winners', icon: '🏆' },
              ].map((action, i) => (
                <Link key={i} href={action.href}
                  className="bg-gray-900 rounded-2xl p-6 border border-gray-800 hover:border-emerald-500/30 transition">
                  <div className="text-3xl mb-3">{action.icon}</div>
                  <h3 className="font-bold mb-1">{action.title}</h3>
                  <p className="text-gray-400 text-sm">{action.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  )
}