"use client";

import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";
import { type ReactNode, useRef } from "react";
import { Button } from "@/components/ui/button";

export function Confirmation({
  open,
  onOpenChange,
  title,
  description,
  confirm,
  onConfirm,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirm: string;
  onConfirm: () => boolean | Promise<boolean>;
  children?: ReactNode;
}) {
  const opener = useRef<HTMLElement | null>(null);
  return (
    <AlertDialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialogPrimitive.Portal>
        <AlertDialogPrimitive.Overlay
          data-slot="alert-dialog-overlay"
          className="overlay"
        />
        <AlertDialogPrimitive.Content
          data-slot="alert-dialog-content"
          className="dialog"
          onOpenAutoFocus={() => {
            opener.current =
              document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            const target = opener.current;
            if (target?.isConnected && target !== document.body) target.focus();
            else
              document.querySelector<HTMLElement>(".profile-button")?.focus();
          }}
        >
          <div className="section-head">
            <div>
              <AlertDialogPrimitive.Title data-slot="alert-dialog-title">
                {title}
              </AlertDialogPrimitive.Title>
              <AlertDialogPrimitive.Description
                data-slot="alert-dialog-description"
                className="muted"
              >
                {description}
              </AlertDialogPrimitive.Description>
            </div>
          </div>
          <div className="actions">
            <AlertDialogPrimitive.Cancel asChild>
              <Button variant="secondary">Cancel</Button>
            </AlertDialogPrimitive.Cancel>
            {children}
            <AlertDialogPrimitive.Action asChild>
              <Button
                variant="destructive"
                onClick={async (event) => {
                  if (!(await onConfirm())) event.preventDefault();
                }}
              >
                {confirm}
              </Button>
            </AlertDialogPrimitive.Action>
          </div>
        </AlertDialogPrimitive.Content>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  );
}
