// src/types/index.ts

export interface Developer {
  id: string;
  name: string;
  role: 'IC' | 'Manager' | 'Admin';
  title?: string;
  team: string;
  avatarUrl?: string;
  email: string;
  password?: string;
  throughput?: number;
  cycleTime?: number;
  leadTime?: number;
}

export interface MetricSummary {
  leadTimeForChanges: number; // in days
  cycleTime: number; // in days
  bugRate: number; // percentage
  deploymentFrequency: number; // count
  prThroughput: number; // count
  activeWork: number; // total non-done issues
  trend?: { [key in keyof Omit<MetricSummary, 'trend'>]: number }; // percentage change
}

export interface Insight {
  story: string;
  actions: string[];
  type: 'success' | 'warning' | 'info' | 'critical';
}

export interface Issue {
  id: string; // e.g., "PROJ-123"
  assigneeId: string;
  title: string;
  status: 'Backlog' | 'In Progress' | 'Done';
  priority: 'Low' | 'Medium' | 'High';
  type: 'Feature' | 'Task' | 'Bug';
  createdAt: string;
  inProgressAt?: string;
  completedAt?: string;
}

export interface PullRequest {
  id: string;
  issueId: string; // Links to Jira-like issue
  authorId: string;
  title: string;
  status: 'OPEN' | 'MERGED' | 'CLOSED';
  openedAt: string;
  mergedAt?: string;
}

export interface Deployment {
  id: string;
  prId: string; // Links to GitHub-like PR
  environment: 'Production' | 'Staging';
  deployedAt: string;
  status: 'SUCCESS' | 'FAILURE';
}

export interface Bug {
  id: string;
  relatedIssueId?: string; // Links to the original feature issue if known
  reporterId: string;
  severity: 'Critical' | 'Major' | 'Minor';
  foundAt: string; // Date found in production
}
