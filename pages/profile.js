import Head from 'next/head'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../lib/supabase'
import { FaUser, FaHeart, FaSave } from 'react-icons/fa'

export default function Profile() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [charities, setCharities] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState('')
  const [form, setForm] = useState({
    full_name: '',
    charity_id: '',
    charity_percentage: 10,
    payment_info: '',
  })

  useEffect(() => { getData() }, [])

  const getData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth/login'); return }
    setUser(user)

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    const { data: charities } = await supabase
      .from('charities')
      .select('id, name')
      .eq('is_active', true)

    setProfile(profile)
    setCharities(charities || [])
    setForm({
      full_name: profile?.full_name || '',
      charity_id: profile?.charity_id || '',
      charity_percentage: profile?.charity_percentage || 10,
      payment_info: profile?.payment_info || '',
    })
    setLoading(false)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)

    const { error } = await supabase
      .from('profiles')
      .update(form)
      .eq('id', user.id)

    if (!error) {
      setSuccess('Profile updated successfully!')
      setTimeout(() => setSuccess(''), 3000)
    }
    setSaving(false)
  }

  if (loading) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-emerald-400 text-xl">Loading...</div>
    </div>
  )

  return (
    <>
      <Head><title>My Profile — GolfGive</title></Head>
      <main className="min-h-screen bg-gray-950 text-white">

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

        <div className="max-w-2xl mx-auto px-8 py-10">
          <div className="mb-8">
            <h1 className="text-4xl font-black">My <span className="text-emerald-400">Profile</span></h1>
            <p className="text-gray-400 mt-2">Update your personal info and charity preferences</p>
          </div>

          {success && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 py-3 rounded-xl mb-6 text-center font-semibold">
              ✅ {success}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-6">

            {/* Personal Info */}
            <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
              <div className="flex items-center gap-3 mb-6">
                <FaUser className="text-emerald-400" />
                <h2 className="text-xl font-bold">Personal Info</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Email</label>
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-gray-500 cursor-not-allowed"
                  />
                  <p className="text-gray-600 text-xs mt-1">Email cannot be changed</p>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Payment Details (for prizes)</label>
                  <textarea
                    value={form.payment_info}
                    onChange={(e) => setForm({ ...form, payment_info: e.target.value })}
                    placeholder="Enter your Bank AC, PayPal, or Stripe email for prize payouts..."
                    rows={3}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition"
                  />
                  <p className="text-gray-600 text-xs mt-1">This info is only visible to the Admin.</p>
                </div>
              </div>
            </div>

            {/* Charity Preferences */}
            <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
              <div className="flex items-center gap-3 mb-6">
                <FaHeart className="text-pink-400" />
                <h2 className="text-xl font-bold">Charity Preferences</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Select Charity</label>
                  <select
                    value={form.charity_id}
                    onChange={(e) => setForm({ ...form, charity_id: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition"
                  >
                    <option value="">-- Select a charity --</option>
                    {charities.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">
                    Contribution Percentage: <span className="text-emerald-400 font-bold">{form.charity_percentage}%</span>
                  </label>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    step="5"
                    value={form.charity_percentage}
                    onChange={(e) => setForm({ ...form, charity_percentage: parseInt(e.target.value) })}
                    className="w-full accent-emerald-500"
                  />
                  <div className="flex justify-between text-gray-500 text-xs mt-1">
                    <span>10% (minimum)</span>
                    <span>100% (full donation)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Subscription Info */}
            <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
              <h2 className="text-xl font-bold mb-4">Subscription</h2>
              <div className="flex justify-between items-center">
                <div>
                  <div className={`font-bold ${profile?.subscription_status === 'active' ? 'text-emerald-400' : 'text-red-400'}`}>
                    {profile?.subscription_status === 'active' ? '✅ Active' : '❌ Inactive'}
                  </div>
                  {profile?.subscription_plan && (
                    <div className="text-gray-400 text-sm capitalize mt-1">Plan: {profile.subscription_plan}</div>
                  )}
                </div>
                {profile?.subscription_status !== 'active' && (
                  <Link href="/subscribe" className="bg-emerald-500 hover:bg-emerald-400 text-white px-6 py-2 rounded-lg font-semibold transition">
                    Subscribe →
                  </Link>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-800 text-white py-4 rounded-xl font-bold text-lg transition flex items-center justify-center gap-3"
            >
              <FaSave />
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link href="/dashboard" className="text-emerald-400 hover:underline">← Back to Dashboard</Link>
          </div>
        </div>
      </main>
    </>
  )
}