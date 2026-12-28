import { ICurrencyData } from "../../../types/Types";

export interface IReadyForPaymentProps {
  context: any;
}

export interface ICurrencyTotals {
  symbol: string;
  currency?: ICurrencyData;
  taxable: number;
  invoice: number;
  gst: number;
  tds: number;
  payable: number;
  advance: number;
}
