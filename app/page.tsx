'use client';

import { useState, useEffect } from 'react';
import { calculateDeveloperMetrics, calculateTeamMetrics, getMetricInsight } from '@/lib/metrics';
import { MetricCard } from '@/components/MetricCard';
import { TeamTable } from '@/components/TeamTable';
import IssueManager from '@/components/IssueManager';
import { Clock, CheckCircle, Rocket, Zap, AlertCircle, TrendingUp, Users, User, ShieldCheck, Briefcase, X, Save } from 'lucide-react';
import { Issue, Developer, PullRequest, Deployment, Bug } from '@/types';

export default function DeveloperDashboard() {
  const [view, setView] = useState<'ic' | 'manager'>('ic');
  const [developers, setDevelopers] = useState<Developer[]>([]); // All developers
  const [dbIssues, setDbIssues] = useState<Issue[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editingDev, setEditingDev] = useState<Developer | null>(null);

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('/api/issues', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setDbIssues(data.map((i: any) => ({ ...i, id: i._id })));
      }

      // Fetch Developers/Users (Make sure to move components/route.ts to app/api/users/route.ts)
      const userRes = await fetch('/api/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (userRes.ok) {
        const userData = await userRes.json();
        setDevelopers(userData.map((u: any) => ({ ...u, id: u._id })));
      }
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) setCurrentUser(JSON.parse(userStr));
    fetchData();
  }, []);

  // Filter metrics based on logged-in user
  const devId = currentUser?.id || 'dev-1';

  // We keep empty arrays for PRs/Deployments for now, or you can add CRUD for them later
  const icMetrics = calculateDeveloperMetrics(devId, dbIssues, [], [], []);

  // Create a map of developer IDs to their full objects for easy lookup
  const developerMap = new Map<string, Developer>(developers.map(dev => [dev.id, dev]));

  // Problem 3 Fix: Dynamically populate the team breakdown based on all assignees in the issues list
  const teamBreakdown = (view === 'manager' && (currentUser?.role === 'Manager' || currentUser?.role === 'Admin'))
    ? developers.map(dev => {
        // Prioritize manually set metrics if available, otherwise calculate
        const devId = dev.id || (dev as any)._id;
        const calculatedMetrics = calculateDeveloperMetrics(devId, dbIssues, [], [], []);
        
        return {
          developer: dev,
          metrics: {
            ...calculatedMetrics,
            prThroughput: dev.throughput !== undefined && dev.throughput >= 0 ? dev.throughput : calculatedMetrics.prThroughput,
            cycleTime: dev.cycleTime !== undefined && dev.cycleTime >= 0 ? dev.cycleTime : calculatedMetrics.cycleTime,
            leadTimeForChanges: dev.leadTime !== undefined && dev.leadTime >= 0 ? dev.leadTime : calculatedMetrics.leadTimeForChanges,
            bugRate: calculatedMetrics.bugRate // Ensure real bug rate is shown in table
          }
        };
      })
    : [];

  const teamMetrics = calculateTeamMetrics(developers, dbIssues, [], [], []); // Still needs all developers for overall team average

  const metrics = view === 'ic' ? icMetrics : teamMetrics; // Use icMetrics for IC view, teamMetrics for overall team average
  const insight = getMetricInsight(metrics);

  const handleUpdateDev = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDev) return;
    
    const token = localStorage.getItem('token');
    const res = await fetch(`/api/manager/developers/${editingDev.id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify(editingDev),
    });

    if (res.ok) {
      const updatedDev = await res.json();
      console.log("CLIENT_RECEIVED_UPDATED_DEV:", updatedDev);

      // Update the developers state directly with the new data
      setDevelopers(prevDevs => prevDevs.map(dev => 
        (dev.id === updatedDev.id || (dev as any)._id === updatedDev.id) ? { ...dev, ...updatedDev } : dev
      ));
      
      setEditingDev(null); // Close the modal
      fetchData(); // Trigger re-fetch as a safety net
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium font-inter">Analyzing Productivity...</p>
      </div>
    </div>
  );

  const insightStyles = {
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    critical: 'bg-rose-50 border-rose-200 text-rose-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  };

  return (
    <main className="min-h-screen bg-slate-50 p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Engineering Intelligence</h1>
            <p className="text-slate-600">
              {view === 'ic' ? `Personal Insights for ${currentUser?.name || 'Developer'}` : `Team Overview`}
            </p>
          </div>

          <div className="flex bg-slate-200 p-1 rounded-lg space-x-1">
            <button 
              onClick={() => setView('ic')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${view === 'ic' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}
            >
              <User className="w-4 h-4" /> My View
            </button>
            {(currentUser?.role === 'Manager' || currentUser?.role === 'Admin') && (
              <button 
                onClick={() => setView('manager')}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${view === 'manager' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                <ShieldCheck className="w-4 h-4" /> Manager Portal
              </button>
            )}
          </div>
        </header>

        {/* Key Metrics Grid (Adjusted to 6 columns for Active Work) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-5 mb-10">
          <MetricCard label="Active Work" value={metrics.activeWork} icon={Zap} description="Current Backlog" />
          <MetricCard label="Lead Time" value={`${metrics.leadTimeForChanges}d`} icon={Clock} description="Avg PR to Deploy" trend={metrics.trend?.leadTimeForChanges} inverseTrend />
          <MetricCard label="Cycle Time" value={`${metrics.cycleTime}d`} icon={Zap} description="Avg Start to Done" trend={metrics.trend?.cycleTime} inverseTrend />
          <MetricCard label="Bug Rate" value={`${(metrics.bugRate * 100).toFixed(1)}%`} icon={AlertCircle} description="Escaped Bugs" trend={metrics.trend?.bugRate} inverseTrend />
          <MetricCard label="Deployments" value={metrics.deploymentFrequency} icon={Rocket} description="Total Production" trend={metrics.trend?.deploymentFrequency} />
          <MetricCard label="Throughput" value={metrics.prThroughput} icon={CheckCircle} description="Merged PRs" trend={metrics.trend?.prThroughput} />
        </div>

        {/* The "Likely Story" Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mb-10">
          <div className={`lg:col-span-2 p-10 rounded-3xl border-2 ${insightStyles[insight.type]} shadow-lg bg-white/50 backdrop-blur-sm`}>
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-6 h-6" />
              <h2 className="text-2xl font-black">The Story Behind the Data</h2>
            </div>
            <p className="text-lg leading-relaxed mb-6">{insight.story}</p>
            
            <div className="space-y-4">
              <h3 className="font-bold uppercase text-xs tracking-widest opacity-70">Recommended Next Steps</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {insight.actions.map((action, i) => (
                  <div key={i} className="flex items-start gap-3 bg-white/60 p-4 rounded-xl border border-black/5 shadow-sm">
                    <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-xs font-bold shrink-0 shadow-sm border border-black/5">
                      {i + 1}
                    </div>
                    <span className="text-sm font-medium">{action}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Context Sidebar */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
            <h3 className="font-semibold text-slate-900 mb-4">Metric Guide</h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs font-black text-slate-600 uppercase tracking-widest">Lead Time for Changes</p>
                <p className="text-sm text-slate-600">Measures the speed of your review and deploy pipeline. Lower is generally better.</p>
              </div>
              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-500 uppercase">Escaped Bug Rate</p>
                <p className="text-sm text-slate-600">The ratio of bugs found in production compared to features completed. Target is &lt; 5%.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Visual Distribution Graph */}
        <div className="bg-white p-10 rounded-3xl border border-slate-200 shadow-sm mb-10">
          <h3 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
            <Briefcase className="w-6 h-6 text-indigo-600" />
            Operation Distribution by Priority
          </h3>
          <div className="flex items-end gap-8 h-56 px-4 border-b border-slate-100">
            {['High', 'Medium', 'Low'].map((p) => {
              const count = dbIssues.filter(i => i.priority === p).length;
              const max = Math.max(...['High', 'Medium', 'Low'].map(pr => dbIssues.filter(i => i.priority === pr).length), 1);
              const height = (count / max) * 100;
              return (
                <div key={p} className="flex-1 flex flex-col items-center gap-2 group">
                  <div 
                    className="w-full bg-indigo-500 rounded-t-lg transition-all duration-500 shadow-sm group-hover:bg-indigo-600 relative" 
                    style={{ height: `${height}%` }}
                  >
                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 text-sm font-black text-slate-900">{count}</span>
                  </div>
                  <span className="text-[11px] font-black text-slate-400 uppercase py-3 tracking-widest">{p}</span>
                </div>
              );
            })}
          </div>
        </div>

      <div className="mb-10">
        <IssueManager
          issues={view === 'manager' && (currentUser?.role === 'Manager' || currentUser?.role === 'Admin')
            ? dbIssues.filter(issue => developers.some(dev => dev.id === issue.assigneeId && dev.team === currentUser?.team))
            : dbIssues.filter(i => i.assigneeId === currentUser?.id)
          }
          developerMap={developerMap}
          isManagerView={view === 'manager' && (currentUser?.role === 'Manager' || currentUser?.role === 'Admin')}
          loading={loading}
          onUpdate={fetchData} 
        />
      </div>

      {/* Team Breakdown Section - Only visible to Manager */}
      {view === 'manager' && (
        <div className="max-w-6xl mx-auto mt-8">
          <TeamTable data={teamBreakdown} onEditDev={(dev) => setEditingDev(dev)} />
        </div>
      )}

      {/* Edit Developer Modal */}
      {editingDev && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-900">Edit Team Member</h2>
              <button onClick={() => setEditingDev(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleUpdateDev} className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Full Name</label>
                <input 
                  className="w-full p-3 rounded-xl border border-slate-200 mt-1 outline-none focus:border-indigo-500 text-slate-900 font-medium"
                  value={editingDev.name}
                  onChange={(e) => setEditingDev({...editingDev, name: e.target.value})}
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Job Title</label>
                <input 
                  className="w-full p-3 rounded-xl border border-slate-200 mt-1 outline-none focus:border-indigo-500 text-slate-900 font-medium"
                  value={editingDev.title || ''}
                  onChange={(e) => setEditingDev({...editingDev, title: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Throughput</label>
                  <input 
                    type="number"
                    className="w-full p-3 rounded-xl border border-slate-200 mt-1 outline-none focus:border-indigo-500 text-slate-900"
                    value={editingDev.throughput || 0}
                    onChange={(e) => setEditingDev({...editingDev, throughput: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Cycle Time</label>
                  <input 
                    type="number"
                    className="w-full p-3 rounded-xl border border-slate-200 mt-1 outline-none focus:border-indigo-500 text-slate-900"
                    value={editingDev.cycleTime || 0}
                    onChange={(e) => setEditingDev({...editingDev, cycleTime: parseFloat(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Lead Time</label>
                  <input 
                    type="number"
                    className="w-full p-3 rounded-xl border border-slate-200 mt-1 outline-none focus:border-indigo-500 text-slate-900"
                    value={editingDev.leadTime || 0}
                    onChange={(e) => setEditingDev({...editingDev, leadTime: parseFloat(e.target.value)})}
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Role</label>
                <select 
                  className="w-full p-3 rounded-xl border border-slate-200 mt-1 outline-none bg-white text-slate-900"
                  value={editingDev.role}
                  onChange={(e) => setEditingDev({...editingDev, role: e.target.value as any})}
                >
                  <option value="IC">Individual Contributor</option>
                  <option value="Manager">Manager</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Team</label>
                <input 
                  className="w-full p-3 rounded-xl border border-slate-200 mt-1 outline-none focus:border-indigo-500 text-slate-900"
                  value={editingDev.team}
                  onChange={(e) => setEditingDev({...editingDev, team: e.target.value})}
                />
              </div>
              <button type="submit" className="w-full flex items-center justify-center gap-2 p-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">
                <Save className="w-4 h-4" /> Update Developer
              </button>
            </form>
          </div>
        </div>
      )}
      </div>
    </main>
  );
}