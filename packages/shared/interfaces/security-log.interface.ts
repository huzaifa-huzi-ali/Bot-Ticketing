export interface SecurityLogRecord {
  id: string;
  eventType: string;
  riskScore: number;
  endpoint: string;
}
