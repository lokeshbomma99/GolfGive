import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaHeart, FaGolfBall, FaTrophy, FaChevronRight, FaCheck } from 'react-icons/fa'

const steps = [
    {
        title: "Welcome to GolfGive! ⛳",
        description: "You're now part of a community that turns every swing into a positive impact. Let's show you how it works.",
        icon: <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 text-4xl mb-6">⛳</div>,
        color: "emerald"
    },
    {
        title: "Choose Your Charity ❤️",
        description: "Pick a cause you care about. A portion of your monthly subscription goes directly to them, and they'll benefit from every score you enter.",
        icon: <div className="w-20 h-20 bg-pink-500/20 rounded-full flex items-center justify-center text-pink-400 text-4xl mb-6"><FaHeart /></div>,
        color: "pink"
    },
    {
        title: "Enter Your Scores 🏌️‍♂️",
        description: "Played a round? Enter your Stableford points (up to 5 per month). Your best scores increase your chances in the monthly prize draws!",
        icon: <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-400 text-4xl mb-6"><FaGolfBall /></div>,
        color: "blue"
    },
    {
        title: "Win Big Prizes 🏆",
        description: "Match your score numbers with the randomly drawn numbers to win a share of the monthly prize pool. Good luck!",
        icon: <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center text-yellow-400 text-4xl mb-6"><FaTrophy /></div>,
        color: "yellow"
    }
]

export default function TutorialModal({ onComplete }) {
    const [currentStep, setCurrentStep] = useState(0)

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1)
        } else {
            onComplete()
        }
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="w-full max-w-lg bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden shadow-2xl"
            >
                {/* Progress Bar */}
                <div className="h-1.5 w-full bg-gray-800 flex">
                    {steps.map((_, i) => (
                        <div
                            key={i}
                            className={`h-full transition-all duration-500 ${i <= currentStep ? 'bg-emerald-500' : 'bg-transparent'}`}
                            style={{ width: `${100 / steps.length}%` }}
                        />
                    ))}
                </div>

                <div className="p-8 md:p-12 text-center relative overflow-hidden">
                    {/* Decorative background glow */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-emerald-500/5 blur-[80px] rounded-full -z-10" />

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                            className="flex flex-col items-center"
                        >
                            {steps[currentStep].icon}
                            <h2 className="text-2xl font-black mb-4">{steps[currentStep].title}</h2>
                            <p className="text-gray-400 leading-relaxed mb-10 max-w-sm">
                                {steps[currentStep].description}
                            </p>
                        </motion.div>
                    </AnimatePresence>

                    <div className="flex flex-col gap-3">
                        <button
                            onClick={handleNext}
                            className="w-full bg-emerald-500 hover:bg-emerald-400 text-black py-4 rounded-xl font-black text-lg shadow-[0_10px_30px_rgba(16,185,129,0.3)] transition-all flex items-center justify-center gap-2 group"
                        >
                            {currentStep === steps.length - 1 ? (
                                <>Get Started <FaCheck /></>
                            ) : (
                                <>Continue <FaChevronRight className="group-hover:translate-x-1 transition-transform" /></>
                            )}
                        </button>

                        {currentStep < steps.length - 1 && (
                            <button
                                onClick={onComplete}
                                className="text-gray-500 hover:text-white text-sm font-bold transition"
                            >
                                Skip Tutorial
                            </button>
                        )}
                    </div>

                    <div className="mt-8 flex justify-center gap-2">
                        {steps.map((_, i) => (
                            <div
                                key={i}
                                className={`w-2 h-2 rounded-full transition-all duration-300 ${i === currentStep ? 'w-6 bg-emerald-500' : 'bg-gray-700'}`}
                            />
                        ))}
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
