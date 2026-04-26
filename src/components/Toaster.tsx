import { useEffect, useState } from "react";

type Toast = {
  id: number;
  type: "success" | "error" | "info";
  message: string;
};

const typeToClasses: Record<Toast["type"], string> = {
  success: "bg-green-600",
  error: "bg-red-600",
  info: "bg-blue-600",
};

export default function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    let counter = 0;
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail as {
        type: Toast["type"];
        message: string;
      };
      const id = ++counter;
      setToasts((prev) => [
        ...prev,
        { id, type: detail.type, message: detail.message },
      ]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3000);
    };
    window.addEventListener("app-toast", handler as EventListener);
    return () =>
      window.removeEventListener("app-toast", handler as EventListener);
  }, []);

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`text-white px-4 py-2 rounded shadow ${
            typeToClasses[t.type]
          }`}
          role="status"
          aria-live="polite"
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
