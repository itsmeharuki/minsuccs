import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function StudentConfirmation({
    open,
    onOpenChange,
    title,
    description,
    action,
    onConfirm,
    busy = false,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: string;
    action: string;
    onConfirm: () => void;
    busy?: boolean;
}) {
    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className="border-[#ecd99a] bg-gradient-to-br from-[#fffdf5] to-[#fff1bf]">
                <AlertDialogHeader>
                    <AlertDialogTitle className="text-[#403315]">
                        {title}
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-[#71603b]">
                        {description}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={busy}>
                        Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                        disabled={busy}
                        onClick={onConfirm}
                        className="bg-gradient-to-r from-[#f4c542] to-[#ffe9a3] text-[#403315] hover:brightness-95"
                    >
                        {action}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
