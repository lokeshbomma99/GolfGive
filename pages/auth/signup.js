import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/router'
import { supabase } from '../../lib/supabase'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import { motion } from 'framer-motion'

export default function Signup() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
  })

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: { full_name: form.full_name }
      }
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    // Create profile
    if (data.user) {
      await supabase.from('profiles').insert({
        id: data.user.id,
        full_name: form.full_name,
        email: form.email,
        role: 'subscriber',
        subscription_status: 'inactive',
        has_onboarded: false
      })
    }

    router.push('/auth/login?signup=success')
    setLoading(false)
  }

  return (
    <>
      <Head>
        <title>Sign Up — GolfGive</title>
      </Head>
      <main className="min-h-screen bg-gray-950 text-white flex items-center justify-center px-4 overflow-hidden relative">
        {/* Background Glow */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/5 blur-[120px] rounded-full -z-10" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/5 blur-[120px] rounded-full -z-10" />

        <div className="w-full max-w-4xl flex flex-col md:flex-row items-center gap-12 z-10">

          {/* Right side form (swapped on signup for variety) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md order-2 md:order-1"
          >
            <div className="text-center mb-8 md:text-left">
              <Link href="/" className="text-2xl font-bold text-emerald-400 flex items-center gap-2 md:justify-start justify-center">
                ⛳ GolfGive
              </Link>
              <h1 className="text-3xl font-black mt-4">Join the Club</h1>
              <p className="text-gray-400 mt-2 text-sm md:text-base">Start winning prizes and supporting charities today.</p>
            </div>

            <form onSubmit={handleSignup} className="bg-gray-900/50 backdrop-blur-xl rounded-3xl p-8 border border-gray-800 shadow-2xl">
              {error && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl mb-6 text-sm">
                  {error}
                </motion.div>
              )}

              <div className="mb-5 space-y-2">
                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 ml-1">Full Name</label>
                <input
                  type="text"
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  required
                  placeholder="John Smith"
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-emerald-500 transition-all"
                />
              </div>

              <div className="mb-5 space-y-2">
                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 ml-1">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="john@example.com"
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-emerald-500 transition-all"
                />
              </div>

              <div className="mb-8 space-y-2 relative">
                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 ml-1">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    placeholder="Min 6 characters"
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-emerald-500 transition-all pr-12"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-emerald-400 transition">
                    {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-800 text-black py-4 rounded-xl font-black text-lg shadow-[0_10px_30px_rgba(16,185,129,0.3)] transition-all transform active:scale-[0.98]"
              >
                {loading ? 'Creating Account...' : 'Get Started Now →'}
              </button>

              <div className="text-center mt-8 text-sm text-gray-400">
                Already member? <Link href="/auth/login" className="text-emerald-400 font-bold hover:underline">Login here</Link>
              </div>
            </form>
          </motion.div>

          {/* Right: 3D Visual (swapped order) */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 text-center hidden md:block order-1 md:order-2"
          >
            <motion.div
              animate={{
                y: [0, 20, 0],
                rotate: [0, -5, 5, 0]
              }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            >
              <img
                src="/hero-golf-ball.png"
                alt="3D Golf Ball"
                className="w-72 h-72 mx-auto object-contain drop-shadow-[0_0_40px_rgba(16,185,129,0.3)] filter brightness-110"
              />
            </motion.div>
            <h2 className="text-3xl font-black mt-10">Total Prizes: <span className="text-emerald-400">£120,450.00</span></h2>
            <p className="text-gray-400 mt-4 max-w-sm mx-auto">Join the premium community of golfers competing for massive prize pools every single month.</p>
          </motion.div>
        </div>
      </main>
    </>
  )
}