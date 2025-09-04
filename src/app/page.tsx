'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';

export default function Home() {
  const [stage, setStage] = useState<'splash' | 'white' | 'main'>('splash');
  const { data: session } = useSession();

  useEffect(() => {
    const timer1 = setTimeout(() => setStage('white'), 2500);
    const timer2 = setTimeout(() => setStage('main'), 2800);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-white flex flex-col relative">
      <AnimatePresence mode="wait">
        {stage === 'splash' && (
          <motion.div
            key="splash"
            initial={{ opacity: 1, scale: 1 }}
            animate={{ scale: 1.5 }}
            exit={{ opacity: 0, scale: 3, transition: { duration: 0.8 } }}
            transition={{ duration: 1.2, ease: 'easeInOut' }}
            className="flex flex-col items-center justify-center h-screen bg-gradient-to-br from-blue-100 to-purple-100"
          >
            <Image
              src="https://globaltechsoftwaresolutions.com/wp-content/uploads/2025/05/cropped-GLOBAL-TECH.png"
              alt="School Logo"
              width={100}
              height={100}
              className="animate-bounce rounded-full"
            />
            <motion.p
              className="mt-4 text-lg text-gray-600 animate-pulse"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              Loading School Portal...
            </motion.p>
          </motion.div>
        )}

        {stage === 'white' && (
          <motion.div
            key="white"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 bg-white z-50"
          />
        )}

        {stage === 'main' && (
          <motion.main
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col min-h-screen"
          >
            {/* Navbar */}
            <header className="flex items-center justify-between px-6 py-5 bg-white shadow-md sticky top-0 z-50">
              <div className="flex items-center gap-3">
                <Image
                  src="https://globaltechsoftwaresolutions.com/wp-content/uploads/2025/05/cropped-GLOBAL-TECH.png"
                  alt="Logo"
                  width={42}
                  height={42}
                />
                <h1 className="text-2xl font-extrabold text-blue-700 tracking-wide">School Portal</h1>
              </div>

              <nav className="hidden md:flex items-center gap-8 text-lg font-medium text-gray-700">
                <Link href="/about" className="hover:text-blue-600 transition duration-200">About</Link>
                <Link href="/features" className="hover:text-blue-600 transition duration-200">Features</Link>
                <Link href="/contact" className="hover:text-blue-600 transition duration-200">Contact</Link>

                {/* Auth */}
                {session?.user ? (
                  <div className="flex items-center gap-3">
                    <div className="bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-semibold shadow-sm">
                      👋 {session.user.name?.split(' ')[0] || 'User'} ({session.user.role || 'User'})                   
                       </div>
                    <button
                      onClick={() => signOut({ callbackUrl: '/login' })}
                      className="bg-red-500 text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-red-600 transition"
                    >
                      🔓 Sign Out
                    </button>
                  </div>
                ) : (
                  <Link href="/login">
                    <button className="ml-4 bg-blue-600 text-white px-5 py-2.5 rounded-full shadow-md hover:bg-blue-700 transition duration-200 text-sm font-semibold">
                      🔐 Login
                    </button>
                  </Link>
                )}
              </nav>
            </header>

            {/* Hero */}
            <section className="text-center px-6 py-20 bg-gradient-to-br from-blue-100 via-white to-purple-100">
              <motion.h2
                className="text-4xl md:text-5xl font-bold text-blue-800 mb-4"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                Welcome to Our School Management System
              </motion.h2>
              <motion.p
                className="text-gray-600 text-lg mb-10 max-w-2xl mx-auto"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                Your all-in-one solution for managing students, teachers, classes, fees, announcements, and more — seamlessly and smartly.
              </motion.p>

              <motion.div
                className="flex flex-col md:flex-row justify-center gap-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
              >
                <Link
                  href="/admin"
                  className="bg-blue-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-blue-700 transition"
                >
                  👨‍💼 Admin Portal
                </Link>
                <Link
                  href="/teachers"
                  className="bg-green-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-green-700 transition"
                >
                  👩‍🏫 Teacher Portal
                </Link>
                <Link
                  href="/students"
                  className="bg-purple-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-purple-700 transition"
                >
                  👨‍🎓 Student Portal
                </Link>
              </motion.div>
            </section>

            {/* Features */}
            <section className="px-6 py-20 bg-white grid gap-10 md:grid-cols-3 text-center text-black">
              <div className="p-6 bg-blue-50 rounded-xl shadow-md hover:shadow-xl transition duration-300">
                <h3 className="text-2xl font-semibold mb-2">📊 Admin Dashboard</h3>
                <p className="text-gray-600">Get real-time stats, control roles, manage finances, and stay on top of your school operations with analytics and control panels.</p>
              </div>
              <div className="p-6 bg-green-50 rounded-xl shadow-md hover:shadow-xl transition duration-300">
                <h3 className="text-2xl font-semibold mb-2">📚 Teacher Panel</h3>
                <p className="text-gray-600">Mark attendance, upload results, manage homework, and communicate directly with students and parents.</p>
              </div>
              <div className="p-6 bg-purple-50 rounded-xl shadow-md hover:shadow-xl transition duration-300">
                <h3 className="text-2xl font-semibold mb-2">🎓 Student Area</h3>
                <p className="text-gray-600">Track your schedule, monitor grades, check fee dues, and never miss an important update again.</p>
              </div>
            </section>

            {/* CTA */}
            <section className="bg-gradient-to-r from-indigo-100 to-purple-100 py-20 px-6 text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                Ready to Transform Your School Experience?
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto mb-6">
                Join hundreds of schools already using our portal to streamline operations, enhance communication, and empower learning.
              </p>
              <Link href="/signup">
                <button className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition font-semibold">
                  🚀 Get Started Now
                </button>
              </Link>
            </section>

            {/* Footer */}
            <footer className="bg-gray-100 text-center py-6 text-gray-500 text-sm">
              © {new Date().getFullYear()} School Portal. All rights reserved.
            </footer>
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}