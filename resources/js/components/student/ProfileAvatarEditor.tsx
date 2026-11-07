import { router } from "@inertiajs/react";
import { Camera, Loader2, Trash2, UploadCloud, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
    optimizeProfileImage,
    type OptimizedImageResult,
} from "@/lib/image-optimizer";
import { cn } from "@/lib/utils";
import type { User } from "@/types";

export default function ProfileAvatarEditor({ user }: { user: User | null }) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isOptimizing, setIsOptimizing] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [optimizedResult, setOptimizedResult] =
        useState<OptimizedImageResult | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const currentAvatar = optimizedResult?.previewUrl || user?.avatar || null;
    const initial = user?.name ? user.name[0].toUpperCase() : "S";

    const processFile = async (file: File) => {
        if (!file.type.startsWith("image/")) {
            setErrorMessage(
                "Please select a valid image file (PNG, JPG, or WebP).",
            );
            return;
        }

        setErrorMessage(null);
        setIsOptimizing(true);

        try {
            // Instant client-side crop, resize, and WebP compression
            const result = await optimizeProfileImage(file, 400, 0.85);
            setOptimizedResult(result);
        } catch (err) {
            setErrorMessage(
                err instanceof Error ? err.message : "Failed to process image.",
            );
        } finally {
            setIsOptimizing(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            processFile(file);
        }
        e.target.value = "";
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) {
            processFile(file);
        }
    };

    const handleSave = () => {
        if (!optimizedResult) return;

        setIsUploading(true);
        setErrorMessage(null);

        const formData = new FormData();
        formData.append("avatar", optimizedResult.file);

        router.post("/student/profile/avatar", formData, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setOptimizedResult(null);
            },
            onError: (errors) => {
                setErrorMessage(
                    errors.avatar || "Upload failed. Please try again.",
                );
            },
            onFinish: () => {
                setIsUploading(false);
            },
        });
    };

    const handleCancel = () => {
        if (optimizedResult?.previewUrl) {
            URL.revokeObjectURL(optimizedResult.previewUrl);
        }
        setOptimizedResult(null);
        setErrorMessage(null);
    };

    const handleDelete = () => {
        if (!confirm("Remove your current profile picture?")) return;

        setIsDeleting(true);
        setErrorMessage(null);

        router.delete("/student/profile/avatar", {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
            },
            onError: () => {
                setErrorMessage("Failed to remove profile picture.");
            },
        });
    };

    return (
        <>
            <div className="student-profile-identity">
                {/* Avatar container with drag-and-drop & camera action */}
                <div className="relative group shrink-0">
                    <div
                        onDragOver={(e) => {
                            e.preventDefault();
                            setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={handleDrop}
                        className={cn(
                            "relative flex size-28 items-center justify-center overflow-hidden rounded-full border-2 transition-all shadow-sm select-none sm:size-32",
                            isDragging
                                ? "border-ccs-green bg-ccs-green-soft ring-4 ring-ccs-green/20"
                                : "border-border hover:border-ccs-green/60 hover:ring-3 hover:ring-ccs-green/15",
                            isOptimizing && "opacity-70",
                        )}
                    >
                        {currentAvatar ? (
                            <img
                                src={currentAvatar}
                                alt={user?.name || "Profile picture"}
                                className="size-full object-cover"
                            />
                        ) : (
                            <span className="flex size-full items-center justify-center bg-slate-100 font-display text-2xl sm:text-3xl font-bold text-foreground">
                                {initial}
                            </span>
                        )}

                        {isOptimizing && (
                            <div className="absolute inset-0 flex items-center justify-center bg-white/70">
                                <Loader2 className="size-6 animate-spin text-ccs-green" />
                            </div>
                        )}
                    </div>

                    <input
                        ref={inputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/jpg"
                        className="sr-only"
                        onChange={handleFileChange}
                        disabled={isUploading || isOptimizing}
                    />
                </div>

                {/* Profile info & action controls */}
                <div className="w-full min-w-0">
                    <div className="flex flex-col items-center gap-2">
                        <h2 className="break-words text-2xl font-semibold tracking-tight">
                            {user?.name}
                        </h2>
                    </div>
                    <p className="mt-3 break-words text-sm text-muted-foreground">
                        {user?.email}
                    </p>
                </div>
            </div>
            <div className="student-profile-toolbar">
                {/* Optimization status & actions */}
                <div className="flex flex-wrap items-center justify-end gap-2">
                    {optimizedResult ? (
                        <>
                            <div className="mt-1 flex w-full items-center justify-center gap-2 sm:mt-0 sm:w-auto">
                                <Button
                                    variant="green"
                                    size="sm"
                                    onClick={handleSave}
                                    disabled={isUploading}
                                    className="gap-1.5"
                                >
                                    {isUploading ? (
                                        <>
                                            <Loader2 className="size-3.5 animate-spin" />
                                            Saving…
                                        </>
                                    ) : (
                                        <>
                                            <UploadCloud className="size-3.5" />
                                            Save photo
                                        </>
                                    )}
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleCancel}
                                    disabled={isUploading}
                                    className="gap-1.5"
                                >
                                    <X className="size-3.5" />
                                    Cancel
                                </Button>
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-wrap items-center justify-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => inputRef.current?.click()}
                                disabled={isOptimizing || isDeleting}
                                className="gap-1.5"
                            >
                                <Camera className="size-3.5 text-muted-foreground" />
                                {user?.avatar ? "Change photo" : "Upload photo"}
                            </Button>

                            {user?.avatar && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleDelete}
                                    disabled={isDeleting}
                                    className="gap-1.5 text-muted-foreground hover:text-destructive"
                                >
                                    {isDeleting ? (
                                        <Loader2 className="size-3.5 animate-spin" />
                                    ) : (
                                        <Trash2 className="size-3.5" />
                                    )}
                                    Remove
                                </Button>
                            )}
                        </div>
                    )}
                </div>

                {errorMessage && (
                    <p
                        className="mt-2 text-xs font-medium text-destructive"
                        role="alert"
                    >
                        {errorMessage}
                    </p>
                )}
            </div>
        </>
    );
}
