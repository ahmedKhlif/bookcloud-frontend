export type ModerationReportStatus = 'OPEN' | 'RESOLVED' | 'REJECTED';

export interface ModerationReport {
  id: string;
  entityType: string;
  entityId: string;
  reason: string;
  details: string | null;
  status: ModerationReportStatus;
  reporterUid: string | null;
  createdAt: string | null;
  resolvedAt: string | null;
  resolvedByUid: string | null;
  resolutionNote: string | null;
}
