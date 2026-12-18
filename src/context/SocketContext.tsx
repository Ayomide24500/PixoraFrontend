import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { io, Socket } from "socket.io-client";
import {
  notificationList,
  notificationMarkRead,
  notificationMarkAllRead,
} from "@/api";
import { useAuth } from "./AuthContext";
import type { MessageItem, NotificationItem } from "@/types";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:8080";

interface SocketContextValue {
  socket: Socket | null;
  notifications: NotificationItem[];
  unreadCount: number;
  lastMessage: MessageItem | null;
  bookingTick: number;
  refreshNotifications: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
}

const SocketContext = createContext<SocketContextValue | undefined>(undefined);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [lastMessage, setLastMessage] = useState<MessageItem | null>(null);
  const [bookingTick, setBookingTick] = useState<number>(0);

  const refreshNotifications = useCallback(async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    try {
      const res = await notificationList();
      if (res instanceof Error) throw res;
      setNotifications(res.data.notifications);
      setUnreadCount(res.data.unreadCount);
    } catch {
      // ignore initial auth race
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refreshNotifications();
  }, [refreshNotifications, user?._id]);

  useEffect(() => {
    if (!isAuthenticated) {
      setSocket((prev) => {
        prev?.disconnect();
        return null;
      });
      return;
    }

    const instance = io(SOCKET_URL, {
      withCredentials: true,
      transports: ["websocket", "polling"],
    });

    instance.on("notification:new", (notif: NotificationItem) => {
      setNotifications((prev) => [notif, ...prev]);
      setUnreadCount((c) => c + 1);
    });

    instance.on("message:new", (msg: MessageItem) => {
      setLastMessage(msg);
    });

    instance.on("booking:updated", () => {
      setBookingTick((t) => t + 1);
    });

    setSocket(instance);

    return () => {
      instance.disconnect();
    };
  }, [isAuthenticated, user?._id]);

  const markRead = async (id: string) => {
    const apiResult1 = await notificationMarkRead(id);
    if (apiResult1 instanceof Error) throw apiResult1;
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)),
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const markAllRead = async () => {
    const apiResult2 = await notificationMarkAllRead();
    if (apiResult2 instanceof Error) throw apiResult2;
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        notifications,
        unreadCount,
        lastMessage,
        bookingTick,
        refreshNotifications,
        markRead,
        markAllRead,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = (): SocketContextValue => {
  const ctx = useContext(SocketContext);
  if (!ctx) {
    throw new Error("useSocket must be used inside a SocketProvider");
  }
  return ctx;
};
