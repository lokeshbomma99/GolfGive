import Head from 'next/head'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { supabase } from '../lib/supabase'
import { FaGolfBall, FaHeart, FaTrophy, FaUsers, FaBars, FaTimes } from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import Script from 'next/script'

export default function Home() {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [user, setUser] = useState(null)

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
    }
    getUser()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setMenuOpen(false)
    router.push('/')
  }

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  }

  const stagger = {
    initial: { opacity: 0 },
    whileInView: { opacity: 1 },
    viewport: { once: true },
    transition: { staggerChildren: 0.2 }
  }

  return (
    <>
      <Head>
        <title>GolfGive — Play. Win. Give.</title>
        <meta name="description" content="Golf charity subscription platform" />
      </Head>

      <Script
        type="module"
        src="https://unpkg.com/@splinetool/viewer@1.9.21/build/spline-viewer.js"
      />

      <main className="min-h-screen bg-gray-950 text-white overflow-hidden">

        {/* Navbar */}
        <nav className="flex justify-between items-center px-6 md:px-8 py-5 border-b border-gray-800 relative z-50 bg-gray-950/80 backdrop-blur-md">
          <Link href="/" className="text-2xl font-bold text-emerald-400">⛳ GolfGive</Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex gap-6 items-center">
            <Link href="/charities" className="text-gray-300 hover:text-white transition">Charities</Link>
            <Link href="/draws" className="text-gray-300 hover:text-white transition">Draws</Link>
            {user ? (
              <>
                <Link href="/dashboard" className="text-gray-300 hover:text-white transition">Dashboard</Link>
                <button
                  onClick={handleLogout}
                  className="border border-gray-600 hover:border-red-400 text-gray-300 hover:text-red-400 px-5 py-2 rounded-full transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="text-gray-300 hover:text-white transition">Login</Link>
                <Link href="/auth/signup" className="bg-emerald-500 hover:bg-emerald-400 text-white px-5 py-2 rounded-full font-semibold transition">
                  Subscribe Now
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-gray-300 hover:text-white p-2"
          >
            {menuOpen ? <FaTimes className="text-xl" /> : <FaBars className="text-xl" />}
          </button>

          {/* Mobile Menu Dropdown */}
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="absolute top-full left-0 right-0 bg-gray-900 border-b border-gray-800 z-50 flex flex-col px-6 py-4 gap-4 md:hidden overflow-hidden"
              >
                <Link href="/charities" onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-white transition py-2">Charities</Link>
                <Link href="/draws" onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-white transition py-2">Draws</Link>
                {user ? (
                  <>
                    <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-white transition py-2">Dashboard</Link>
                    <button
                      onClick={handleLogout}
                      className="text-left text-red-400 hover:text-red-300 transition py-2"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/auth/login" onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-white transition py-2">Login</Link>
                    <Link href="/auth/signup" onClick={() => setMenuOpen(false)}
                      className="bg-emerald-500 hover:bg-emerald-400 text-white px-5 py-3 rounded-full font-semibold transition text-center">
                      Subscribe Now
                    </Link>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </nav>

        {/* Hero Section */}
        <section className="relative min-h-[90vh] flex items-center justify-center px-6 md:px-12 py-20 overflow-hidden">
          {/* Background Glows */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 blur-[120px] rounded-full animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 blur-[120px] rounded-full animate-pulse delay-700" />

          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">

            {/* Left: Content */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="flex flex-col items-center lg:items-start text-center lg:text-left"
            >
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-emerald-500/10 text-emerald-400 text-xs md:text-sm font-semibold px-4 py-1 rounded-full mb-6 border border-emerald-500/20 backdrop-blur-sm"
              >
                🏆 Monthly Prize Draws · Charity Impact · Golf Scores
              </motion.span>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-5xl sm:text-6xl md:text-7xl xl:text-8xl font-black leading-tight mb-6 bg-gradient-to-b from-white to-gray-400 bg-clip-text text-transparent"
              >
                Play Golf.<br />
                <span className="text-emerald-400">Win Big.</span><br />
                Change Lives.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-gray-400 text-base md:text-xl max-w-xl mb-10"
              >
                Join the ultimate golf community where every scorecard counts. Win cash prizes while supporting the causes you love.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
              >
                <Link href={user ? "/dashboard" : "/auth/signup"}
                  className="bg-emerald-500 hover:bg-emerald-400 text-white px-8 py-5 rounded-full text-lg font-bold transition transform hover:scale-105 shadow-[0_0_30px_rgba(16,185,129,0.3)] text-center">
                  {user ? "Go to Dashboard" : "Start Playing Today →"}
                </Link>
                <Link href="/draws"
                  className="bg-white/5 border border-white/10 hover:bg-white/10 text-white px-8 py-5 rounded-full text-lg transition backdrop-blur-md text-center">
                  See How It Works
                </Link>
              </motion.div>
            </motion.div>

            {/* Right: 3D Model Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.3 }}
              className="relative aspect-square w-full max-w-[500px] mx-auto lg:max-w-none flex items-center justify-center pt-8"
            >
              {/* Floating 3D Ball Image (Stable and Beautiful) */}
              <div className="relative w-full h-full flex items-center justify-center group">
                <motion.div
                  animate={{
                    y: [0, -20, 0],
                    rotate: [0, 5, -5, 0]
                  }}
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="relative z-10 w-4/5 h-4/5 md:w-full md:h-full flex items-center justify-center p-8"
                >
                  <img
                    src="/hero-golf-ball.png"
                    alt="Premium Golf Ball"
                    className="w-full h-auto object-contain drop-shadow-[0_20px_50px_rgba(16,185,129,0.4)]"
                  />
                </motion.div>

                {/* Dynamic Shadow */}
                <motion.div
                  animate={{
                    scale: [1, 0.8, 1],
                    opacity: [0.3, 0.1, 0.3]
                  }}
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="absolute bottom-10 left-1/2 -translate-x-1/2 w-3/5 h-10 bg-black/60 blur-2xl rounded-[100%]"
                />

                {/* Floating Badges */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                  className="absolute top-10 right-0 md:right-10 bg-emerald-500 text-black font-bold px-4 py-2 rounded-xl rotate-12 shadow-[0_0_20px_rgba(16,185,129,0.5)] z-20"
                >
                  LIVE DRAW
                </motion.div>
                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                  className="absolute bottom-20 left-0 md:left-8 bg-gray-950/80 backdrop-blur-md border border-white/10 text-white px-4 py-3 rounded-2xl flex items-center gap-3 shadow-2xl z-20"
                >
                  <div className="w-3 h-3 bg-emerald-400 rounded-full animate-ping" />
                  <span className="text-sm font-bold">£12,000 Pool</span>
                </motion.div>
              </div>

              {/* Background abstract glow */}
              <div className="absolute -z-10 inset-0 bg-emerald-500/10 blur-[100px] rounded-full" />
            </motion.div>

          </div>

          {/* Scroll Indicator */}
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="absolute bottom-10 hidden lg:flex text-emerald-400 opacity-50 flex-col items-center gap-2"
          >
            <span className="text-[10px] uppercase tracking-widest font-bold">Scroll</span>
            <div className="w-1 h-12 rounded-full border border-emerald-400/30 flex justify-center p-1">
              <div className="w-1 h-3 bg-emerald-400 rounded-full" />
            </div>
          </motion.div>
        </section>

        {/* Stats Section */}
        <motion.section
          {...stagger}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 px-6 md:px-8 py-16 md:py-24 border-t border-gray-800 bg-gray-950 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-500/5 to-transparent" />
          {[
            { label: 'Active Players', value: '2,400+' },
            { label: 'Donated to Charity', value: '£48,000' },
            { label: 'Monthly Prize Pool', value: '£12,000' },
            { label: 'Charities Supported', value: '24' },
          ].map((stat) => (
            <motion.div key={stat.label} variants={fadeIn} className="text-center">
              <div className="text-3xl md:text-4xl font-black text-emerald-400">{stat.value}</div>
              <div className="text-gray-400 text-sm md:text-base mt-1 uppercase tracking-widest">{stat.label}</div>
            </motion.div>
          ))}
        </motion.section>

        {/* How It Works */}
        <section className="px-6 md:px-8 py-24 md:py-32 border-t border-gray-800 relative bg-gray-950">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-emerald-500/5 blur-[120px] rounded-full" />

          <motion.h2
            {...fadeIn}
            className="text-4xl md:text-6xl font-black text-center mb-16 md:mb-24 relative z-10"
          >
            How It Works
          </motion.h2>

          <motion.div
            {...stagger}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 max-w-7xl mx-auto relative z-10"
          >
            {[
              { icon: <FaUsers className="text-3xl" />, title: 'Subscribe', desc: 'Choose a monthly or yearly plan and join the community.' },
              { icon: <FaGolfBall className="text-3xl" />, title: 'Enter Scores', desc: 'Submit your last 5 Stableford scores after each round.' },
              { icon: <FaTrophy className="text-3xl" />, title: 'Win Prizes', desc: 'Your scores enter monthly draws with cash prize pools.' },
              { icon: <FaHeart className="text-3xl" />, title: 'Give Back', desc: 'A portion of every subscription goes to your chosen charity.' },
            ].map((step, i) => (
              <motion.div
                key={i}
                variants={fadeIn}
                whileHover={{ y: -10, scale: 1.02, borderColor: 'rgba(16,185,129,0.5)' }}
                className="bg-gray-900/50 backdrop-blur-xl rounded-3xl p-8 md:p-10 border border-gray-800 transition-all duration-300 shadow-xl"
              >
                <motion.div
                  initial={{ rotate: -10 }}
                  whileHover={{ rotate: 10 }}
                  className="bg-emerald-500/20 w-16 h-16 rounded-2xl flex items-center justify-center text-emerald-400 mb-6 shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                >
                  {step.icon}
                </motion.div>
                <h3 className="text-xl md:text-2xl font-bold mb-3">{step.title}</h3>
                <p className="text-gray-400 text-sm md:text-lg leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* Prize Pool Section */}
        <section className="px-6 md:px-8 py-24 md:py-32 border-t border-gray-800 bg-black/40">
          <motion.h2
            {...fadeIn}
            className="text-4xl md:text-6xl font-black text-center mb-6"
          >
            Prize Pool Breakdown
          </motion.h2>
          <motion.p
            {...fadeIn}
            className="text-center text-gray-400 mb-16 md:mb-24 text-base md:text-xl max-w-2xl mx-auto"
          >
            Every subscription contributes to the monthly prize pool. Match more, win more!
          </motion.p>

          <motion.div
            {...stagger}
            className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:gap-8 max-w-5xl mx-auto"
          >
            {[
              { match: '5-Number Match', share: '40%', color: 'emerald', note: 'Jackpot — rolls over if unclaimed' },
              { match: '4-Number Match', share: '35%', color: 'blue', note: 'Split equally among winners' },
              { match: '3-Number Match', share: '25%', color: 'purple', note: 'Split equally among winners' },
            ].map((tier) => (
              <motion.div
                key={tier.match}
                variants={fadeIn}
                whileHover={{ scale: 1.05 }}
                className={`bg-gray-900/80 rounded-3xl p-8 md:p-10 border border-${tier.color}-500/30 text-center shadow-xl`}
              >
                <div className={`text-5xl md:text-6xl font-black text-${tier.color}-400 mb-3`}>{tier.share}</div>
                <div className="text-xl md:text-2xl font-bold mb-3">{tier.match}</div>
                <div className="text-gray-500 text-sm md:text-base">{tier.note}</div>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* CTA Section */}
        <section className="px-6 md:px-8 py-24 md:py-40 text-center relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-emerald-500/10 blur-[150px] rounded-full animate-pulse" />

          <motion.h2
            {...fadeIn}
            className="text-5xl sm:text-6xl md:text-8xl font-black mb-8 relative z-10"
          >
            Ready to Make Every<br />
            <span className="text-emerald-400">Round Count?</span>
          </motion.h2>

          <motion.p
            {...fadeIn}
            className="text-gray-400 text-lg md:text-2xl mb-12 max-w-2xl mx-auto relative z-10"
          >
            Join thousands of golfers winning prizes and supporting charities they love.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative z-10"
          >
            <Link href={user ? "/dashboard" : "/auth/signup"}
              className="bg-emerald-500 hover:bg-emerald-400 text-white px-10 md:px-16 py-5 md:py-6 rounded-full text-xl md:text-2xl font-bold transition transform hover:scale-110 shadow-[0_0_50px_rgba(16,185,129,0.4)] inline-block">
              {user ? "Back to Dashboard" : "Subscribe Today →"}
            </Link>
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="border-t border-gray-800 px-6 md:px-8 py-12 text-center text-gray-500 text-sm bg-gray-950">
          <Link href="/" className="text-xl font-bold text-emerald-400 block mb-4">⛳ GolfGive</Link>
          © 2025 GolfGive. All rights reserved. · Built for charity, powered by passion.
        </footer>

      </main>
    </>
  )
}