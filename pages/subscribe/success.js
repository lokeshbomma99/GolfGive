import Head from 'next/head'
import { useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'

export default function SubscribeSuccess() {
  const router = useRouter()
  const { plan, userId } = router.query

  useEffect(() => {
    if (userId && plan) {
      updateSubscription()
    }
  }, [userId, plan])

  const updateSubscription = async () => {
    const endDate = plan === 'yearly'
      ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)

    await supabase
      .from('profiles')
      .update({
        subscription_status: 'active',
        subscription_plan: plan,
        subscription_end_date: endDate.toISOString(),
      })
      .eq('id', userId)
  }

  return (
    <>
      <Head>
        <title>Welcome to GolfGive!</title>
      </Head>
      <main className="min-h-screen bg-gray-950 text-white flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-8xl mb-6">🎉</div>
          <h1 className="text-4xl font-black mb-4">
            You're <span className="text-emerald-400">In!</span>
          </h1>
          <p className="text-gray-400 text-lg mb-8">
            Your subscription is now active. Start entering scores and join the next monthly draw!
          </p>
          <div className="bg-gray-900 rounded-2xl p-6 border border-emerald-500/30 mb-8">
            <div className="text-emerald-400 font-bold text-lg">✅ Subscription Active</div>
            <div className="text-gray-400 text-sm mt-1 capitalize">
              Plan: {plan}
            </div>
          </div>
          <Link
            href="/dashboard"
            className="bg-emerald-500 hover:bg-emerald-400 text-white px-8 py-4 rounded-full font-bold text-lg transition inline-block"
          >
            Go to Dashboard →
          </Link>
        </div>
      </main>
    </>
  )
}