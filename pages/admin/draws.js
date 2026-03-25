import Head from 'next/head'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import { FaUsers, FaTrophy, FaHeart, FaChartBar, FaCrown, FaBars, FaDice } from 'react-icons/fa'
import AdminSidebar from '../../components/AdminSidebar'
import LoadingSpinner from '../../components/LoadingSpinner'
export default function AdminDraws() {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [draws, setDraws] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [running, setRunning] = useState(null)
  const [form, setForm] = useState({ title: '', draw_date: '', total_pool: '' })

  useEffect(() => { checkAdmin() }, [])

  const checkAdmin = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth/login'); return }
    const { data: profile } = await supabase
      .from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') { router.push('/dashboard'); return }
    await fetchDraws()
    setLoading(false)
  }

  const fetchDraws = async () => {
    const { data } = await supabase
      .from('draws').select('*').order('created_at', { ascending: false })
    setDraws(data || [])
  }

  const createDraw = async (e) => {
    e.preventDefault()
    setCreating(true)
    const total = parseFloat(form.total_pool)
    await supabase.from('draws').insert({
      title: form.title,
      draw_date: form.draw_date,
      status: 'pending',
      total_pool: total,
      jackpot_amount: total * 0.40,
      pool_4match: total * 0.35,
      pool_3match: total * 0.25,
    })
    setForm({ title: '', draw_date: '', total_pool: '' })
    await fetchDraws()
    setCreating(false)
  }

  const runDraw = async (drawId, mode) => {
    setRunning(drawId)
    const res = await fetch('/api/draws/run-draw', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ drawId, mode }),
    })
    const data = await res.json()
    if (data.winningNumbers) {
      await fetchDraws()
      alert(`Draw complete! Winning numbers: ${data.winningNumbers.join(', ')}. Winners found: ${data.winners?.length || 0}`)
    }
    setRunning(null)
  }

  const publishDraw = async (drawId) => {
    await supabase.from('draws').update({ status: 'published' }).eq('id', drawId)
    await fetchDraws()
  }

  if (loading) return <LoadingSpinner />

  return (
    <>
      <Head><title>Draws — Admin GolfGive</title></Head>
      <main className="min-h-screen bg-gray-950 text-white flex">
        <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex-1 min-w-0">
          <div className="md:hidden flex items-center justify-between px-4 py-4 border-b border-gray-800 bg-gray-900">
            <button onClick={() => setSidebarOpen(true)} className="text-gray-300 hover:text-white p-2">
              <FaBars className="text-xl" />
            </button>
            <div className="text-lg font-bold text-emerald-400">⛳ Draws</div>
            <div className="w-10" />
          </div>

          <div className="p-4 md:p-8">
            <div className="mb-6 md:mb-8">
              <h1 className="text-2xl md:text-3xl font-black">Draw Management</h1>
              <p className="text-gray-400 mt-1">Create, run and publish monthly draws</p>
            </div>

            {/* Create Draw Form */}
            <div className="bg-gray-900 rounded-2xl p-5 md:p-8 border border-gray-800 mb-8">
              <h2 className="text-xl font-bold mb-6">Create New Draw</h2>
              <form onSubmit={createDraw} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Draw Title</label>
                  <input type="text" placeholder="March 2026 Draw"
                    value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Draw Date</label>
                  <input type="date" value={form.draw_date}
                    onChange={(e) => setForm({ ...form, draw_date: e.target.value })}
                    required className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Total Pool (£)</label>
                  <input type="number" placeholder="1000"
                    value={form.total_pool} onChange={(e) => setForm({ ...form, total_pool: e.target.value })}
                    required className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="flex items-end">
                  <button type="submit" disabled={creating}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-800 text-white py-3 rounded-lg font-bold transition">
                    {creating ? 'Creating...' : '+ Create Draw'}
                  </button>
                </div>
              </form>
            </div>

            {/* Draws List */}
            <div className="space-y-6">
              {draws.length === 0 ? (
                <div className="bg-gray-900 rounded-2xl p-12 border border-gray-800 text-center">
                  <FaDice className="text-5xl text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400">No draws yet — create one above!</p>
                </div>
              ) : draws.map((draw) => (
                <div key={draw.id} className="bg-gray-900 rounded-2xl p-5 md:p-8 border border-gray-800">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg md:text-xl font-bold">{draw.title}</h3>
                      <div className="text-gray-400 text-sm mt-1">
                        {new Date(draw.draw_date).toLocaleDateString()}
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${draw.status === 'published'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-yellow-500/20 text-yellow-400'
                      }`}>{draw.status.toUpperCase()}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-3 md:gap-4 mb-6">
                    <div className="bg-gray-800 rounded-xl p-3 md:p-4 text-center">
                      <div className="text-emerald-400 font-bold text-sm md:text-base">£{draw.jackpot_amount?.toFixed(2)}</div>
                      <div className="text-gray-500 text-xs mt-1">Jackpot</div>
                    </div>
                    <div className="bg-gray-800 rounded-xl p-3 md:p-4 text-center">
                      <div className="text-blue-400 font-bold text-sm md:text-base">£{draw.pool_4match?.toFixed(2)}</div>
                      <div className="text-gray-500 text-xs mt-1">4-Match</div>
                    </div>
                    <div className="bg-gray-800 rounded-xl p-3 md:p-4 text-center">
                      <div className="text-purple-400 font-bold text-sm md:text-base">£{draw.pool_3match?.toFixed(2)}</div>
                      <div className="text-gray-500 text-xs mt-1">3-Match</div>
                    </div>
                  </div>

                  {draw.winning_numbers && (
                    <div className="mb-6">
                      <div className="text-gray-400 text-sm mb-3">Winning Numbers:</div>
                      <div className="flex gap-2 flex-wrap">
                        {draw.winning_numbers.map((num, i) => (
                          <div key={i} className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-emerald-500 flex items-center justify-center font-black text-sm md:text-lg">
                            {num}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {draw.status === 'pending' && (
                    <div className="flex flex-col sm:flex-row gap-3">
                      <button onClick={() => runDraw(draw.id, 'random')} disabled={running === draw.id}
                        className="flex-1 bg-blue-500 hover:bg-blue-400 disabled:bg-blue-800 text-white px-4 py-2 rounded-lg font-semibold transition text-sm">
                        {running === draw.id ? 'Running...' : '🎲 Random Draw'}
                      </button>
                      <button onClick={() => runDraw(draw.id, 'algorithmic')} disabled={running === draw.id}
                        className="flex-1 bg-purple-500 hover:bg-purple-400 disabled:bg-purple-800 text-white px-4 py-2 rounded-lg font-semibold transition text-sm">
                        {running === draw.id ? 'Running...' : '🧮 Algorithmic Draw'}
                      </button>
                    </div>
                  )}
                  {draw.winning_numbers && draw.status !== 'published' && (
                    <button onClick={() => publishDraw(draw.id)}
                      className="mt-3 w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-white px-6 py-2 rounded-lg font-semibold transition">
                      ✅ Publish Results
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  )
}