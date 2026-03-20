// Interfaces compartidas para el módulo Assistant

export interface ActivityEventData {
  activityType: string;
  pagePath?: string;
  action?: string;
  durationMs?: number;
  metadata?: Record<string, any>;
}

export interface TrackActivityOptions {
  activityType?: string;
  includeBody?: boolean;
  includeQuery?: boolean;
  includeParams?: boolean;
}
