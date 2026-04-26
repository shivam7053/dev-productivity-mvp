import { describe, it, expect } from 'vitest';
import { calculateDeveloperMetrics } from './metrics';
import { developers, issues, pullRequests, deployments, bugs } from './mockData';

describe('Metrics Logic Verification', () => {
  const devId = "dev-1";

  it('should calculate the correct PR Throughput', () => {
    const metrics = calculateDeveloperMetrics(devId, issues, pullRequests, deployments, bugs);
    // We have 3 merged PRs in mockData for dev-1
    expect(metrics.prThroughput).toBe(3);
  });

  it('should calculate the correct Bug Rate', () => {
    const metrics = calculateDeveloperMetrics(devId, issues, pullRequests, deployments, bugs);
    // 1 bug / 4 completed issues = 0.25
    expect(metrics.bugRate).toBe(0.25);
  });

  it('should return 0 for Lead Time if no successful deployments exist', () => {
    const metrics = calculateDeveloperMetrics("non-existent-dev", [], [], [], []);
    expect(metrics.leadTimeForChanges).toBe(0);
  });
});