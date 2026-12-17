import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useAuthStore } from "../store/authStore";
import { useDashboardStore } from "../store/dashboardStore";
import { useMessagingStore } from "../store/messagingStore";
import { socketManager } from "../utils/socketManager";
import { SOCKET_EVENTS } from "../constants/messagingConstants";
import { NOTIFICATION_CATEGORIES } from "../utils/notificationMapper";

export const isNotificationForCurrentUser = (payload, currentUserId) => {
  if (!currentUserId) return false;
  const raw = payload?.notification ?? payload;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false;

  const recipientId =
    raw.user_id ?? raw.userId ?? payload?.user_id ?? payload?.userId ?? null;
  if (
    recipientId !== null &&
    recipientId !== undefined &&
    String(recipientId) !== String(currentUserId)
  ) {
    return false;
  }
  return true;
};

export const isViewingActiveMessageThread = ({
  threadId,
  activePathname,
  activeDashboardTab,
  activeThreadId,
}) => {
  if (!threadId || !activeThreadId) return false;
  if (String(threadId) !== String(activeThreadId)) return false;

  const onEmployerChat =
    activePathname === "/employer/dashboard" && activeDashboardTab === "messages";
  const onProfessionalChat =
    activePathname === "/professional/dashboard" && activeDashboardTab === "chat";

  return onEmployerChat || onProfessionalChat;
};

export const shouldSuppressRealtimeToast = ({
  notification,
  wasDuplicate,
  activePathname,
  activeDashboardTab,
  activeThreadId,
}) => {
  if (!notification || notification.isRead || wasDuplicate) return true;

  if (
    notification.type === "new_message" &&
    isViewingActiveMessageThread({
      threadId: notification.data?.threadId,
      activePathname,
      activeDashboardTab,
      activeThreadId,
    })
  ) {
    return true;
  }

  return false;
};

export const useNotificationRealtime = () => {
  const location = useLocation();
  const pathnameRef = useRef(location.pathname);
  const previousUserIdRef = useRef(null);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const token = useAuthStore((state) => state.token);
  const userId = useAuthStore((state) => state.user?.id ?? state.user?.userId ?? null);
  const userRole = useAuthStore((state) => state.user?.role ?? null);

  useEffect(() => {
    pathnameRef.current = location.pathname;
  }, [location.pathname]);

  useEffect(() => {
    if (!isAuthenticated || !userId) {
      if (previousUserIdRef.current !== null) {
        useDashboardStore.getState().clearNotifications();
        previousUserIdRef.current = null;
      }
      return undefined;
    }

    const activeUserId = String(userId);
    if (previousUserIdRef.current && previousUserIdRef.current !== activeUserId) {
      useDashboardStore.getState().clearNotifications();
      useMessagingStore.getState().reset();
    }
    previousUserIdRef.current = activeUserId;

    useDashboardStore
      .getState()
      .fetchNotifications({ filter: "all", limit: 30, role: userRole })
      .catch(() => {});

    if (userRole && userRole !== "admin") {
      useMessagingStore.getState().loadThreads(userId);
    }

    const socket = socketManager.connect(token);
    const hasConnectedOnce = { current: Boolean(socket?.connected) };

    const handleConnect = () => {
      const latestAuth = useAuthStore.getState();
      const latestUserId = latestAuth.user?.id ?? latestAuth.user?.userId ?? null;
      if (!latestAuth.isAuthenticated || String(latestUserId || "") !== activeUserId) {
        return;
      }

      if (hasConnectedOnce.current) {
        useDashboardStore
          .getState()
          .fetchNotifications({
            filter: "all",
            limit: 30,
            role: latestAuth.user?.role ?? userRole,
            silent: true,
          })
          .catch(() => {});
        if ((latestAuth.user?.role ?? userRole) !== "admin") {
          useMessagingStore.getState().loadThreads(latestUserId);
        }
      } else {
        hasConnectedOnce.current = true;
      }
    };

    const handleNotificationNew = (payload) => {
      const latestAuth = useAuthStore.getState();
      const latestUser = latestAuth.user;
      const latestUserId = latestUser?.id ?? latestUser?.userId ?? null;

      if (
        !latestAuth.isAuthenticated ||
        String(latestUserId || "") !== activeUserId ||
        !isNotificationForCurrentUser(payload, latestUserId)
      ) {
        return;
      }

      const rawNotification = payload?.notification ?? payload;
      const role = latestUser?.role ?? userRole;
      const { notification, wasDuplicate } = useDashboardStore
        .getState()
        .applyRealtimeNotification(rawNotification, { role });

      if (!notification) return;

      const dashboardState = useDashboardStore.getState();
      const messagingState = useMessagingStore.getState();
      const activePathname = pathnameRef.current;

      const viewingSameThread = isViewingActiveMessageThread({
        threadId: notification.data?.threadId,
        activePathname,
        activeDashboardTab: dashboardState.activeTab,
        activeThreadId: messagingState.activeThreadId,
      });

      if (
        notification.category === NOTIFICATION_CATEGORIES.MESSAGES &&
        role !== "admin" &&
        (!viewingSameThread || notification.type !== "new_message")
      ) {
        messagingState.loadThreads(latestUserId);
      }

      const suppressToast = shouldSuppressRealtimeToast({
        notification,
        wasDuplicate,
        activePathname,
        activeDashboardTab: dashboardState.activeTab,
        activeThreadId: messagingState.activeThreadId,
      });

      if (!suppressToast) {
        const toastKey = `notif-${notification.id}-${notification.data?.messageCount ?? ""}`;
        const summary = notification.body
          ? `${notification.title} — ${notification.body}`
          : notification.title;
        toast(summary, { id: toastKey });
      }
    };

    socket?.on("connect", handleConnect);
    socket?.on(SOCKET_EVENTS.NOTIFICATION_NEW, handleNotificationNew);

    return () => {
      socket?.off("connect", handleConnect);
      socket?.off(SOCKET_EVENTS.NOTIFICATION_NEW, handleNotificationNew);
    };
  }, [isAuthenticated, token, userId, userRole]);
};
