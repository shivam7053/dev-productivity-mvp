import React from 'react';
import { Developer, MetricSummary } from '@/types';
import { Edit2 } from 'lucide-react';

interface TeamMemberData {
  developer: Developer;
  metrics: MetricSummary;
}

interface TeamTableProps {
  data: TeamMemberData[];
  onEditDev?: (dev: Developer) => void;
}

export const TeamTable = ({ data, onEditDev }: TeamTableProps) => (
  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
    <div className="p-6 border-b border-slate-100">
      <h3 className="font-semibold text-slate-900">Team Member Breakdown</h3>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-900 uppercase text-[10px] font-black tracking-widest border-b border-slate-200">
          <tr>
            <th className="px-6 py-4">Developer</th>
            <th className="px-6 py-4">Throughput</th>
            <th className="px-6 py-4">Cycle Time</th>
            <th className="px-6 py-4">Lead Time</th>
            <th className="px-6 py-4">Bug Rate</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.map(({ developer, metrics }) => (
            <tr key={developer.id} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-4">
                <div className="font-medium text-slate-900">{developer.name}</div>
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">{developer.title}</div>
              </td>
              <td className="px-6 py-4 text-slate-700">{metrics.prThroughput} PRs</td>
              <td className="px-6 py-4 text-slate-700">{metrics.cycleTime}d</td>
              <td className="px-6 py-4 text-slate-700">{metrics.leadTimeForChanges}d</td>
              <td className="px-6 py-4">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                  metrics.bugRate > 0.15 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                }`}>
                  {(metrics.bugRate * 100).toFixed(1)}%
                </span>
              </td>
              <td className="px-6 py-4 text-right">
                <button 
                  onClick={() => onEditDev?.(developer)}
                  className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-indigo-600 transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);