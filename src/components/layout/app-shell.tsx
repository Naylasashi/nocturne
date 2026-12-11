import type { ReactNode } from "react";
import { Navbar, type ShellUser } from "@/components/layout/navbar";
import { ScrollReset } from "@/components/layout/scroll-reset";
import { ToastHost } from "@/components/layout/toast-host";

export function AppShell({
  user,
  children,
}: {
  user: ShellUser;
  children: ReactNode;
}) {
  return (
    <div className="relative min-h-dvh overflow-x-clip bg-canvas">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(circle at 80% 6%, rgba(169,188,196,0.22), transparent 28%), radial-gradient(circle at 12% 88%, rgba(200,211,204,0.28), transparent 30%)",
        }}
      />
      <ScrollReset />
      <Navbar user={user} />
      <main className="relative z-10 min-h-dvh">
        <div className="mx-auto w-full max-w-none px-4 pb-16 pt-[104px] sm:px-6 sm:pb-20 sm:pt-[112px] lg:px-8 lg:pb-14 lg:pt-[120px] xl:px-10">
          {children}
        </div>
      </main>
      <ToastHost />
    </div>
  );
}
