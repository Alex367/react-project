import { useCallback, useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { GrFormPreviousLink } from "react-icons/gr";
import { IoCheckmark } from "react-icons/io5";
import { RiCloseLine } from "react-icons/ri";
import { enqueueSnackbar } from "notistack";
import Properties from "@/config/properties";
import { useImageValidation } from "@/hooks/useImageValidation";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import ItemFormActions from "./ItemFormActions";
import { cx } from "@/components/ui/cx";

function getContinueLabel(isValidating: boolean, attempted: boolean, imagesValid: boolean) {
    if (isValidating) return "Validating Images...";
    if (!attempted) return "Select Images First";
    if (!imagesValid) return "Fix Image Errors";
    return "Save and Continue";
}

/**
 * Images step of the create-item flow. Files can be added across several drops
 * and removed one by one; the whole set is re-validated on every change and is
 * submitted later, from the instances step.
 */
function CreateItemStepTwo({
    defaultImages,
    onBack,
    onNext,
}: Readonly<{
    defaultImages: File[];
    onBack: () => void;
    onNext: (files: File[]) => void;
}>) {
    const [files, setFiles] = useState<File[]>(defaultImages);
    const { errors, isValidating, isValid, attempted, validate } = useImageValidation();

    // Re-validate files carried over from a previous visit to this step.
    // Mount-only: later changes are validated by the drop/remove handlers.
    useEffect(() => {
        if (defaultImages.length > 0) {
            void validate(defaultImages);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const onDrop = useCallback(
        (acceptedFiles: File[]) => {
            if (!acceptedFiles.length) return;

            const { maxPhotosPerItem } = Properties.ui.imageUpload;
            if (files.length + acceptedFiles.length > maxPhotosPerItem) {
                enqueueSnackbar(`An item can have at most ${maxPhotosPerItem} photos`, {
                    variant: "error",
                    autoHideDuration: 1500,
                });
                return;
            }

            const next = [...files, ...acceptedFiles];
            setFiles(next);
            void validate(next);
        },
        [files, validate],
    );

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: Properties.ui.imageUpload.acceptedFormats,
        multiple: true,
    });

    function removeFile(index: number) {
        setFiles((prev) => {
            const next = prev.filter((_, i) => i !== index);
            void validate(next);
            return next;
        });
    }

    const canContinue = attempted && isValid && !isValidating && files.length > 0;

    return (
        <div className="flex h-full flex-col gap-6">
            <div
                {...getRootProps()}
                className={cx(
                    "rounded-large border-2 border-dashed p-8 text-center transition",
                    isDragActive ? "border-foreground bg-content2" : "border-default-300",
                )}
            >
                <input {...getInputProps()} />
                <p className="text-xs tracking-wider text-foreground-500">
                    {isValidating ? "Validating images..." : "Drag 'n' drop some files here, or click to select files"}
                </p>
            </div>

            <div className="min-h-[72px] rounded-large border border-divider px-4 py-4 text-sm">
                {files.length === 0 ? (
                    <span className="text-xs tracking-wider text-foreground-500">No files selected yet</span>
                ) : (
                    <div className="flex flex-col gap-3">
                        {attempted && isValid && (
                            <div className="flex items-center gap-4">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-success-600 text-success-foreground">
                                    <IoCheckmark aria-hidden className="h-4 w-4" />
                                </span>
                                <span className="text-xs tracking-wider text-foreground-500">
                                    {files.length} file{files.length > 1 ? "s" : ""} ready to upload
                                </span>
                            </div>
                        )}
                        <ul className="flex flex-col gap-2">
                            {files.map((file, index) => (
                                <li key={`${file.name}-${index}`} className="flex items-center justify-between gap-2">
                                    <span className="truncate text-xs tracking-wider text-foreground-600">
                                        {file.name}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => removeFile(index)}
                                        className="text-foreground-400 transition-colors hover:text-danger"
                                        aria-label={`Remove ${file.name}`}
                                    >
                                        <RiCloseLine className="h-4 w-4" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>

            {errors.length > 0 && (
                <Alert tone="danger" title="Image validation errors">
                    <ul className="list-disc space-y-1 pl-5">
                        {errors.map((error) => (
                            <li key={error}>{error}</li>
                        ))}
                    </ul>
                </Alert>
            )}

            <div className="rounded-medium border border-divider bg-content2 p-3">
                <h4 className="mb-2 text-sm font-medium text-foreground">For best results:</h4>
                <ul className="list-disc space-y-1 pl-5 text-xs text-foreground-500">
                    {Properties.ui.imageUpload.recommendations.map((recommendation) => (
                        <li key={recommendation}>{recommendation}</li>
                    ))}
                </ul>
            </div>

            <ItemFormActions
                hint={`Only ${Properties.ui.imageUpload.acceptedExtensionsLabel} files accepted`}
                secondary={
                    <Button variant="ghost" onPress={onBack} startContent={<GrFormPreviousLink className="h-5 w-5" />}>
                        Back
                    </Button>
                }
                primary={
                    <Button isDisabled={!canContinue} onPress={() => onNext(files)}>
                        {getContinueLabel(isValidating, attempted, isValid)}
                    </Button>
                }
            />
        </div>
    );
}

export default CreateItemStepTwo;
