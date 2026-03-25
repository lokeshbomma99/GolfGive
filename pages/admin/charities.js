import Head from 'next/head'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import { FaUsers, FaTrophy, FaHeart, FaChartBar, FaCrown, FaBars, FaTrash, FaEdit } from 'react-icons/fa'
import AdminSidebar from '../../components/AdminSidebar'
import LoadingSpinner from '../../components/LoadingSpinner'
export default function AdminCharities() {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [charities, setCharities] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingCharity, setEditingCharity] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', image_url: '', website: '', is_featured: false })

  useEffect(() => { checkAdmin() }, [])

  const checkAdmin = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth/login'); return }
    const { data: profile } = await supabase
      .from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') { router.push('/dashboard'); return }
    await fetchCharities()
    setLoading(false)
  }

  const fetchCharities = async () => {
    const { data } = await supabase.from('charities').select('*').order('created_at', { ascending: false })
    setCharities(data || [])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    if (editingCharity) {
      await supabase.from('charities').update(form).eq('id', editingCharity.id)
    } else {
      await supabase.from('charities').insert({ ...form, is_active: true })
    }
    setForm({ name: '', description: '', image_url: '', website: '', is_featured: false })
    setEditingCharity(null)
    await fetchCharities()
    setSaving(false)
  }

  const deleteCharity = async (id) => {
    if (confirm('Are you sure?')) {
      await supabase.from('charities').delete().eq('id', id)
      await fetchCharities()
    }
  }

  const startEdit = (charity) => {
    setEditingCharity(charity)
    setForm({ name: charity.name, description: charity.description, image_url: charity.image_url || '', website: charity.website || '', is_featured: charity.is_featured })
  }

  if (loading) return <LoadingSpinner />

  return (
    <>
      <Head><title>Charities — Admin GolfGive</title></Head>
      <main className="min-h-screen bg-gray-950 text-white flex">
        <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex-1 min-w-0">
          <div className="md:hidden flex items-center justify-between px-4 py-4 border-b border-gray-800 bg-gray-900">
            <button onClick={() => setSidebarOpen(true)} className="text-gray-300 hover:text-white p-2">
              <FaBars className="text-xl" />
            </button>
            <div className="text-lg font-bold text-emerald-400">⛳ Charities</div>
            <div className="w-10" />
          </div>

          <div className="p-4 md:p-8">
            <div className="mb-6 md:mb-8">
              <h1 className="text-2xl md:text-3xl font-black">Charity Management</h1>
              <p className="text-gray-400 mt-1">{charities.length} charities listed</p>
            </div>

            {/* Form */}
            <div className="bg-gray-900 rounded-2xl p-5 md:p-8 border border-gray-800 mb-8">
              <h2 className="text-xl font-bold mb-6">{editingCharity ? 'Edit Charity' : 'Add New Charity'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Charity Name</label>
                    <input type="text" value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required placeholder="Charity name"
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Website URL</label>
                    <input type="text" value={form.website}
                      onChange={(e) => setForm({ ...form, website: e.target.value })}
                      placeholder="https://..."
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Description</label>
                  <textarea value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    required rows={3} placeholder="Charity description..."
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Image URL</label>
                  <input type="text" value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="featured" checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                    className="w-4 h-4 accent-emerald-500"
                  />
                  <label htmlFor="featured" className="text-gray-300 text-sm">Featured charity</label>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button type="submit" disabled={saving}
                    className="bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-800 text-white px-8 py-3 rounded-lg font-bold transition">
                    {saving ? 'Saving...' : editingCharity ? 'Update Charity' : '+ Add Charity'}
                  </button>
                  {editingCharity && (
                    <button type="button"
                      onClick={() => { setEditingCharity(null); setForm({ name: '', description: '', image_url: '', website: '', is_featured: false }) }}
                      className="bg-gray-800 hover:bg-gray-700 text-white px-8 py-3 rounded-lg font-bold transition">
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Charities Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {charities.map((charity) => (
                <div key={charity.id} className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-800">
                  {charity.image_url && (
                    <img src={charity.image_url} alt={charity.name} className="w-full h-40 object-cover" />
                  )}
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold">{charity.name}</h3>
                      {charity.is_featured && (
                        <span className="bg-yellow-500/20 text-yellow-400 text-xs px-2 py-1 rounded-full shrink-0 ml-2">Featured</span>
                      )}
                    </div>
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">{charity.description}</p>
                    <div className="flex gap-2">
                      <button onClick={() => startEdit(charity)}
                        className="flex items-center gap-2 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 px-3 py-2 rounded-lg text-sm font-semibold transition">
                        <FaEdit /> Edit
                      </button>
                      <button onClick={() => deleteCharity(charity.id)}
                        className="flex items-center gap-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 px-3 py-2 rounded-lg text-sm font-semibold transition">
                        <FaTrash /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  )
}