export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { drawId, mode } = req.body
  // mode = 'random' or 'algorithmic'

  try {
    // Import supabase with service role for admin operations
    const { createClient } = require('@supabase/supabase-js')
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    )

    let winningNumbers = []

    if (mode === 'random') {
      // Generate 5 random numbers between 1-45
      while (winningNumbers.length < 5) {
        const num = Math.floor(Math.random() * 45) + 1
        if (!winningNumbers.includes(num)) {
          winningNumbers.push(num)
        }
      }
    } else {
      // Algorithmic — based on most frequent scores
      const { data: scores } = await supabaseAdmin
        .from('scores')
        .select('score')

      if (scores && scores.length > 0) {
        // Count frequency of each score
        const freq = {}
        scores.forEach(s => {
          freq[s.score] = (freq[s.score] || 0) + 1
        })

        // Sort by frequency
        const sorted = Object.entries(freq)
          .sort((a, b) => b[1] - a[1])
          .map(([score]) => parseInt(score))

        // Take top 5 most frequent
        winningNumbers = sorted.slice(0, 5)

        // Fill remaining with random if not enough unique scores
        while (winningNumbers.length < 5) {
          const num = Math.floor(Math.random() * 45) + 1
          if (!winningNumbers.includes(num)) {
            winningNumbers.push(num)
          }
        }
      } else {
        // Fallback to random
        while (winningNumbers.length < 5) {
          const num = Math.floor(Math.random() * 45) + 1
          if (!winningNumbers.includes(num)) {
            winningNumbers.push(num)
          }
        }
      }
    }

    // Update draw with winning numbers
    const { error } = await supabaseAdmin
      .from('draws')
      .update({ winning_numbers: winningNumbers })
      .eq('id', drawId)

    if (error) throw error

    // Fetch original draw pool amounts
    const { data: drawData } = await supabaseAdmin
      .from('draws')
      .select('*')
      .eq('id', drawId)
      .single()

    // Find all scores in the system
    const { data: allScores } = await supabaseAdmin
      .from('scores')
      .select('user_id, score')

    // Group scores by user and check matches
    const userScores = {}
    allScores?.forEach(s => {
      if (!userScores[s.user_id]) userScores[s.user_id] = []
      userScores[s.user_id].push(s.score)
    })

    const initialWinners = []
    const counts = { '5-match': 0, '4-match': 0, '3-match': 0 }

    Object.entries(userScores).forEach(([userId, scores]) => {
      const matches = scores.filter(s => winningNumbers.includes(s)).length
      if (matches >= 3) {
        const type = matches === 5 ? '5-match' : matches === 4 ? '4-match' : '3-match'
        initialWinners.push({ user_id: userId, match_type: type })
        counts[type]++
      }
    })

    // Calculate prize per winner
    const prizeMap = {
      '5-match': counts['5-match'] > 0 ? (drawData.jackpot_amount / counts['5-match']) : 0,
      '4-match': counts['4-match'] > 0 ? (drawData.pool_4match / counts['4-match']) : 0,
      '3-match': counts['3-match'] > 0 ? (drawData.pool_3match / counts['3-match']) : 0,
    }

    const finalWinners = initialWinners.map(w => ({
      draw_id: drawId,
      user_id: w.user_id,
      match_type: w.match_type,
      prize_amount: prizeMap[w.match_type],
      payment_status: 'pending',
      verified: false,
    }))

    // Insert winners
    if (finalWinners.length > 0) {
      await supabaseAdmin.from('winners').insert(finalWinners)
    }

    res.status(200).json({ winningNumbers, winners })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}