import { motion } from 'framer-motion'

export default function LoadingSpinner({ fullScreen = true }) {
    const containerClasses = fullScreen
        ? "min-h-screen bg-gray-950 flex items-center justify-center flex-col gap-4"
        : "flex items-center justify-center flex-col gap-3 p-10"

    return (
        <div className={containerClasses}>
            <div className="relative w-20 h-20">
                {/* Outer Ring */}
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full"
                />

                {/* Inner Pulsing Ball */}
                <motion.div
                    animate={{
                        scale: [0.8, 1.2, 0.8],
                        opacity: [0.5, 1, 0.5]
                    }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-4 bg-emerald-400 rounded-full blur-sm"
                />

                {/* Floating Golf Tee Shape (SVG) */}
                <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-0 flex items-center justify-center text-emerald-400 text-2xl"
                >
                    ⛳
                </motion.div>
            </div>

            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-emerald-400/80 font-bold tracking-widest text-xs uppercase"
            >
                GolfGive Loading...
            </motion.p>
        </div>
    )
}
