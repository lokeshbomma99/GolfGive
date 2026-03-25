import Head from 'next/head'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../lib/supabase'
import { FaCheck, FaCrown } from 'react-icons/fa'

export default function Subscribe() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState('monthly')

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
  }

  const handleSubscribe = async (plan) => {
    setLoading(true)
    try {
      const res = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan,
          userId: user.id,
          email: user.email,
        }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      }
    } catch (error) {
      console.error(error)
    }
    setLoading(false)
  }

  const plans = [
    {
      id: 'monthly',
      name: 'Monthly',
      price: '£9.99',
      period: 'per month',
      description: 'Perfect for casual golfers',
      features: [
        'Enter up to 5 scores per month',
        'Participate in monthly draws',
        'Support your chosen charity',
        '10% charity contribution',
        'Winner verification system',
      ],
      color: 'emerald',
      popular: false,
    },
    {
      id: 'yearly',
      name: 'Yearly',
      price: '£79.99',
      period: 'per year',
      description: 'Best value — save 33%!',
      features: [
        'Everything in Monthly',
        '2 months completely free',
        'Priority draw entry',
        'Increased charity impact',
        'Exclusive yearly member badge',
      ],
      color: 'yellow',
      popular: true,
    },
  ]

  return (
    <>
      <Head>
        <title>Subscribe — GolfGive</title>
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

        <div className="max-w-5xl mx-auto px-8 py-16">

          {/* Header */}
          <div className="text-center mb-16">
            <span className="bg-emerald-500/10 text-emerald-400 text-sm font-semibold px-4 py-1 rounded-full border border-emerald-500/20">
              🏆 Join 2,400+ golfers
            </span>
            <h1 className="text-5xl font-black mt-6 mb-4">
              Choose Your <span className="text-emerald-400">Plan</span>
            </h1>
            <p className="text-gray-400 text-xl max-w-xl mx-auto">
              Every subscription enters you into monthly prize draws and supports your chosen charity.
            </p>
          </div>

          {/* Plans */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`relative bg-gray-900 rounded-2xl p-8 border ${
                  plan.popular
                    ? 'border-yellow-500/50'
                    : 'border-gray-800'
                } hover:border-emerald-500/50 transition`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-yellow-500 text-black text-xs font-bold px-4 py-1 rounded-full">
                      ⭐ BEST VALUE
                    </span>
                  </div>
                )}

                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    <FaCrown className={`text-${plan.color}-400`} />
                    <h2 className="text-xl font-bold">{plan.name}</h2>
                  </div>
                  <div className={`text-5xl font-black text-${plan.color}-400 mb-1`}>
                    {plan.price}
                  </div>
                  <div className="text-gray-400 text-sm">{plan.period}</div>
                  <div className="text-gray-400 text-sm mt-2">{plan.description}</div>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm">
                      <FaCheck className="text-emerald-400 flex-shrink-0" />
                      <span className="text-gray-300">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleSubscribe(plan.id)}
                  disabled={loading}
                  className={`w-full py-4 rounded-xl font-bold text-lg transition ${
                    plan.popular
                      ? 'bg-yellow-500 hover:bg-yellow-400 text-black'
                      : 'bg-emerald-500 hover:bg-emerald-400 text-white'
                  } disabled:opacity-50`}
                >
                  {loading ? 'Redirecting...' : `Subscribe ${plan.name} →`}
                </button>
              </div>
            ))}
          </div>

          {/* Trust badges */}
          <div className="text-center mt-12">
            <p className="text-gray-500 text-sm">
              🔒 Secure payments via Stripe · Cancel anytime · 10% goes to charity
            </p>
          </div>

        </div>
      </main>
    </>
  )
}