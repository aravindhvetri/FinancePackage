import { ICurrencyData } from "../../../types/Types";
import SPServices from "../SPServices/SPServices";
import { constants } from "../../../config/constants";

// Loads the configured currencies.
export const fetchCurrencies = async (): Promise<{
  data?: ICurrencyData[];
  error?: unknown;
}> => {
  try {
    const result = await SPServices.SPReadItems<ICurrencyData>({
      Listname: constants.ListName.CurrencyConfig,
      Select: "Id,Title,Symbol",
      Topcount: 5000,
      Orderby: "ID",
      Orderbydecorasc: true,
    });

    return { data: result };
  } catch (error) {
    console.error("Error fetching currencies:", error);
    return { error };
  }
};
