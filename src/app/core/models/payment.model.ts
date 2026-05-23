export interface Payment {
  id: number;
  contractId: number;
  paymentMonth: string;
  amount: number;
  currency: string;
  paymentDate: string;
  status: string;
  lateFeeAmount?: number | null;
  lateFeeCurrency?: string | null;
}
