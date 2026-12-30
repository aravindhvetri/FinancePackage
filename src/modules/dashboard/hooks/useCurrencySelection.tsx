import { useEffect, useState } from "react";
import { constants } from "../../../config/constants";
import { useToastNotifier } from "../../../context/ToastContext";
import { ICurrencyData } from "../../../types/Types";
import { fetchCurrencies } from "../services/DashboardServices";

interface IUseCurrencySelectionReturn {
  currencies: ICurrencyData[];
  selectedCurrency: ICurrencyData | null;
  setSelectedCurrency: (currency: ICurrencyData) => void;
}

// Loads currencies and selects the saved one or the default.
const useCurrencySelection = (
  savedCurrencyId?: number | null,
): IUseCurrencySelectionReturn => {
  const toast = useToastNotifier();
  const [currencies, setCurrencies] = useState<ICurrencyData[]>([]);
  const [selectedCurrency, setSelectedCurrency] =
    useState<ICurrencyData | null>(null);

  useEffect(() => {
    const loadCurrencies = async (): Promise<void> => {
      const { data } = await fetchCurrencies();
      if (data) {
        setCurrencies(data);
      } else {
        toast.error("Failed to load currencies");
      }
    };
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadCurrencies();
  }, []);

  useEffect(() => {
    if (!currencies.length) return;
    const saved = currencies.find((item) => item.Id === savedCurrencyId);
    const fallback =
      currencies.find(
        (item) => item.Title === constants.DefaultCurrency.Title,
      ) ?? currencies[0];
    setSelectedCurrency(saved ?? fallback);
  }, [currencies, savedCurrencyId]);

  return { currencies, selectedCurrency, setSelectedCurrency };
};

export default useCurrencySelection;
