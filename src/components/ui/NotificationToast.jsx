import React from "react";
import { Bell } from "lucide-react";

const NotificationToast = ({ notification, visible = true, onView, onDismiss }) => {
  const title = notification?.title || "New notification";
  const body = notification?.body || "";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-auto flex w-full max-w-[440px] items-center gap-3.5 rounded-2xl border border-gray-100 bg-white px-4 py-3.5 shadow-[0_10px_30px_rgba(15,23,42,0.08)] transition-all duration-200 ${
        visible ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"
      }`}
    >
      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EBF4FA]">
        <Bell className="h-6 w-6 fill-amber-400 text-amber-500" />
        <span
          aria-hidden="true"
          className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-[#1D9BF0] ring-2 ring-[#EBF4FA]"
        />
      </div>

      <button
        type="button"
        onClick={onView}
        className="min-w-0 flex-1 text-left cursor-pointer focus:outline-none"
      >
        <p className="truncate text-[15px] font-medium leading-snug text-gray-900">
          {title}
        </p>
        {body && (
          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-gray-500">
            {body}
          </p>
        )}
      </button>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => {
            onView?.();
            onDismiss?.();
          }}
          className="rounded-full bg-[#EBF4FA] px-5 py-2.5 text-xs font-semibold text-[#016EA6] transition-colors hover:bg-[#DCEBF5] cursor-pointer"
        >
          View
        </button>
      </div>
    </div>
  );
};

export default NotificationToast;
