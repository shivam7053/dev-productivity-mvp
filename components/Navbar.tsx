'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const [user, setUser] = useState<{ name: string } | null>(null);

  useEffect(() => {
    // Read user info from localStorage on mount
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse user data", e);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <nav className="flex items-center justify-between border-b bg-white px-8 py-4">
      <Link href="/" className="text-xl font-bold text-indigo-600">
        DevPulse
      </Link>
      <div className="flex items-center space-x-4">
        {user ? (
          <>
            <span className="text-sm font-medium text-slate-700">
              Hi, {user.name}
            </span>
            <Link href="/profile" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">
              Profile
            </Link>
            <button
              onClick={handleLogout}
              className="text-sm font-medium text-slate-600 hover:text-rose-600 transition-colors"
            >
              Logout
            </button>
          </>
        ) : (
          <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-indigo-600">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}