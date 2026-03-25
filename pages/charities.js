import Head from 'next/head'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { supabase } from '../lib/supabase'
import { FaHeart, FaSearch, FaExternalLinkAlt, FaStar } from 'react-icons/fa'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Charities() {
  const router = useRouter()
  const [charities, setCharities] = useState([])
  const [filtered, setFiltered] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [selecting, setSelecting] = useState(null)
  const [success, setSuccess] = useState('')

  useEffect(() => {
    getCharities()
    getUser()
  }, [])

  useEffect(() => {
    if (search) {
      setFiltered(charities?.filter(c =>
        c.name?.toLowerCase().includes(search.toLowerCase()) ||
        c.description?.toLowerCase().includes(search.toLowerCase())
      ))
    } else {
      setFiltered(charities)
    }
  }, [search, charities])

  const getUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
  }

  const getCharities = async () => {
    const { data } = await supabase
      .from('charities')
      .select('*')
      .order('is_featured', { ascending: false })
    setCharities(data || [])
    setFiltered(data || [])
    setLoading(false)
  }

  const handleSelect = async (charityId) => {
    if (!user) {
      router.push('/auth/login')
      return
    }
    setSelecting(charityId)
    const { error } = await supabase
      .from('profiles')
      .update({ charity_id: charityId })
      .eq('id', user.id)

    if (!error) {
      setSuccess('Charity selected successfully!')
      setTimeout(() => setSuccess(''), 3000)
    }
    setSelecting(null)
  }

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <>
      <Head>
        <title>Charities — GolfGive</title>
      </Head>
      <main className="min-h-screen bg-gray-950 text-white">

        {/* Navbar */}
        <nav className="flex justify-between items-center px-8 py-5 border-b border-gray-800">
          <Link href="/" className="text-2xl font-bold text-emerald-400">⛳ GolfGive</Link>
          <div className="flex gap-6 items-center">
            {user ? (
              <>
                <Link href="/dashboard" className="text-gray-300 hover:text-white transition">Dashboard</Link>
                <button
                  onClick={async () => { await supabase.auth.signOut(); router.push('/') }}
                  className="border border-gray-600 hover:border-red-400 text-gray-300 hover:text-red-400 px-5 py-2 rounded-full transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link href="/auth/login" className="bg-emerald-500 hover:bg-emerald-400 text-white px-5 py-2 rounded-full font-semibold transition">
                Login
              </Link>
            )}
          </div>
        </nav>

        <div className="max-w-6xl mx-auto px-8 py-10">

          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-black mb-4">
              Support a <span className="text-emerald-400">Cause</span> You Love
            </h1>
            <p className="text-gray-400 text-xl max-w-2xl mx-auto">
              A portion of every subscription goes directly to your chosen charity. Play golf, win prizes, change lives.
            </p>
          </div>

          {/* Success Message */}
          {success && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-6 py-4 rounded-xl mb-8 text-center font-semibold">
              ✅ {success}
            </div>
          )}

          {/* Search */}
          <div className="relative mb-10 max-w-xl mx-auto">
            <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder="Search charities..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-xl pl-12 pr-4 py-4 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>

          {/* Featured Section */}
          {!search && (
            <div className="mb-10">
              <div className="flex items-center gap-2 mb-6">
                <FaStar className="text-yellow-400" />
                <h2 className="text-2xl font-bold">Featured Charities</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {charities?.filter(c => c.is_featured).map(charity => (
                  <CharityCard
                    key={charity.id}
                    charity={charity}
                    onSelect={handleSelect}
                    selecting={selecting}
                    featured={true}
                  />
                ))}
              </div>
            </div>
          )}

          {/* All Charities */}
          <div>
            <h2 className="text-2xl font-bold mb-6">
              {search ? `Search Results(${filtered.length})` : 'All Charities'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filtered?.map(charity => (
                <CharityCard
                  key={charity.id}
                  charity={charity}
                  onSelect={handleSelect}
                  selecting={selecting}
                  featured={false}
                />
              ))}
            </div>
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <FaHeart className="text-4xl text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No charities found for "{search}"</p>
            </div>
          )}

        </div>
      </main>
    </>
  )
}

function CharityCard({ charity, onSelect, selecting, featured }) {
  return (
    <div className={`bg-gray-900 rounded-2xl overflow-hidden border ${featured ? 'border-emerald-500/30' : 'border-gray-800'} hover:border-emerald-500/50 transition shadow-lg`}>
      {charity.image_url && (
        <img
          src={charity.image_url}
          alt={charity.name}
          className="w-full h-48 object-cover"
        />
      )}
      <div className="p-6">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-bold">{charity.name}</h3>
          {featured && (
            <span className="bg-yellow-500/20 text-yellow-400 text-xs px-2 py-1 rounded-full">
              ⭐ Featured
            </span>
          )}
        </div>
        <p className="text-gray-400 text-sm mb-6 line-clamp-3">{charity.description}</p>
        <button
          onClick={() => onSelect(charity.id)}
          disabled={selecting === charity.id}
          className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-800 text-white py-2 rounded-lg font-semibold text-sm transition"
        >
          {selecting === charity.id ? 'Selecting...' : '❤️ Support This Charity'}
        </button>
      </div>
    </div>
  )
}