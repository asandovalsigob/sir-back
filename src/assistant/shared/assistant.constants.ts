// Constantes compartidas para el módulo Assistant

export const ASSISTANT_METADATA_KEY = 'assistant:track_activity';

export const ACTIVITY_TYPES = {
  PAGE_VIEW: 'page_view',
  BUTTON_CLICK: 'button_click',
  FORM_SUBMIT: 'form_submit',
  API_CALL: 'api_call',
  SEARCH: 'search',
  EXPORT: 'export',
  FILTER: 'filter',
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  VIEW: 'view',
  LIST: 'list',
} as const;

export const ALERT_PRIORITIES = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical',
} as const;

export const INSIGHT_TYPES = {
  USAGE_PATTERN: 'usage_pattern',
  PERFORMANCE: 'performance',
  ERROR_TREND: 'error_trend',
  USER_BEHAVIOR: 'user_behavior',
  RECOMMENDATION: 'recommendation',
} as const;
