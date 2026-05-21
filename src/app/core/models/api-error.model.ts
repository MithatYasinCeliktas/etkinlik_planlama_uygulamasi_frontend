export interface ApiErrorResponse {
  status: number;
  message: string;
  timestamp?: string;
  details?: Record<string, string>;
}
