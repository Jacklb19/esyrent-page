export interface Contract {
  id: number;
  propertyId: number;
  tenantId: number;
  tenantName: string;
  startDate: string;
  endDate: string;
  durationMonths: number;
  monthlyRentAmount: number;
  monthlyRentCurrency: string;
  cutoffDay: number;
  depositAmount: number;
  depositCurrency: string;
  status: string;
  cancellationReason?: string | null;
  cancellationDate?: string | null;
}
