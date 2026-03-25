import Head from 'next/head'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import { FaUsers, FaTrophy, FaHeart, FaChartBar, FaCrown, FaBars, FaTrash, FaEdit } from 'react-icons/fa'
import AdminSidebar from '../../components/AdminSidebar'
import LoadingSpinner from '../../components/LoadingSpinner'
export default function AdminWinners() {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [winners, setWinners] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { checkAdmin() }, [])

  const checkAdmin = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth/login'); return }
    const { data: profile } = await supabase
      .from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') { router.push('/dashboard'); return }
    await fetchWinners()
    setLoading(false)
  }

  const fetchWinners = async () => {
    const { data } = await supabase
      .from('winners')
      .select('*, profiles(full_name, email, payment_info), draws(title)')
      .order('created_at', { ascending: false })
    setWinners(data || [])
  }

  const updateWinner = async (id, updates) => {
    await supabase.from('winners').update(updates).eq('id', id)
    await fetchWinners()
  }

  if (loading) return <LoadingSpinner />

  return (
    <>
      <Head><title>Winners — Admin GolfGive</title></Head>
      <main className="min-h-screen bg-gray-950 text-white flex">
        <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex-1 min-w-0">
          <div className="md:hidden flex items-center justify-between px-4 py-4 border-b border-gray-800 bg-gray-900">
            <button onClick={() => setSidebarOpen(true)} className="text-gray-300 hover:text-white p-2">
              <FaBars className="text-xl" />
            </button>
            <div className="text-lg font-bold text-emerald-400">⛳ Winners</div>
            <div className="w-10" />
          </div>

          <div className="p-4 md:p-8">
            <div className="mb-6 md:mb-8">
              <h1 className="text-2xl md:text-3xl font-black">Winners Management</h1>
              <p className="text-gray-400 mt-1">Verify submissions and manage payouts</p>
            </div>

            {winners.length === 0 ? (
              <div className="bg-gray-900 rounded-2xl p-12 border border-gray-800 text-center">
                <FaTrophy className="text-5xl text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No winners yet — run a draw first!</p>
              </div>
            ) : (
              <>
                {/* Mobile Cards */}
                <div className="md:hidden space-y-4">
                  {winners.map((winner) => (
                    <div key={winner.id} className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
                      <div className="mb-3">
                        <div className="font-bold">{winner.profiles?.full_name || 'N/A'}</div>
                        <div className="text-gray-400 text-xs">{winner.profiles?.email}</div>
                        <div className="text-gray-500 text-xs mt-1">{winner.draws?.title}</div>
                      </div>
                      <div className="flex flex-wrap gap-2 mb-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${winner.match_type === '5-match' ? 'bg-emerald-500/20 text-emerald-400'
                          : winner.match_type === '4-match' ? 'bg-blue-500/20 text-blue-400'
                            : 'bg-purple-500/20 text-purple-400'
                          }`}>{winner.match_type}</span>
                        <span className="text-emerald-400 font-bold text-sm">£{winner.prize_amount?.toFixed(2) || '0.00'}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${winner.verified ? 'bg-emerald-500/20 text-emerald-400' : 'bg-yellow-500/20 text-yellow-400'
                          }`}>{winner.verified ? 'Verified' : 'Pending'}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${winner.payment_status === 'paid' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-yellow-500/20 text-yellow-400'
                          }`}>{winner.payment_status}</span>
                      </div>
                      <div className="flex gap-2">
                        {!winner.verified && (
                          <button onClick={() => updateWinner(winner.id, { verified: true })}
                            className="bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 px-3 py-1 rounded-lg text-xs font-semibold transition">
                            Verify
                          </button>
                        )}
                        {winner.payment_status !== 'paid' && (
                          <button onClick={() => updateWinner(winner.id, { payment_status: 'paid' })}
                            className="bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 px-3 py-1 rounded-lg text-xs font-semibold transition">
                            Mark Paid
                          </button>
                        )}
                      </div>
                      {winner.profiles?.payment_info && (
                        <div className="mt-4 p-3 bg-gray-800 rounded-lg border border-gray-700">
                          <div className="text-[10px] text-emerald-400 font-bold uppercase mb-1">Payment Info</div>
                          <div className="text-gray-300 text-xs italic">"{winner.profiles.payment_info}"</div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="text-gray-400 text-sm border-b border-gray-800 bg-gray-800/50">
                          <th className="text-left px-6 py-4">Winner</th>
                          <th className="text-left px-6 py-4">Draw</th>
                          <th className="text-left px-6 py-4">Match</th>
                          <th className="text-left px-6 py-4">Prize</th>
                          <th className="text-left px-6 py-4">Verified</th>
                          <th className="text-left px-6 py-4">Payment</th>
                          <th className="text-left px-6 py-4">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {winners.map((winner) => (
                          <tr key={winner.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition">
                            <td className="px-6 py-4">
                              <div className="font-medium">{winner.profiles?.full_name || 'N/A'}</div>
                              <div className="text-gray-400 text-xs">{winner.profiles?.email}</div>
                            </td>
                            <td className="px-6 py-4 text-gray-400">{winner.draws?.title}</td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-bold ${winner.match_type === '5-match' ? 'bg-emerald-500/20 text-emerald-400'
                                : winner.match_type === '4-match' ? 'bg-blue-500/20 text-blue-400'
                                  : 'bg-purple-500/20 text-purple-400'
                                }`}>{winner.match_type}</span>
                            </td>
                            <td className="px-6 py-4 font-bold text-emerald-400">
                              £{winner.prize_amount?.toFixed(2) || '0.00'}
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-bold ${winner.verified ? 'bg-emerald-500/20 text-emerald-400' : 'bg-yellow-500/20 text-yellow-400'
                                }`}>{winner.verified ? 'Verified' : 'Pending'}</span>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-bold ${winner.payment_status === 'paid' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-yellow-500/20 text-yellow-400'
                                }`}>{winner.payment_status}</span>
                              {winner.profiles?.payment_info && (
                                <div className="mt-2 text-[10px] text-gray-500 max-w-[150px] truncate" title={winner.profiles.payment_info}>
                                  Info: {winner.profiles.payment_info}
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex gap-2">
                                {!winner.verified && (
                                  <button onClick={() => updateWinner(winner.id, { verified: true })}
                                    className="bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 px-3 py-1 rounded-lg text-xs font-semibold transition">
                                    Verify
                                  </button>
                                )}
                                {winner.payment_status !== 'paid' && (
                                  <button onClick={() => updateWinner(winner.id, { payment_status: 'paid' })}
                                    className="bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 px-3 py-1 rounded-lg text-xs font-semibold transition">
                                    Mark Paid
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </>
  )
}