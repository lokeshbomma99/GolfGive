import Head from 'next/head'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { supabase } from '../lib/supabase'
import { FaTrophy, FaCalendar, FaDice } from 'react-icons/fa'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Draws() {
  const router = useRouter()
  const [draws, setDraws] = useState([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)

  useEffect(() => {
    getDraws()
    getUser()
  }, [])

  const getUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
  }

  const getDraws = async () => {
    const { data } = await supabase
      .from('draws')
      .select('*')
      .order('created_at', { ascending: false })
    setDraws(data || [])
    setLoading(false)
  }

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <>
      <Head>
        <title>Draws — GolfGive</title>
      </Head>
      <main className="min-h-screen bg-gray-950 text-white">

        {/* Navbar */}
        <nav className="flex justify-between items-center px-8 py-5 border-b border-gray-800">
          <Link href="/" className="text-2xl font-bold text-emerald-400">⛳ GolfGive</Link>
          <div className="flex gap-6 items-center">
            {user ? (
              <>
                <Link href="/dashboard" className="text-gray-300 hover:text-white transition">Dashboard</Link>
                <button
                  onClick={async () => { await supabase.auth.signOut(); router.push('/') }}
                  className="border border-gray-600 hover:border-red-400 text-gray-300 hover:text-red-400 px-5 py-2 rounded-full transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link href="/auth/login" className="bg-emerald-500 hover:bg-emerald-400 text-white px-5 py-2 rounded-full font-semibold transition">
                Login
              </Link>
            )}
          </div>
        </nav>

        <div className="max-w-5xl mx-auto px-8 py-10">

          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-black mb-4">
              Monthly <span className="text-emerald-400">Draws</span>
            </h1>
            <p className="text-gray-400 text-xl max-w-2xl mx-auto">
              Every month we draw winning numbers from our subscribers' scores. Match 3, 4, or all 5 to win!
            </p>
          </div>

          {/* How Draw Works */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {[
              {
                icon: '🎯',
                title: '3-Number Match',
                prize: '25% of pool',
                color: 'purple',
              },
              {
                icon: '🏅',
                title: '4-Number Match',
                prize: '35% of pool',
                color: 'blue',
              },
              {
                icon: '🏆',
                title: '5-Number Match',
                prize: '40% of pool',
                note: 'Jackpot — rolls over!',
                color: 'emerald',
              },
            ].map((tier, i) => (
              <div
                key={i}
                className={`bg-gray-900 rounded-2xl p-6 border border-${tier.color}-500/30 text-center`}
              >
                <div className="text-4xl mb-3">{tier.icon}</div>
                <h3 className="text-lg font-bold mb-1">{tier.title}</h3>
                <div className={`text-${tier.color}-400 font-bold text-xl mb-1`}>{tier.prize}</div>
                {tier.note && (
                  <div className="text-gray-500 text-xs">{tier.note}</div>
                )}
              </div>
            ))}
          </div>

          {/* Draws List */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Draw History</h2>

            {draws.length === 0 ? (
              <div className="bg-gray-900 rounded-2xl p-16 border border-gray-800 text-center">
                <FaDice className="text-5xl text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">No Draws Yet</h3>
                <p className="text-gray-400">
                  The first draw will be published soon. Subscribe to participate!
                </p>
                {!user && (
                  <Link
                    href="/auth/signup"
                    className="mt-6 inline-block bg-emerald-500 hover:bg-emerald-400 text-white px-6 py-3 rounded-full font-bold transition"
                  >
                    Subscribe Now →
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                {draws?.map((draw) => (
                  <div
                    key={draw.id}
                    className="bg-gray-900 rounded-2xl p-8 border border-gray-800 hover:border-emerald-500/30 transition"
                  >
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h3 className="text-xl font-bold">{draw.title}</h3>
                        <div className="text-gray-400 text-sm mt-1">
                          {new Date(draw.draw_date).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${draw.status === 'published'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : draw.status === 'pending'
                          ? 'bg-yellow-500/20 text-yellow-400'
                          : 'bg-gray-500/20 text-gray-400'
                        }`}>
                        {draw.status.toUpperCase()}
                      </span>
                    </div>

                    {/* Winning Numbers */}
                    {draw.winning_numbers && draw.status === 'published' && (
                      <div className="mb-6">
                        <div className="text-gray-400 text-sm mb-3">Winning Numbers:</div>
                        <div className="flex gap-3">
                          {draw.winning_numbers?.map((num, i) => (
                            <div
                              key={i}
                              className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center font-black text-lg"
                            >
                              {num}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Prize Pool */}
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-gray-800 rounded-xl p-4 text-center">
                        <div className="text-emerald-400 font-bold">
                          £{draw.jackpot_amount?.toFixed(2) || '0.00'}
                        </div>
                        <div className="text-gray-500 text-xs mt-1">Jackpot (5-match)</div>
                      </div>
                      <div className="bg-gray-800 rounded-xl p-4 text-center">
                        <div className="text-blue-400 font-bold">
                          £{draw.pool_4match?.toFixed(2) || '0.00'}
                        </div>
                        <div className="text-gray-500 text-xs mt-1">4-Match Pool</div>
                      </div>
                      <div className="bg-gray-800 rounded-xl p-4 text-center">
                        <div className="text-purple-400 font-bold">
                          £{draw.pool_3match?.toFixed(2) || '0.00'}
                        </div>
                        <div className="text-gray-500 text-xs mt-1">3-Match Pool</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  )
}