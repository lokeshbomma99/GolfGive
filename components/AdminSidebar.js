import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../lib/supabase'
import { FaUsers, FaTrophy, FaHeart, FaChartBar, FaCrown, FaTimes, FaSignOutAlt } from 'react-icons/fa'
import { motion } from 'framer-motion'

export default function AdminSidebar({ open, onClose }) {
    const router = useRouter()

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push('/')
    }

    const menuItems = [
        { href: '/admin', icon: <FaChartBar />, label: 'Dashboard' },
        { href: '/admin/users', icon: <FaUsers />, label: 'Users' },
        { href: '/admin/draws', icon: <FaTrophy />, label: 'Draws' },
        { href: '/admin/charities', icon: <FaHeart />, label: 'Charities' },
        { href: '/admin/winners', icon: <FaCrown />, label: 'Winners' },
    ]

    return (
        <>
            {open && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/60 z-40 md:hidden"
                    onClick={onClose}
                />
            )}
            <aside className={`
        fixed top-0 left-0 h-full w-72 bg-gray-950 border-r border-gray-800 p-8 z-50
        flex flex-col
        transform transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full'}
        md:static md:translate-x-0 md:h-screen md:sticky md:top-0
      `}>
                {/* Top */}
                <div className="flex-1">
                    <div className="flex justify-between items-center mb-10">
                        <Link href="/" className="text-2xl font-black text-emerald-400">⛳ GolfGive</Link>
                        <button onClick={onClose} className="md:hidden text-gray-400 hover:text-white p-2">
                            <FaTimes />
                        </button>
                    </div>

                    <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-6">Admin Console</div>

                    <nav className="space-y-1.5">
                        {menuItems.map((item) => {
                            const isActive = router.pathname === item.href
                            return (
                                <Link key={item.href} href={item.href} onClick={onClose}>
                                    <motion.div
                                        whileHover={{ x: 5 }}
                                        whileTap={{ scale: 0.98 }}
                                        className={`
                      flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-200
                      ${isActive
                                                ? 'bg-emerald-500 text-black font-bold shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                                                : 'text-gray-400 hover:bg-gray-900 hover:text-white'}
                    `}
                                    >
                                        <span className={isActive ? 'text-black' : 'text-emerald-400/70'}>{item.icon}</span>
                                        {item.label}
                                    </motion.div>
                                </Link>
                            )
                        })}
                    </nav>
                </div>

                {/* Bottom — Logout */}
                <div className="pt-6 border-t border-gray-800">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-all font-bold text-sm"
                    >
                        <FaSignOutAlt className="text-red-400/70" /> Logout
                    </button>
                </div>
            </aside>
        </>
    )
}
