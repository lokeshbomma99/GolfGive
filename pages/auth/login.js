import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/router'
import { supabase } from '../../lib/supabase'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import { motion } from 'framer-motion'

export default function Login() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({
    email: '',
    password: '',
  })

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data, error } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    // Check if admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single()

    if (profile?.role === 'admin') {
      router.push('/admin')
    } else {
      router.push('/dashboard')
    }

    setLoading(false)
  }

  return (
    <>
      <Head>
        <title>Login — GolfGive</title>
      </Head>
      <main className="min-h-screen bg-gray-950 text-white flex items-center justify-center px-4 overflow-hidden relative">
        {/* Animated Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/10 blur-[120px] rounded-full -z-10" />

        <div className="w-full max-w-4xl flex flex-col md:flex-row items-center gap-12 z-10">

          {/* Left: 3D Visual (Desktop only or top on mobile) */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 text-center hidden md:block"
          >
            <motion.div
              animate={{
                y: [0, -15, 0],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative relative"
            >
              <img
                src="/hero-golf-ball.png"
                alt="3D Golf Ball"
                className="w-64 h-64 mx-auto object-contain drop-shadow-[0_0_40px_rgba(16,185,129,0.3)]"
              />
              <motion.div
                animate={{ scale: [1, 0.9, 1], opacity: [0.2, 0.1, 0.2] }}
                transition={{ duration: 6, repeat: Infinity }}
                className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-32 h-4 bg-black/60 blur-xl rounded-full"
              />
            </motion.div>
            <h2 className="text-3xl font-black mt-10">Win Big, <span className="text-emerald-400">Give Back.</span></h2>
            <p className="text-gray-400 mt-4 max-w-sm mx-auto">Your journey back to the green starts here. Log in to manage your scores and draws.</p>
          </motion.div>

          {/* Right: Login Form */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md"
          >
            <div className="text-center mb-8 md:text-left">
              <Link href="/" className="text-2xl font-bold text-emerald-400 flex items-center gap-2 md:justify-start justify-center">
                ⛳ GolfGive
              </Link>
              <h1 className="text-3xl font-black mt-4">Welcome Back</h1>
              <p className="text-gray-400 mt-2 text-sm md:text-base">Enter your credentials to access your dashboard.</p>
            </div>

            <form onSubmit={handleLogin} className="bg-gray-900/50 backdrop-blur-xl rounded-3xl p-8 border border-gray-800 shadow-2xl">
              {router.query.signup === 'success' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 py-3 rounded-xl mb-6 text-sm flex items-center gap-2"
                >
                  <span>✅</span> Account created! Please log in below.
                </motion.div>
              )}

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl mb-6 text-sm flex items-center gap-2"
                >
                  <span>⚠️</span> {error}
                </motion.div>
              )}

              <div className="mb-5 space-y-2">
                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 ml-1">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="john@example.com"
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-all"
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
                    placeholder="••••••••"
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-all pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-emerald-400 transition"
                  >
                    {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-800 text-black py-4 rounded-xl font-black text-lg shadow-[0_10px_30px_rgba(16,185,129,0.3)] transition-all transform active:scale-[0.98]"
              >
                {loading ? 'Authenticating...' : 'Login Now →'}
              </button>

              <div className="text-center mt-8">
                <p className="text-gray-400 text-sm mb-4">
                  New to GolfGive?{' '}
                  <Link href="/auth/signup" className="text-emerald-400 font-bold hover:underline">
                    Create free account
                  </Link>
                </p>

                <div className="pt-6 border-t border-gray-800">
                  <p className="text-xs font-black uppercase tracking-widest text-gray-500 mb-4">Quick Demo Access</p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setForm({ email: 'admin@gmail.com', password: 'admin123' })}
                      className="bg-gray-800 hover:bg-gray-700 text-gray-300 py-2 rounded-lg text-xs font-bold transition flex flex-col items-center gap-1"
                    >
                      <span className="text-emerald-400">Admin</span>
                      <span className="text-[10px] opacity-50">admin@gmail.com</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ email: 'user@gmail.com', password: 'user123' })}
                      className="bg-gray-800 hover:bg-gray-700 text-gray-300 py-2 rounded-lg text-xs font-bold transition flex flex-col items-center gap-1"
                    >
                      <span className="text-blue-400">User</span>
                      <span className="text-[10px] opacity-50">user@gmail.com</span>
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      </main>
    </>
  )
}