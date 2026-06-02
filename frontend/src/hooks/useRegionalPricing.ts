import { useEffect, useMemo, useState } from "react";
import {
  getDefaultCurrency,
  localizePriceLabel,
  resolveCurrency,
  type CurrencyCode,
} from "@/utils/pricing";

export function useRegionalPricing() {
  const [currency, setCurrency] = useState<CurrencyCode>(() => getDefaultCurrency());

  useEffect(() => {
    let active = true;
    resolveCurrency().then((nextCurrency) => {
      if (active) setCurrency(nextCurrency);
    });
    return () => {
      active = false;
    };
  }, []);

  return useMemo(
    () => ({
      currency,
      localizePrice: (priceLabel: string) => localizePriceLabel(priceLabel, currency),
    }),
    [currency],
  );
}