'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Save, User, ArrowLeft, Mail, Briefcase, Users, Shield, Lock } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [form, setForm] = useState({
    name: '',
    title: '',
    bio: '',
    email: '',
    team: '',
    role: 'IC',
    password: ''
  });

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      setCurrentUser(user);
      setForm({
        name: user.name || '',
        title: user.title || '',
        bio: user.bio || '',
        email: user.email || '',
        team: user.team || '',
        role: user.role || 'IC',
        password: ''
      });
    } else {
      router.push('/login');
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem('token');
    
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        const updatedUser = await res.json();
        localStorage.setItem('user', JSON.stringify({ ...currentUser, ...updatedUser }));
        alert('Profile updated successfully!');
        router.push('/');
      } else {
        alert('Failed to update profile');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-3xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-600 mb-8 transition-colors font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>

        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl">
          <div className="flex items-center gap-6 mb-10">
            <div className="w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
              {currentUser?.name?.charAt(0)}
            </div>
            <div>
              <h2 className="text-3xl font-bold text-slate-900">Account Settings</h2>
              <p className="text-slate-500">Manage your profile information and preferences</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2"><User className="w-3 h-3" /> Full Name</label>
                <input 
                  className="w-full p-3 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-slate-900 bg-white"
                  value={form.name}
                  onChange={(e) => setForm({...form, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2"><Briefcase className="w-3 h-3" /> Job Title</label>
                <input 
                  className="w-full p-3 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-slate-900 bg-white"
                  value={form.title}
                  onChange={(e) => setForm({...form, title: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2"><Mail className="w-3 h-3" /> Email Address</label>
                <input 
                  type="email"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-slate-900 bg-white"
                  value={form.email}
                  onChange={(e) => setForm({...form, email: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2"><Users className="w-3 h-3" /> Team</label>
                <input 
                  className="w-full p-3 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-slate-900 bg-white"
                  value={form.team}
                  onChange={(e) => setForm({...form, team: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2"><Shield className="w-3 h-3" /> Role</label>
                <select 
                  className="w-full p-3 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-slate-900 bg-white"
                  value={form.role}
                  onChange={(e) => setForm({...form, role: e.target.value})}
                >
                  <option value="IC">Individual Contributor</option>
                  <option value="Manager">Manager</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2"><Lock className="w-3 h-3" /> New Password (leave blank to keep current)</label>
                <input 
                  type="password"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-slate-900 bg-white"
                  value={form.password}
                  onChange={(e) => setForm({...form, password: e.target.value})}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase">Bio</label>
              <textarea 
                className="w-full p-3 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-slate-900 bg-white min-h-[100px]"
                value={form.bio}
                onChange={(e) => setForm({...form, bio: e.target.value})}
              />
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 p-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50"
            >
              <Save className="w-4 h-4" /> {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
