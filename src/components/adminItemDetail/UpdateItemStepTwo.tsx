import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import { GrFormPreviousLink } from "react-icons/gr";
import { RiCloseLine } from "react-icons/ri";
import type * as api from "@/api/shared/schema";
import Properties from "@/config/properties";
import { useUpdateFilesItem } from "@/hooks/useUpdateFilesItem";
import { useImageValidation } from "@/hooks/useImageValidation";
import { enqueueSnackbar } from "notistack";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import ItemFormActions from "./ItemFormActions";
import { cx } from "@/components/ui/cx";

/**
 * One tile of the files grid: either a photo already stored on the item
 * (referenced by its storage key) or a freshly picked one awaiting upload.
 */
type FileSlot = { kind: "existing"; fileName: string; url: string } | { kind: "new"; file: File; previewUrl: string };

function isNewSlot(slot: FileSlot): slot is Extract<FileSlot, { kind: "new" }> {
    return slot.kind === "new";
}

/** The storage key is the file name part of the public image URL. */
function storageKeyFromUrl(url: string): string {
    const path = url.split("?")[0];
    return path.slice(path.lastIndexOf("/") + 1);
}

function getSaveLabel(isPending: boolean, isValidating: boolean, imagesInvalid: boolean) {
    if (isPending) return "Saving...";
    if (isValidating) return "Validating Images...";
    if (imagesInvalid) return "Fix Image Errors";
    return "Save Changes";
}

/**
 * Files step of the update-item flow. Shows the item's current photos, lets the
 * admin drag them into a new order, remove some and add new ones; nothing is
 * sent until the changes are saved explicitly.
 */
function UpdateItemStepTwo({
    setStep,
    itemData,
    onClose,
}: Readonly<{
    setStep: (n: number) => void;
    itemData: api.ItemResponseDto;
    onClose: () => void;
}>) {
    const { updateFiles, isPending } = useUpdateFilesItem();
    const { errors, isValidating, isValid, attempted, validate, reset } = useImageValidation();

    const initialFileNames = useMemo(() => itemData.files.map(storageKeyFromUrl), [itemData.files]);

    const [slots, setSlots] = useState<FileSlot[]>(() =>
        itemData.files.map((url) => ({ kind: "existing", fileName: storageKeyFromUrl(url), url })),
    );
    const [dragIndex, setDragIndex] = useState<number | null>(null);

    // Preview URLs of new files must be revoked when the modal unmounts.
    const slotsRef = useRef(slots);
    useEffect(() => {
        slotsRef.current = slots;
    }, [slots]);
    useEffect(
        () => () => {
            slotsRef.current.filter(isNewSlot).forEach((slot) => URL.revokeObjectURL(slot.previewUrl));
        },
        [],
    );

    const revalidateNewFiles = useCallback(
        (nextSlots: FileSlot[]) => {
            const newFiles = nextSlots.filter(isNewSlot).map((slot) => slot.file);
            if (newFiles.length > 0) {
                void validate(newFiles);
            } else {
                reset();
            }
        },
        [validate, reset],
    );

    const onDrop = useCallback(
        (acceptedFiles: File[]) => {
            if (!acceptedFiles.length) return;

            const { maxPhotosPerItem } = Properties.ui.imageUpload;
            if (slots.length + acceptedFiles.length > maxPhotosPerItem) {
                enqueueSnackbar(`An item can have at most ${maxPhotosPerItem} photos`, {
                    variant: "error",
                    autoHideDuration: 1500,
                });
                return;
            }

            const added = acceptedFiles.map<FileSlot>((file) => ({
                kind: "new",
                file,
                previewUrl: URL.createObjectURL(file),
            }));
            const next = [...slots, ...added];
            setSlots(next);
            revalidateNewFiles(next);
        },
        [slots, revalidateNewFiles],
    );

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: Properties.ui.imageUpload.acceptedFormats,
        multiple: true,
    });

    function removeSlot(index: number) {
        setSlots((prev) => {
            const removed = prev[index];
            if (removed.kind === "new") URL.revokeObjectURL(removed.previewUrl);
            const next = prev.filter((_, i) => i !== index);
            revalidateNewFiles(next);
            return next;
        });
    }

    function handleTileDragStart(index: number) {
        setDragIndex(index);
    }

    function handleTileDragEnter(index: number) {
        if (dragIndex === null || dragIndex === index) return;
        setSlots((prev) => {
            const next = [...prev];
            const [moved] = next.splice(dragIndex, 1);
            next.splice(index, 0, moved);
            return next;
        });
        setDragIndex(index);
    }

    const hasNewFiles = slots.some(isNewSlot);
    const newFilesInvalid = hasNewFiles && attempted && !isValid;

    const isDirty =
        slots.length !== initialFileNames.length ||
        slots.some((slot, index) => slot.kind === "new" || slot.fileName !== initialFileNames[index]);

    const canSave =
        isDirty && slots.length > 0 && !isPending && !isValidating && (!hasNewFiles || (attempted && isValid));

    function handleSave() {
        let newFileIndex = 0;
        const dtoSlots = slots.map<api.ItemFileSlotDto>((slot) =>
            slot.kind === "existing" ? { fileName: slot.fileName } : { newFileIndex: newFileIndex++ },
        );
        const newFiles = slots.filter(isNewSlot).map((slot) => slot.file);

        updateFiles(
            {
                dto: { itemName: itemData.name, slots: dtoSlots },
                files: newFiles,
            },
            {
                onSuccess: () => {
                    enqueueSnackbar("Files updated successfully", { variant: "success", autoHideDuration: 1000 });
                    onClose();
                },
            },
        );
    }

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
                    Drag 'n' drop some files here, or click to select files
                </p>
            </div>

            <div className="rounded-large border border-divider px-4 py-4">
                {slots.length === 0 ? (
                    <span className="text-xs tracking-wider text-foreground-500">
                        No photos left — add at least one before saving
                    </span>
                ) : (
                    <div className="flex flex-col gap-3">
                        <span className="text-xs tracking-wider text-foreground-500">
                            Drag photos to reorder them; the first one is the cover ({slots.length}/
                            {Properties.ui.imageUpload.maxPhotosPerItem})
                        </span>
                        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                            {slots.map((slot, index) => (
                                <li
                                    key={slot.kind === "existing" ? slot.fileName : slot.previewUrl}
                                    draggable={!isPending}
                                    onDragStart={() => handleTileDragStart(index)}
                                    onDragEnter={() => handleTileDragEnter(index)}
                                    onDragOver={(event) => event.preventDefault()}
                                    onDrop={(event) => event.preventDefault()}
                                    onDragEnd={() => setDragIndex(null)}
                                    className={cx(
                                        "group relative aspect-square cursor-grab overflow-hidden rounded-medium border",
                                        dragIndex === index ? "border-foreground opacity-60" : "border-divider",
                                    )}
                                >
                                    <img
                                        src={slot.kind === "existing" ? slot.url : slot.previewUrl}
                                        alt={slot.kind === "existing" ? slot.fileName : slot.file.name}
                                        draggable={false}
                                        className="h-full w-full object-cover"
                                    />
                                    <span className="absolute bottom-1 left-1 rounded-small bg-background/80 px-1.5 py-0.5 text-[10px] tracking-wider text-foreground-600">
                                        {index + 1}
                                    </span>
                                    {slot.kind === "new" && (
                                        <span className="absolute left-1 top-1 rounded-small bg-primary px-1.5 py-0.5 text-[10px] tracking-wider text-primary-foreground">
                                            NEW
                                        </span>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => removeSlot(index)}
                                        disabled={isPending}
                                        className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-background/80 text-foreground-500 transition-colors hover:text-danger"
                                        aria-label={`Remove ${slot.kind === "existing" ? slot.fileName : slot.file.name}`}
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

            <ItemFormActions
                hint={`Only ${Properties.ui.imageUpload.acceptedExtensionsLabel} files accepted`}
                secondary={
                    <Button
                        variant="ghost"
                        onPress={() => setStep(1)}
                        startContent={<GrFormPreviousLink className="h-5 w-5" />}
                    >
                        Back
                    </Button>
                }
                primary={
                    <Button isDisabled={!canSave} onPress={handleSave}>
                        {getSaveLabel(isPending, isValidating, newFilesInvalid)}
                    </Button>
                }
            />
        </div>
    );
}

export default UpdateItemStepTwo;
