import Head from 'next/head'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../lib/supabase'
import { FaTrophy, FaHeart, FaGolfBall, FaCalendar, FaCrown } from 'react-icons/fa'
import LoadingSpinner from '../components/LoadingSpinner'
import Navbar from '../components/Navbar'
import { motion } from 'framer-motion'
import TutorialModal from '../components/TutorialModal'

export default function Dashboard() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [scores, setScores] = useState([])
  const [draws, setDraws] = useState([])
  const [wins, setWins] = useState([])
  const [loading, setLoading] = useState(true)
  const [showTutorial, setShowTutorial] = useState(false)

  useEffect(() => {
    getUser()
  }, [])

  const getUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/auth/login')
      return
    }
    setUser(user)

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    // Get charity separately
    if (profile?.charity_id) {
      const { data: charity } = await supabase
        .from('charities')
        .select('name')
        .eq('id', profile.charity_id)
        .single()
      profile.charity = charity
    }

    setProfile(profile)
    if (profile && profile.has_onboarded === false) {
      setShowTutorial(true)
    }

    // Get scores
    const { data: scores } = await supabase
      .from('scores')
      .select('*')
      .eq('user_id', user.id)
      .order('played_at', { ascending: false })
      .limit(5)
    setScores(scores || [])

    // Get upcoming draws
    const { data: draws } = await supabase
      .from('draws')
      .select('*')
      .order('draw_date', { ascending: true })
      .limit(2)
    setDraws(draws || [])

    // Get personal wins
    const { data: userWins } = await supabase
      .from('winners')
      .select('*, draws(title, draw_date)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setWins(userWins || [])

    setLoading(false)
  }

  const completeTutorial = async () => {
    setShowTutorial(false)
    if (user) {
      await supabase
        .from('profiles')
        .update({ has_onboarded: true })
        .eq('id', user.id)
    }
  }

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <>
      <Head>
        <title>Dashboard — GolfGive</title>
      </Head>
      <main className="min-h-screen bg-gray-950 text-white relative">
        {showTutorial && <TutorialModal onComplete={completeTutorial} />}

        {/* Navbar */}
        <Navbar user={user} onShowTutorial={() => setShowTutorial(true)} />

        <div className="max-w-6xl mx-auto px-8 py-10">

          {/* Welcome */}
          <div className="mb-10">
            <h1 className="text-4xl font-black">
              Welcome back, <span className="text-emerald-400">{profile?.full_name || 'Golfer'}</span> 👋
            </h1>
            <p className="text-gray-400 mt-2">Here's your GolfGive overview</p>
          </div>

          {/* Winner Banner */}
          {wins.some(w => !w.verified || w.payment_status === 'pending') && (
            <div className="mb-10 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-6 md:p-8 flex items-center gap-6 animate-pulse">
              <div className="bg-emerald-500 text-white p-4 rounded-full text-3xl hidden md:block">
                <FaTrophy />
              </div>
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-emerald-400">Congratulations! You've Won! 🏆</h2>
                <p className="text-gray-300 mt-1">
                  You have matched numbers in a recent draw. Our team is verifying your scores.
                  Check the <span className="text-emerald-400 font-bold">My Wins</span> section below for details.
                </p>
              </div>
            </div>
          )}

          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ staggerChildren: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10"
          >
            {[
              {
                icon: <FaCrown className="text-2xl" />,
                label: 'Subscription',
                value: profile?.subscription_status === 'active' ? 'Active' : 'Inactive',
                color: profile?.subscription_status === 'active' ? 'emerald' : 'red',
              },
              {
                icon: <FaGolfBall className="text-2xl" />,
                label: 'Scores Entered',
                value: `${scores.length}/5`,
                color: 'blue',
              },
              {
                icon: <FaHeart className="text-2xl" />,
                label: 'Charity',
                value: profile?.charity?.name || 'Not Selected',
                color: 'pink',
              },
              {
                icon: <FaTrophy className="text-2xl" />,
                label: 'Total Won',
                value: `£${wins.reduce((acc, w) => acc + (w.prize_amount || 0), 0).toFixed(2)}`,
                color: 'yellow',
              },
            ].map((card, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -5, borderColor: 'rgba(16,185,129,0.3)' }}
                className="bg-gray-900 rounded-2xl p-6 border border-gray-800 transition-colors shadow-lg"
              >
                <div className={`text-${card.color}-400 mb-3`}>{card.icon}</div>
                <div className="text-gray-400 text-sm">{card.label}</div>
                <div className="text-xl font-bold mt-1">{card.value}</div>
              </motion.div>
            ))}
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

            {/* Scores Section */}
            <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">My Scores</h2>
                <Link
                  href="/scores"
                  className="bg-emerald-500 hover:bg-emerald-400 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
                >
                  + Add Score
                </Link>
              </div>
              {scores.length === 0 ? (
                <div className="text-center py-10">
                  <FaGolfBall className="text-4xl text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No scores yet</p>
                  <Link href="/scores" className="text-emerald-400 hover:underline text-sm mt-2 inline-block">
                    Enter your first score →
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {scores.map((score, i) => (
                    <div key={score.id} className="flex justify-between items-center bg-gray-800 rounded-lg px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="text-gray-500 text-sm">#{i + 1}</span>
                        <span className="font-semibold">{score.score} pts</span>
                      </div>
                      <span className="text-gray-400 text-sm">
                        {new Date(score.played_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Subscription Section */}
            <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
              <h2 className="text-2xl font-bold mb-6">Subscription</h2>
              {profile?.subscription_status === 'active' ? (
                <div>
                  <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-4 mb-4">
                    <div className="text-emerald-400 font-bold">✅ Active Subscription</div>
                    <div className="text-gray-400 text-sm mt-1">
                      Plan: {profile?.subscription_plan || 'Monthly'}
                    </div>
                    {profile?.subscription_end_date && (
                      <div className="text-gray-400 text-sm">
                        Renews: {new Date(profile.subscription_end_date).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-6">
                    <div className="text-red-400 font-bold">❌ No Active Subscription</div>
                    <div className="text-gray-400 text-sm mt-1">Subscribe to enter draws and win prizes</div>
                  </div>
                  <Link
                    href="/subscribe"
                    className="w-full bg-emerald-500 hover:bg-emerald-400 text-white py-3 rounded-lg font-bold transition block text-center"
                  >
                    Subscribe Now →
                  </Link>
                </div>
              )}

              {/* Charity Section */}
              <div className="mt-6 pt-6 border-t border-gray-800">
                <h3 className="font-bold mb-3">My Charity</h3>
                {profile?.charity?.name ? (
                  <div className="bg-gray-800 rounded-lg p-4">
                    <div className="text-emerald-400 font-semibold">{profile.charity.name}</div>
                    <div className="text-gray-400 text-sm mt-1">
                      Contributing {profile?.charity_percentage || 10}% of subscription
                    </div>
                  </div>
                ) : (
                  <Link
                    href="/charities"
                    className="block bg-gray-800 hover:bg-gray-700 rounded-lg p-4 transition"
                  >
                    <div className="text-gray-400">No charity selected</div>
                    <div className="text-emerald-400 text-sm mt-1">Choose a charity →</div>
                  </Link>
                )}
              </div>
            </div>

          </div>

          {/* draws Section */}
          <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800 mt-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Upcoming Draws</h2>
              <Link href="/draws" className="text-emerald-400 hover:underline text-sm">
                View all →
              </Link>
            </div>
            {draws.length === 0 ? (
              <div className="text-center py-10">
                <FaCalendar className="text-4xl text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">No upcoming draws yet</p>
                <p className="text-gray-500 text-sm mt-1">Check back soon for the next monthly draw</p>
              </div>
            ) : (
              <div className="space-y-4">
                {draws.map((draw) => (
                  <div key={draw.id} className="bg-gray-800 rounded-xl p-5 md:p-6 border border-gray-700/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <h3 className="font-bold text-lg">{draw.title}</h3>
                      <div className="flex items-center gap-2 text-gray-400 text-sm mt-1">
                        <FaCalendar className="text-emerald-400 text-xs" />
                        {new Date(draw.draw_date).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </div>
                    </div>
                    <div className="flex gap-3 w-full md:w-auto">
                      <div className="bg-gray-900 px-4 py-2 rounded-lg text-center flex-1 md:flex-none">
                        <div className="text-emerald-400 font-bold text-sm">£{draw.jackpot_amount?.toFixed(0)}</div>
                        <div className="text-gray-500 text-[10px] uppercase font-bold">Jackpot</div>
                      </div>
                      <div className="bg-gray-900 px-4 py-2 rounded-lg text-center flex-1 md:flex-none">
                        <div className="text-blue-400 font-bold text-sm">£{draw.total_pool?.toFixed(0)}</div>
                        <div className="text-gray-500 text-[10px] uppercase font-bold">Total Pool</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* wins Section */}
          <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800 mt-8">
            <h2 className="text-2xl font-bold mb-6">My Wins</h2>
            {wins.length === 0 ? (
              <div className="text-center py-10">
                <FaTrophy className="text-4xl text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">No wins yet</p>
                <p className="text-gray-500 text-sm mt-1">Every score you enter is a chance to win. Keep playing!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {wins.map((win) => (
                  <div key={win.id} className="bg-gray-800 rounded-xl p-6 border border-gray-700/50">
                    <div className="flex justify-between items-start mb-4">
                      <div className="text-emerald-400 text-2xl font-black">£{win.prize_amount?.toFixed(2)}</div>
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${win.payment_status === 'paid' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-yellow-500/20 text-yellow-400'
                        }`}>
                        {win.payment_status}
                      </span>
                    </div>
                    <div className="font-bold mb-1">{win.draws?.title}</div>
                    <div className="text-gray-500 text-xs mb-4">{win.match_type} match</div>
                    <div className="pt-4 border-t border-gray-700 flex justify-between items-center">
                      <div className="text-[10px] text-gray-500 font-bold uppercase">Status</div>
                      <div className={`text-xs font-bold ${win.verified ? 'text-emerald-400' : 'text-yellow-400'}`}>
                        {win.verified ? 'VERIFIED' : 'PENDING VERIFICATION'}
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