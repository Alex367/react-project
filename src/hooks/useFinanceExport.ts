import { useMutation } from "@tanstack/react-query";
import { enqueueSnackbar } from "notistack";
import { type ReportPeriod, exportFinanceEvents } from "@/service/OwnerService";
import { downloadTextFile } from "@/util/FileDownload";

/** The server names the file too, but CORS does not expose that header, so the same name is built here. */
export function financeExportFileName(period: ReportPeriod) {
    return `finance-events_${period.from}_${period.to}.csv`;
}

export function useFinanceExport() {
    const mutation = useMutation({
        mutationFn: async (period: ReportPeriod) => {
            const result = await exportFinanceEvents(period);
            if (result.httpStatus !== 200 || result.data === null) {
                throw new Error(result.message);
            }
            downloadTextFile(result.data, financeExportFileName(period), "text/csv");
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Export failed", { variant: "error", autoHideDuration: 3000 });
        },
    });

    return { exportEvents: mutation.mutate, isExporting: mutation.isPending };
}
