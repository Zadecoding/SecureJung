"use client";

import { Toaster } from "sonner";
import type { ReactNode } from "react";

import { AppThemeProvider } from "@/components/theme-provider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AppThemeProvider>
      {children}
      <Toaster
        richColors
        theme="dark"
        position="top-right"
        toastOptions={{
          classNames: {
            toast:
              "border border-white/10 bg-slate-950/90 text-slate-50 backdrop-blur-xl",
          },
        }}
      />
    </AppThemeProvider>
  );
}

