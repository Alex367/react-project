import CurrencyEnum from "@/enum/CurrencyEnum";
import ImageUploadProperties from "@/config/imageUploadProperties";

const Properties = {
    business: {
        timezone: "Asia/Makassar",
        sameDayOrderUntil: "12:00",
        nonWorkingDays: ["SUNDAY"],
        reservation: {
            orderLockHours: 24,
            expiryWarningMs: 5 * 60 * 1000,
        },
        pricing: {
            idrRoundingUnit: 10000,
        },
        planDays: {
            week: 7,
            month: 30,
        },
    },
    merchant: {
        name: "GromRent",
    },
    location: {
        name: "Bali",
        fullName: "Bali, Indonesia",
        currency: CurrencyEnum.IDR.toString(),
    },
    googleMaps: {
        apiKey: globalThis._env_?.VITE_APP_GOOGLE_MAPS_API_KEY || import.meta.env.VITE_APP_GOOGLE_MAPS_API_KEY,
        defaultLocation: { lat: -8.410233693187227, lng: 115.19247434922731 },
    },
    delivery: {
        warehouse: {
            bukit: { lat: -8.822912085631064, lng: 115.1516706366786 },
        },
    },

    repeatRequest: 15 * 60 * 1000,
    security: {
        employeeAccessCode:
            globalThis._env_?.VITE_APP_EMPLOYEE_ACCESS_CODE || import.meta.env.VITE_APP_EMPLOYEE_ACCESS_CODE,
    },
    ui: {
        imageUpload: ImageUploadProperties,
    },
};

export default Properties;
