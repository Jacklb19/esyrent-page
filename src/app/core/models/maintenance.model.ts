export interface MaintenanceRequestModel {
  id: number;
  contractId: number;
  description: string;
  category: string;
  urgency: string;
  status: string;
  openedAt: string;
  closedAt?: string | null;
}
