"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { notify } from "@/lib/client";
import { buttonClass } from "@/lib/styles";
import { cn } from "@/lib/utils";
import type { ActionResult } from "@/types/actions";

export function DeleteActionButton({
  action,
  title,
  description,
  label = "Hapus",
  confirmLabel = "Hapus",
  redirectTo,
  iconOnly = false,
  className,
}: {
  action: () => Promise<ActionResult>;
  title: string;
  description: string;
  label?: string;
  confirmLabel?: string;
  redirectTo?: string;
  iconOnly?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function performDelete() {
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        notify(result.error, "error");
        setOpen(false);
        return;
      }

      setOpen(false);
      notify(result.message, "success");

      if (redirectTo) {
        router.push(redirectTo);
      }
      router.refresh();
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={iconOnly ? label : undefined}
        className={cn(
          buttonClass("danger", iconOnly ? "sm" : "md"),
          iconOnly && "h-9 w-9 px-0",
          className,
        )}
      >
        <Trash2 className="h-3.5 w-3.5" />
        {iconOnly ? null : label}
      </button>
      <ConfirmDialog
        open={open}
        title={title}
        description={description}
        confirmLabel={confirmLabel}
        pending={pending}
        onConfirm={performDelete}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
