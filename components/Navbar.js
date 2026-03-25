import Link from 'next/link'
import { useRouter } from 'next/router'
import { supabase } from '../lib/supabase'

export default function Navbar({ user, onShowTutorial }) {
  const router = useRouter()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <nav className="flex justify-between items-center px-8 py-5 border-b border-gray-800 bg-gray-950">
      <Link href="/" className="text-2xl font-bold text-emerald-400">
        ⛳ GolfGive
      </Link>
      <div className="flex gap-6 items-center">
        <Link href="/charities" className="text-gray-300 hover:text-white transition">
          Charities
        </Link>
        <Link href="/draws" className="text-gray-300 hover:text-white transition">
          Draws
        </Link>
        {user ? (
          <>
            <Link href="/dashboard" className="text-gray-300 hover:text-white transition">
              Dashboard
            </Link>
            {onShowTutorial && (
              <button
                onClick={onShowTutorial}
                className="text-gray-300 hover:text-emerald-400 transition"
              >
                Tutorials
              </button>
            )}
            <button
              onClick={handleLogout}
              className="border border-gray-600 hover:border-red-400 text-gray-300 hover:text-red-400 px-5 py-2 rounded-full transition"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link href="/auth/login" className="text-gray-300 hover:text-white transition">
              Login
            </Link>
            <Link
              href="/auth/signup"
              className="bg-emerald-500 hover:bg-emerald-400 text-white px-5 py-2 rounded-full font-semibold transition"
            >
              Subscribe Now
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}