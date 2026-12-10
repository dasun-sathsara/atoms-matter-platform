"use client";

import * as Dialog from "@radix-ui/react-dialog";
import IconX from "@tabler/icons-react/icons/IconX";
import { type ReactNode, useRef } from "react";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/icon";

export function Overlay({
  open,
  onOpenChange,
  title,
  description,
  children,
  drawer = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  drawer?: boolean;
}) {
  const opener = useRef<HTMLElement | null>(null);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay data-slot="dialog-overlay" className="overlay" />
        <Dialog.Content
          data-slot={drawer ? "sheet-content" : "dialog-content"}
          className={drawer ? "dialog drawer" : "dialog"}
          onOpenAutoFocus={() => {
            opener.current =
              document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (opener.current?.isConnected) opener.current.focus();
            else
              document.querySelector<HTMLElement>(".profile-button")?.focus();
          }}
        >
          <header className="section-head">
            <div>
              <Dialog.Title>{title}</Dialog.Title>
              {description && (
                <Dialog.Description className="muted">
                  {description}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close asChild>
              <Button variant="icon" aria-label="Close dialog">
                <AppIcon glyph={IconX} size="feature" />
              </Button>
            </Dialog.Close>
          </header>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
