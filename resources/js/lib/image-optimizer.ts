export interface OptimizedImageResult {
    file: File;
    previewUrl: string;
    originalSize: number;
    optimizedSize: number;
    savingsPercent: number;
}

/**
 * Optimizes an uploaded image file on the client side:
 * - Center-crops to a 1:1 square
 * - Resizes to target dimension (default 400x400px)
 * - Compresses to modern WebP (with JPEG fallback)
 * - Shrinks multi-megabyte photos to ~30-50KB in milliseconds
 * - Eliminates upload delays and network latency
 */
export async function optimizeProfileImage(
    file: File,
    targetSize = 400,
    quality = 0.85,
): Promise<OptimizedImageResult> {
    const originalSize = file.size;

    return new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();

        img.onload = () => {
            try {
                const canvas = document.createElement("canvas");
                canvas.width = targetSize;
                canvas.height = targetSize;
                const ctx = canvas.getContext("2d");

                if (!ctx) {
                    URL.revokeObjectURL(objectUrl);
                    reject(new Error("Unable to create canvas context"));
                    return;
                }

                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = "high";

                // Calculate center-crop square
                const minSide = Math.min(img.naturalWidth, img.naturalHeight);
                const sx = (img.naturalWidth - minSide) / 2;
                const sy = (img.naturalHeight - minSide) / 2;

                ctx.drawImage(
                    img,
                    sx,
                    sy,
                    minSide,
                    minSide,
                    0,
                    0,
                    targetSize,
                    targetSize,
                );

                URL.revokeObjectURL(objectUrl);

                // Convert to WebP blob
                const format = "image/webp";
                canvas.toBlob(
                    (blob) => {
                        if (!blob) {
                            // Fallback to JPEG
                            canvas.toBlob(
                                (fallbackBlob) => {
                                    if (!fallbackBlob) {
                                        reject(new Error("Image compression failed"));
                                        return;
                                    }
                                    finish(fallbackBlob, "avatar.jpg");
                                },
                                "image/jpeg",
                                quality,
                            );
                            return;
                        }
                        finish(blob, "avatar.webp");
                    },
                    format,
                    quality,
                );

                function finish(blob: Blob, fileName: string) {
                    const optimizedFile = new File([blob], fileName, {
                        type: blob.type,
                        lastModified: Date.now(),
                    });
                    const previewUrl = URL.createObjectURL(blob);
                    const optimizedSize = blob.size;
                    const savingsPercent = Math.max(
                        0,
                        Math.round(((originalSize - optimizedSize) / originalSize) * 100),
                    );

                    resolve({
                        file: optimizedFile,
                        previewUrl,
                        originalSize,
                        optimizedSize,
                        savingsPercent,
                    });
                }
            } catch (err) {
                URL.revokeObjectURL(objectUrl);
                reject(err);
            }
        };

        img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error("Failed to load image file. Please choose a valid image."));
        };

        img.src = objectUrl;
    });
}

/**
 * Format bytes into human-readable string (e.g. 45 KB, 2.4 MB)
 */
export function formatBytes(bytes: number, decimals = 1): string {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}
