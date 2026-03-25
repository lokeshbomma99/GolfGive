import Head from 'next/head'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../lib/supabase'
import { FaGolfBall, FaTrash } from 'react-icons/fa'

export default function Scores() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [scores, setScores] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [form, setForm] = useState({
    score: '',
    played_at: '',
  })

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
    await fetchScores(user.id)
    setLoading(false)
  }

  const fetchScores = async (userId) => {
    const { data } = await supabase
      .from('scores')
      .select('*')
      .eq('user_id', userId)
      .order('played_at', { ascending: false })
    setScores(data || [])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    const scoreValue = parseInt(form.score)
    if (scoreValue < 1 || scoreValue > 45) {
      setError('Score must be between 1 and 45')
      setSaving(false)
      return
    }

    // If already 5 scores, delete the oldest one
    if (scores.length >= 5) {
      const oldest = scores[scores.length - 1]
      await supabase.from('scores').delete().eq('id', oldest.id)
    }

    // Insert new score
    const { error } = await supabase.from('scores').insert({
      user_id: user.id,
      score: scoreValue,
      played_at: form.played_at,
    })

    if (error) {
      setError(error.message)
      setSaving(false)
      return
    }

    setSuccess('Score added successfully!')
    setForm({ score: '', played_at: '' })
    await fetchScores(user.id)
    setSaving(false)
  }

  const handleDelete = async (id) => {
    await supabase.from('scores').delete().eq('id', id)
    await fetchScores(user.id)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-emerald-400 text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>My Scores — GolfGive</title>
      </Head>
      <main className="min-h-screen bg-gray-950 text-white">

        {/* Navbar */}
        <nav className="flex justify-between items-center px-8 py-5 border-b border-gray-800">
          <Link href="/" className="text-2xl font-bold text-emerald-400">⛳ GolfGive</Link>
          <div className="flex gap-6 items-center">
            <Link href="/dashboard" className="text-gray-300 hover:text-white transition">Dashboard</Link>
            <button
              onClick={async () => { await supabase.auth.signOut(); router.push('/') }}
              className="border border-gray-600 hover:border-red-400 text-gray-300 hover:text-red-400 px-5 py-2 rounded-full transition"
            >
              Logout
            </button>
          </div>
        </nav>

        <div className="max-w-3xl mx-auto px-8 py-10">

          <div className="mb-8">
            <h1 className="text-4xl font-black">My <span className="text-emerald-400">Scores</span></h1>
            <p className="text-gray-400 mt-2">Enter your Stableford scores (1-45). Only your latest 5 scores are kept.</p>
          </div>

          {/* Add Score Form */}
          <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800 mb-8">
            <h2 className="text-xl font-bold mb-6">Add New Score</h2>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg mb-4 text-sm">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 py-3 rounded-lg mb-4 text-sm">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Stableford Score (1-45)
                </label>
                <input
                  type="number"
                  min="1"
                  max="45"
                  value={form.score}
                  onChange={(e) => setForm({ ...form, score: e.target.value })}
                  required
                  placeholder="e.g. 32"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Date Played
                </label>
                <input
                  type="date"
                  value={form.played_at}
                  onChange={(e) => setForm({ ...form, played_at: e.target.value })}
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-800 text-white py-3 rounded-lg font-bold transition"
                >
                  {saving ? 'Saving...' : '+ Add Score'}
                </button>
              </div>
            </form>

            {scores.length >= 5 && (
              <div className="mt-4 bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 px-4 py-3 rounded-lg text-sm">
                ⚠️ You already have 5 scores. Adding a new one will remove your oldest score.
              </div>
            )}
          </div>

          {/* Scores List */}
          <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
            <h2 className="text-xl font-bold mb-6">
              My Scores
              <span className="text-gray-500 text-sm font-normal ml-2">({scores.length}/5)</span>
            </h2>

            {scores.length === 0 ? (
              <div className="text-center py-10">
                <FaGolfBall className="text-4xl text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">No scores yet — add your first score above!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {scores.map((score, i) => (
                  <div
                    key={score.id}
                    className="flex justify-between items-center bg-gray-800 rounded-xl px-6 py-4"
                  >
                    <div className="flex items-center gap-4">
                      <span className="bg-emerald-500/20 text-emerald-400 text-xs font-bold px-2 py-1 rounded">
                        #{i + 1}
                      </span>
                      <div>
                        <div className="font-bold text-lg">{score.score} points</div>
                        <div className="text-gray-400 text-sm">
                          {new Date(score.played_at).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(score.id)}
                      className="text-gray-500 hover:text-red-400 transition p-2"
                    >
                      <FaTrash />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 text-center">
            <Link href="/dashboard" className="text-emerald-400 hover:underline">
              ← Back to Dashboard
            </Link>
          </div>

        </div>
      </main>
    </>
  )
}