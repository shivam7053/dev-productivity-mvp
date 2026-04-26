'use client';

import React, { useState } from 'react';
import { Trash2, Plus, RotateCw, CheckCircle2 } from 'lucide-react';
import { Issue, Developer } from '@/types';

interface IssueManagerProps {
  issues: Issue[];
  developerMap: Map<string, Developer>;
  loading?: boolean;
  isManagerView?: boolean;
  onUpdate?: () => void;
}

export default function IssueManager({ issues, developerMap, loading, isManagerView, onUpdate }: IssueManagerProps) {
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState('Feature');
  const [newPriority, setNewPriority] = useState('Medium');

  const handleAddIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token || !newTitle) return;

    const res = await fetch('/api/issues', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ title: newTitle, type: newType, priority: newPriority })
    });

    if (res.ok) {
      setNewTitle('');
      if (onUpdate) onUpdate();
    }
  };

  const handleStatusCycle = async (id: string, currentStatus: string) => {
    const statuses = ['Backlog', 'In Progress', 'Done'];
    const nextStatus = statuses[(statuses.indexOf(currentStatus) + 1) % statuses.length];
    const token = localStorage.getItem('token');
    if (!token) return;

    const res = await fetch(`/api/issues/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status: nextStatus })
    });

    if (res.ok) {
      if (onUpdate) onUpdate();
    }
  };

  const handleMarkComplete = async (id: string) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const res = await fetch(`/api/issues/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status: 'Done' })
    });

    if (res.ok && onUpdate) onUpdate();
  };

  const handleDelete = async (id: string) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const res = await fetch(`/api/issues/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (res.ok) {
      if (onUpdate) onUpdate();
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading operations...</div>;

  return (
    <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm mt-8">
      <h2 className="text-xl font-bold text-slate-900 mb-6">
        {isManagerView ? 'Manage Team Operations' : 'Manage My Operations'}
      </h2>

      <form onSubmit={handleAddIssue} className="flex flex-col md:flex-row gap-3 mb-8">
        <input
          type="text"
          placeholder="Add new operation title..."
          className="flex-1 rounded-lg border border-slate-300 p-3 focus:border-indigo-500 outline-none transition-all text-slate-900 placeholder:text-slate-400 bg-white"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <select 
          className="rounded-lg border border-slate-300 p-3 outline-none bg-white text-sm text-slate-900 font-medium"
          value={newType}
          onChange={(e) => setNewType(e.target.value)}
        >
          <option value="Feature">Feature</option>
          <option value="Bug">Bug</option>
          <option value="Task">Task</option>
        </select>
        <select 
          className="rounded-lg border border-slate-300 p-3 outline-none bg-white text-sm text-slate-900 font-medium"
          value={newPriority}
          onChange={(e) => setNewPriority(e.target.value)}
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
        <button type="submit" className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 hover:bg-indigo-700 transition-colors">
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      <div className="space-y-3">
        {issues.length === 0 ? (
          <p className="text-slate-500 text-center py-4 italic">No operations found.</p>
        ) : (
          issues.map((issue) => (
            <div key={issue.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-slate-200 transition-all">
              <div>
                <h4 className="font-semibold text-slate-900">{issue.title}</h4>
                <div className="flex gap-2 mt-1">
                  {isManagerView && (
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-600">
                      {developerMap.get(issue.assigneeId)?.name || `Unknown (${issue.assigneeId.slice(-4)})`}
                    </span>
                  )}
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-slate-200 text-slate-600">{issue.type}</span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-600">{issue.status}</span>
                  {issue.status === 'Done' && (
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-600">
                      Completed
                    </span>
                  )}
                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                    issue.priority === 'High' ? 'bg-rose-100 text-rose-600' : 
                    issue.priority === 'Medium' ? 'bg-amber-100 text-amber-600' : 
                    'bg-emerald-100 text-emerald-600'
                  }`}>
                    {issue.priority} Priority
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => handleStatusCycle(issue.id, issue.status)} 
                  title="Move to next stage" 
                  className={`p-2 rounded-lg transition-all ${issue.status === 'Done' ? 'text-emerald-500 bg-emerald-50' : 'text-slate-400 hover:text-indigo-600 hover:bg-white'}`}>
                  <RotateCw className="w-4 h-4" />
                </button>
                {isManagerView && issue.status !== 'Done' && (
                  <button 
                    onClick={() => handleMarkComplete(issue.id)} 
                    title="Mark as Complete" 
                    className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all">
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                )}
                <button onClick={() => handleDelete(issue.id)} title="Delete" className="p-2 text-slate-400 hover:text-rose-600 hover:bg-white rounded-lg transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}