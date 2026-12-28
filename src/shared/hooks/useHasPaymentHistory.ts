import { useEffect, useState } from "react";
import {
  fetchPaymentRequests,
  fetchRequestPayment,
} from "../services/PaymentRequestServices/PaymentRequestServices";
import { PayeeType } from "../../types/Types";

// True when the payee has payments, as listed on its Payment History page.
// Null while checking, or when the check could not be done.
const useHasPaymentHistory = (
  payeeType: PayeeType,
  payeeId: number | undefined,
): boolean | null => {
  const [hasHistory, setHasHistory] = useState<boolean | null>(null);

  useEffect(() => {
    let isActive = true;
    setHasHistory(null);

    // Looks for payments made against any request of this payee.
    const checkHistory = async (): Promise<void> => {
      if (!payeeId) return;

      const [requests, payments] = await Promise.all([
        fetchPaymentRequests(),
        fetchRequestPayment(),
      ]);
      if (!isActive || !requests.data || !payments.data) return;

      const requestIds = new Set<number>(
        requests.data
          .filter(
            (request) =>
              (payeeType === "vendor"
                ? request.VendorName?.Id
                : request.PaymentFor?.Id) === payeeId,
          )
          .map((request) => request.Id),
      );
      const financeRecordIds = new Set<number>(
        payments.data
          .filter((payment) => requestIds.has(payment.RequestID))
          .map((payment) => payment.Id),
      );

      setHasHistory(
        payments.data.some((payment) =>
          financeRecordIds.has(Number(payment.ParentReqPayID)),
        ),
      );
    };

    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    checkHistory();

    return () => {
      isActive = false;
    };
  }, [payeeType, payeeId]);

  return hasHistory;
};

export default useHasPaymentHistory;
