import Button from "@/components/ui/Button";

function ChangePasswordButton({ isPending }: Readonly<{ isPending?: boolean }>) {
    return (
        <div className="mb-2 mt-2">
            <Button type="submit" size="lg" isLoading={isPending} className="w-full">
                {isPending ? "Submitting..." : "Change Password"}
            </Button>
        </div>
    );
}

export default ChangePasswordButton;
