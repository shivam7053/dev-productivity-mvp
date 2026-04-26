// src/lib/mockData.ts
import { Developer, Issue, PullRequest, Deployment, Bug } from "@/types";

export const developers: Developer[] = [
  { id: "dev-1", name: "Alex Chen", role: "IC", title: "Senior Frontend Engineer", team: "Growth", email: "alex@example.com" },
];

export const issues: Issue[] = [
  {
    id: "ISSUE-101",
    assigneeId: "dev-1",
    title: "Implement User Dashboard",
    status: "Done",
    priority: "High",
    type: "Feature",
    createdAt: "2023-10-01T09:00:00Z",
    inProgressAt: "2023-10-02T10:00:00Z",
    completedAt: "2023-10-05T16:00:00Z",
  },
  {
    id: "ISSUE-102",
    assigneeId: "dev-1",
    title: "Fix Auth Leak",
    status: "Done",
    priority: "High",
    type: "Bug",
    createdAt: "2023-10-06T09:00:00Z",
    inProgressAt: "2023-10-06T10:00:00Z",
    completedAt: "2023-10-06T14:00:00Z",
  },
  {
    id: "ISSUE-103",
    assigneeId: "dev-1",
    title: "Optimized Image Loading",
    status: "Done",
    priority: "Medium",
    type: "Feature",
    createdAt: "2023-10-07T11:00:00Z",
    inProgressAt: "2023-10-08T09:00:00Z",
    completedAt: "2023-10-10T12:00:00Z",
  },
  {
    id: "ISSUE-104",
    assigneeId: "dev-1",
    title: "Update API Documentation",
    status: "Done",
    priority: "Low",
    type: "Task",
    createdAt: "2023-10-11T14:00:00Z",
    inProgressAt: "2023-10-12T09:00:00Z",
    completedAt: "2023-10-12T11:00:00Z",
  },
];

export const pullRequests: PullRequest[] = [
  {
    id: "PR-501",
    issueId: "ISSUE-101",
    authorId: "dev-1",
    title: "feat: dashboard layout",
    status: "MERGED",
    openedAt: "2023-10-04T09:00:00Z",
    mergedAt: "2023-10-05T14:00:00Z",
  },
  {
    id: "PR-502",
    issueId: "ISSUE-102",
    authorId: "dev-1",
    title: "fix: auth leak",
    status: "MERGED",
    openedAt: "2023-10-06T11:00:00Z",
    mergedAt: "2023-10-06T13:00:00Z",
  },
  {
    id: "PR-503",
    issueId: "ISSUE-103",
    authorId: "dev-1",
    title: "feat: image optimization",
    status: "MERGED",
    openedAt: "2023-10-09T10:00:00Z",
    mergedAt: "2023-10-10T11:00:00Z",
  },
];

export const deployments: Deployment[] = [
  {
    id: "DEP-901",
    prId: "PR-501",
    environment: "Production",
    deployedAt: "2023-10-05T17:00:00Z",
    status: "SUCCESS",
  },
  {
    id: "DEP-902",
    prId: "PR-502",
    environment: "Production",
    deployedAt: "2023-10-06T15:00:00Z",
    status: "SUCCESS",
  },
  {
    id: "DEP-903",
    prId: "PR-503",
    environment: "Production",
    deployedAt: "2023-10-10T13:00:00Z",
    status: "SUCCESS",
  },
];

export const bugs: Bug[] = [
  {
    id: "BUG-001",
    relatedIssueId: "ISSUE-101",
    reporterId: "user-99",
    severity: "Major",
    foundAt: "2023-10-07T12:00:00Z",
  },
];
