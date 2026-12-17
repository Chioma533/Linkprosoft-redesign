import { FiCheckCircle } from "react-icons/fi";

const NotificationCard = ({ notification, onClick }) => {
  const isUnread = Boolean(notification?.unread ?? !notification?.isRead);
  return (
    <button
      type="button"
      onClick={() => onClick?.(notification)}
      className="w-full text-left bg-white p-3 rounded-[12px] border border-gray-100 hover:border-[#016EA6]/30 flex items-start justify-between gap-3 transition-colors cursor-pointer group"
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-11 h-11 bg-[#016EA6] text-white rounded-full flex items-center justify-center shrink-0 mt-0.5">
          <FiCheckCircle className="w-5 h-5" />
        </div>

        <div className="min-w-0">
          <h4 className="text-sm font-bold text-gray-800 leading-snug truncate">
            {notification.title}
          </h4>

          <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">
            {notification.body}
          </p>
        </div>
      </div>

      {isUnread && (
        <span className="w-3 h-3 bg-[#016EA6] rounded-full shrink-0 mt-2" />
      )}
    </button>
  );
};

export default NotificationCard;
