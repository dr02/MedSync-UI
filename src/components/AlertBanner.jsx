import { useEffect } from "react";

const AlertBanner = ({alert, onClose}) => {
  useEffect(() => {
    if (!alert || alert.type !== "success") return;
    const timer = setTimeout(() => {
      onClose();
    }, 5000);

    return () => clearTimeout(timer);
  }, [alert]);

  if (!alert || !alert.message) return null;
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border px-4 py-3 mb-6 text-sm shadow-xs">
      <div>
        <strong className={alert.type === "conflict" ? "bg-amber-50 border-amber-300 text-amber-800" : alert.type === 'error' ? "bg-rose-50 border-rose-300 text-rose-800" : "bg-emerald-50 border-emerald-300 text-emerald-800"}>
          {alert.type === "conflict"
            ? "Conflict: "
            : alert.type === "error"
              ? "Error: "
              : "Success: "}
        </strong>
        <span>{alert.message}</span>
        {alert.traceId && <span>(TraceId: {alert.traceId})</span>}
      </div>
      <button type="button" onClick={onClose} className="text-lg font-bold leading-none opacity-60 hover:opacity-100 cursor-pointer">X</button>
    </div>
  );
};

export default AlertBanner;
