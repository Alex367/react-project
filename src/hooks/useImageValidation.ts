import { useCallback, useState } from "react";
import Properties from "@/config/properties";

const VALIDATION_TIMEOUT_MS = 10000;

/**
 * Checks picked images against the upload constraints in Properties
 * (minimum dimensions and recommended aspect ratio) before they are sent.
 * Extracted from the create-item page so the create modal reuses the same rules.
 */
export function useImageValidation() {
    const [errors, setErrors] = useState<string[]>([]);
    const [isValidating, setIsValidating] = useState(false);
    const [isValid, setIsValid] = useState(false);
    const [attempted, setAttempted] = useState(false);

    const validateSingleImage = useCallback((file: File, errorList: string[]) => {
        return new Promise<boolean>((resolve) => {
            const { acceptedFormats, acceptedFormatsLabel, maxFileSizeMB } = Properties.ui.imageUpload;

            if (!Object.hasOwn(acceptedFormats, file.type)) {
                errorList.push(`${file.name}: unsupported format. Allowed: ${acceptedFormatsLabel}`);
                resolve(false);
                return;
            }

            if (file.size > maxFileSizeMB * 1024 * 1024) {
                errorList.push(
                    `${file.name}: file too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Maximum: ${maxFileSizeMB}MB`,
                );
                resolve(false);
                return;
            }

            const img = new Image();
            const objectUrl = URL.createObjectURL(file);
            const cleanup = () => {
                URL.revokeObjectURL(objectUrl);
                clearTimeout(timeoutId);
            };

            const checkImageProperties = () => {
                if (
                    img.width < Properties.ui.imageUpload.minWidth ||
                    img.height < Properties.ui.imageUpload.minHeight
                ) {
                    errorList.push(
                        `${file.name}: image too small (${img.width}×${img.height}px). Minimum: ${Properties.ui.imageUpload.minWidth}×${Properties.ui.imageUpload.minHeight}px`,
                    );
                    return false;
                }

                const aspectRatio = img.width / img.height;
                const { min, max } = Properties.ui.imageUpload.recommendedAspectRatios;

                if (aspectRatio < min || aspectRatio > max) {
                    errorList.push(
                        `${file.name}: aspect ratio ${aspectRatio.toFixed(2)} is outside recommended range (${min}-${max})`,
                    );
                    return false;
                }

                return true;
            };

            const timeoutId = setTimeout(() => {
                cleanup();
                errorList.push(`${file.name}: validation timeout - file may be corrupted`);
                resolve(false);
            }, VALIDATION_TIMEOUT_MS);

            img.onload = () => {
                cleanup();
                try {
                    resolve(checkImageProperties());
                } catch (error) {
                    console.error(`Error processing ${file.name}:`, error);
                    errorList.push(`${file.name}: error during validation`);
                    resolve(false);
                }
            };

            img.onerror = () => {
                cleanup();
                errorList.push(`${file.name}: failed to load - file may be corrupted or not a valid image`);
                resolve(false);
            };

            img.src = objectUrl;
        });
    }, []);

    const validate = useCallback(
        async (files: File[]) => {
            if (!files || files.length === 0) {
                setErrors([]);
                setIsValid(false);
                setAttempted(false);
                return false;
            }

            setIsValidating(true);
            setErrors([]);
            setAttempted(true);

            const collected: string[] = [];

            try {
                const results = await Promise.all(files.map((file) => validateSingleImage(file, collected)));
                const allValid = results.every(Boolean) && collected.length === 0;

                setErrors([...collected]);
                setIsValid(allValid);
                return allValid;
            } catch (error) {
                console.error("Error during image validation:", error);
                setErrors(["An unexpected error occurred during image validation"]);
                setIsValid(false);
                return false;
            } finally {
                setIsValidating(false);
            }
        },
        [validateSingleImage],
    );

    const reset = useCallback(() => {
        setErrors([]);
        setIsValid(false);
        setAttempted(false);
    }, []);

    return { errors, isValidating, isValid, attempted, validate, reset };
}
