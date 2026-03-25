import { buffer } from 'micro'
import { stripe } from '../../lib/stripe'
import supabaseAdmin from '../../lib/supabaseAdmin'

export const config = {
  api: { bodyParser: false }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const buf = await buffer(req)
  const sig = req.headers['stripe-signature']
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  let event
  try {
    event = stripe.webhooks.constructEvent(buf, sig, webhookSecret)
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`)
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object
    const userId = session.success_url.match(/userId=([^&]+)/)?.[1]
    const plan = session.success_url.match(/plan=([^&]+)/)?.[1]

    if (userId && plan) {
      const endDate = plan === 'yearly'
        ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
        : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)

      await supabaseAdmin.from('profiles').update({
        subscription_status: 'active',
        subscription_plan: plan,
        subscription_end_date: endDate.toISOString(),
        stripe_customer_id: session.customer,
      }).eq('id', userId)

      await supabaseAdmin.from('subscriptions').insert({
        user_id: userId,
        plan,
        status: 'active',
        stripe_subscription_id: session.subscription,
        amount: session.amount_total / 100,
        end_date: endDate.toISOString(),
      })
    }
  }

  if (event.type === 'customer.subscription.deleted') {
    const sub = event.data.object
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('stripe_customer_id', sub.customer)
      .single()

    if (profile) {
      await supabaseAdmin.from('profiles').update({
        subscription_status: 'cancelled',
      }).eq('id', profile.id)
    }
  }

  res.status(200).json({ received: true })
}
```

Add to `.env.local`:
```
STRIPE_WEBHOOK_SECRET=whsec_placeholder