import React from 'react';
import { LucideIcon, TrendingDown, TrendingUp } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  description: string;
  trend?: number;
  inverseTrend?: boolean; // If true, "down" is good (e.g., Lead Time)
}

export const MetricCard = ({ label, value, icon: Icon, description, trend, inverseTrend }: MetricCardProps) => {
  const isPositive = trend ? trend > 0 : false;
  const isGood = inverseTrend ? !isPositive : isPositive;

  return (
  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm transition-all hover:shadow-xl hover:-translate-y-1">
    <div className="flex items-center justify-between mb-4">
      <div className="p-3 bg-indigo-50 rounded-2xl">
        <Icon className="w-5 h-5 text-indigo-600" />
      </div>
      <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">{label}</span>
    </div>
    <div className="flex flex-col">
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold text-slate-900">{value}</span>
        {trend !== undefined && (
          <span className={cn(
            "flex items-center text-xs font-bold",
            isGood ? "text-emerald-600" : "text-rose-600"
          )}>
            {isPositive ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <span className="text-sm text-slate-500 mt-1">{description}</span>
    </div>
  </div>
  );
};