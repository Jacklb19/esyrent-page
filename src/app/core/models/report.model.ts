export interface PaymentReport {
  contractId: number;
  propertyId: number;
  propertyAddress: string;
  tenantId: number;
  tenantName: string;
  paymentMonth: string;
  paidAmount: number;
  lateFeeAmount: number;
  currency: string;
}

export interface MonthlyIncome {
  month: string;
  totalIncome: number;
  totalLateFees: number;
  currency: string;
}
