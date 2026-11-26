import Properties from "@/config/properties";

const PricingUtils = {
    // Rounding units for different currencies
    ROUNDING_UNITS: {
        // Indonesian Rupiah: rounds to the same step the backend bills with, or a quoted
        // price will not match the billed one.
        IDR: Properties.business.pricing.idrRoundingUnit,
        USD: 0.5, // US Dollar: round to nearest 0.50
        EUR: 0.5, // Euro: round to nearest 0.50
        GBP: 0.5, // British Pound: round to the nearest 0.50
        // Default for other currencies is 1 (handled in the function)
    } as Record<string, number>,

    // Day lengths the rental periods are sold as; the multi-month plans are whole months.
    DAYS_PER_PERIOD: {
        week: Properties.business.planDays.week,
        month: Properties.business.planDays.month,
        twoMonths: 2 * Properties.business.planDays.month,
        threeMonths: 3 * Properties.business.planDays.month,
        // Default is a week (handled in the function)
    } as Record<string, number>,

    /** Currencies written without minor units — an IDR price is always whole rupiah. */
    ZERO_DECIMAL_CURRENCIES: ["IDR", "JPY", "KRW", "VND"] as string[],

    formatMoney(amount: number, currency: string): string {
        const digits = this.ZERO_DECIMAL_CURRENCIES.includes(currency?.toUpperCase()) ? 0 : 2;

        try {
            return amount.toLocaleString("en-US", {
                style: "currency",
                currency,
                minimumFractionDigits: digits,
                maximumFractionDigits: digits,
            });
        } catch {
            return `${currency} ${amount.toLocaleString("en-US")}`.trim();
        }
    },

    /**
     * Calculates the weekly price from a specific pricing period, converting via the
     * period's day count, then applying currency-aware rounding to keep prices clean.
     */
    calculateWeeklyPrice(amount: string | number | null | undefined, currency: string, period: string): string {
        if (!amount || Number.isNaN(Number.parseFloat(String(amount)))) {
            return "Price not available";
        }

        // Get the day count from the DAYS_PER_PERIOD enum
        const dayCount = this.DAYS_PER_PERIOD[period] || this.DAYS_PER_PERIOD["week"]; // Default to weekly if period not found

        // If it's already weekly, no conversion needed
        if (period === "week") {
            const roundedAmount = this.applySmartRounding(Number.parseFloat(String(amount)), currency);
            return this.formatMoney(roundedAmount, currency);
        }

        // Calculate daily rate and then weekly rate
        const dailyRate = Number.parseFloat(String(amount)) / dayCount;
        const weeklyRate = dailyRate * Properties.business.planDays.week;

        // Apply smart rounding based on currency
        const roundedAmount = this.applySmartRounding(weeklyRate, currency);

        // Format with currency
        return this.formatMoney(roundedAmount, currency);
    },

    /**
     * Calculates the lowest weekly price from the three-month pricing:
     * (pricePerThreeMonths / 90) * 7.
     */
    calculateLowestWeeklyPrice(
        pricing: { pricePerThreeMonths?: string | number | null; currency?: string } | null | undefined,
    ): string {
        if (!pricing?.pricePerThreeMonths) {
            return "Price not available";
        }

        return this.calculateWeeklyPrice(pricing.pricePerThreeMonths, pricing.currency ?? "", "threeMonths");
    },

    /**
     * Rounds up by currency: IDR to the nearest 10 000, USD/EUR/GBP to the nearest 0.50,
     * everything else to the nearest whole number.
     */
    applySmartRounding(amount: number, currency: string): number {
        const roundingUnit = this.ROUNDING_UNITS[currency] || 1;

        // Special handling for IDR and other high-value currencies
        if (currency === "IDR") {
            // Round up to the nearest rounding unit,
            // For example, 75,714.29 -> 80,000
            const divided = Math.ceil(amount / roundingUnit);
            return divided * roundingUnit;
        }

        // For USD, EUR, GBP - round to nearest 0.50
        if (roundingUnit < 1) {
            // Calculate how many "units" (e.g., 0.50) fit into the amount
            const units = Math.ceil(amount / roundingUnit);
            return Number((units * roundingUnit).toFixed(2));
        }

        // Default: round up to the nearest whole number
        return Math.ceil(amount);
    },
};

export default PricingUtils;
