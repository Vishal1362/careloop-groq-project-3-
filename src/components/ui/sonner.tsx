import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      theme="light"
      position="top-right"
      richColors
      toastOptions={{
        classNames: {
          toast: "border-line bg-surface text-ink",
        },
      }}
    />
  );
}
