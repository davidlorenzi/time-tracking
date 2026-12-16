import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Offline",
};

export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-2 px-4 text-center">
      <h1 className="text-lg font-semibold tracking-tight">You are offline</h1>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        DL Cons Time Tracker needs a connection. Reconnect and try again.
      </p>
    </main>
  );
}
