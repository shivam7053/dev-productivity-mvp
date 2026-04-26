'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SignupPage() {
  const [form, setForm] = useState({ email: '', password: '', name: '', team: '', role: 'IC', title: 'Software Engineer' });
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(form),
    });
    if (res.ok) {
      router.push('/login');
    } else {
      alert('Signup failed');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4 rounded-xl bg-white p-8 shadow-lg">
        <h2 className="text-2xl font-bold text-slate-900">Create Account</h2>
        <input
          placeholder="Full Name"
          className="w-full rounded-lg border border-slate-300 p-3 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-900 placeholder:text-slate-400 bg-white"
          onChange={(e) => setForm({...form, name: e.target.value})}
          required
        />
        <input
          placeholder="Job Title (e.g., Software Engineer)"
          className="w-full rounded-lg border border-slate-300 p-3 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-900 placeholder:text-slate-400 bg-white"
          value={form.title}
          onChange={(e) => setForm({...form, title: e.target.value})}
          required
        />
        <input
          type="email"
          placeholder="Email"
          className="w-full rounded-lg border border-slate-300 p-3 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-900 placeholder:text-slate-400 bg-white"
          onChange={(e) => setForm({...form, email: e.target.value})}
          required
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full rounded-lg border border-slate-300 p-3 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-900 placeholder:text-slate-400 bg-white"
          onChange={(e) => setForm({...form, password: e.target.value})}
          required
        />
        <input
          placeholder="Team (e.g., Growth)"
          className="w-full rounded-lg border border-slate-300 p-3 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-900 placeholder:text-slate-400 bg-white"
          onChange={(e) => setForm({...form, team: e.target.value})}
          required
        />
        <select 
          className="w-full rounded-lg border border-slate-300 p-3 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none bg-white text-slate-900"
          onChange={(e) => setForm({...form, role: e.target.value as any})}
        >
          <option value="IC">Individual Contributor</option>
          <option value="Manager">Manager</option>
        </select>
        <button type="submit" className="w-full rounded-lg bg-indigo-600 p-3 font-bold text-white hover:bg-indigo-700">
          Register
        </button>
        <p className="text-center text-sm text-slate-500">
          Already have an account? <Link href="/login" className="text-indigo-600 hover:underline">Login</Link>
        </p>
      </form>
    </div>
  );
}