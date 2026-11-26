/**
 * Single source of truth for item photo upload constraints, shared by the
 * admin create/update flows. The MIME allow-list mirrors the backend
 * FileTypeValidator and is shaped the way react-dropzone's `accept` expects;
 * labels and recommendation texts are derived from the enforced values so the
 * UI copy can never drift from the actual limits.
 */
const acceptedFormats: Record<string, string[]> = {
    "image/jpeg": [".jpg", ".jpeg"],
    "image/png": [".png"],
    "image/webp": [".webp"],
};

const limits = {
    maxFileSizeMB: 5,
    maxPhotosPerItem: 10,
    minWidth: 500,
    minHeight: 400,
};

const acceptedFormatsLabel = Object.keys(acceptedFormats)
    .map((mimeType) => mimeType.split("/")[1].toUpperCase())
    .join(", ");

const acceptedExtensionsLabel = Object.values(acceptedFormats).flat().join(", ");

const ImageUploadProperties = {
    ...limits,
    acceptedFormats,
    acceptedFormatsLabel,
    acceptedExtensionsLabel,
    recommendedAspectRatios: {
        min: 0.5, // 1:2
        max: 2, // 2:1
    },
    recommendations: [
        "Upload images with 4:3 or 5:4 aspect ratio",
        "Recommended resolution: 1000×800px or higher",
        "Keep product centered with minimal surrounding space",
        `Maximum file size: ${limits.maxFileSizeMB}MB per image`,
        `Maximum ${limits.maxPhotosPerItem} photos per item`,
        `Supported formats: ${acceptedFormatsLabel}`,
    ],
};

export default ImageUploadProperties;
