import { ICommonPageProps, PayeeType } from "../../../types/Types";

export interface IPayeePaymentHistoryProps extends ICommonPageProps {
  navigateType: PayeeType;
  backPath: string;
}

export interface IPaymentHistoryProps {
  context: any;
}
