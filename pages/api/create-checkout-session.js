import { stripe } from '../../lib/stripe'
import { supabase } from '../../lib/supabase'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { plan, userId, email } = req.body

  const prices = {
    monthly: {
      amount: 999,
      interval: 'month',
      label: 'Monthly Plan'
    },
    yearly: {
      amount: 7999,
      interval: 'year',
      label: 'Yearly Plan'
    }
  }

  const selectedPlan = prices[plan]

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription',
      customer_email: email,
      line_items: [
        {
          price_data: {
            currency: 'gbp',
            product_data: {
              name: `GolfGive ${selectedPlan.label}`,
              description: 'Golf charity subscription — scores, draws & giving',
            },
            unit_amount: selectedPlan.amount,
            recurring: {
              interval: selectedPlan.interval,
            },
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/subscribe/success?session_id={CHECKOUT_SESSION_ID}&plan=${plan}&userId=${userId}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/subscribe`,
    })

    res.status(200).json({ url: session.url })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}