import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Bell, Check, ChevronRight, ArrowLeft } from "lucide-react";

interface Notification {
  idx: number;
  member_idx: number;
  title: string;
  body: string;
  is_read: string;
  created_at: string;
}

export default function UsrNotifications() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);

  const { data: notifications = [], isLoading } = useQuery<Notification[]>({
    queryKey: ["notifications", user?.idx],
    queryFn: async () => {
      if (!user?.idx) return [];
      const res = await fetch(`/api/notifications/${user.idx}`);
      if (!res.ok) throw new Error("알림 조회 실패");
      return res.json();
    },
    enabled: !!user?.idx,
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (idx: number) => {
      const res = await fetch(`/api/notifications/${idx}/read`, {
        method: "PATCH",
      });
      if (!res.ok) throw new Error("읽음 처리 실패");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications", user?.idx] });
    },
  });

  const handleNotificationClick = (notification: Notification) => {
    setSelectedNotification(notification);
    if (notification.is_read === "N") {
      markAsReadMutation.mutate(notification.idx);
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return format(date, "yy.MM.dd HH:mm", { locale: ko });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3">
        <button
          onClick={() => setLocation("/usr/job-staff")}
          data-testid="back-button"
          className="p-1 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="text-lg font-semibold text-gray-900">알림정보</h1>
      </header>
      
      <main className="flex-1 overflow-y-auto bg-gray-50">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-gray-500">로딩 중...</div>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Bell className="w-12 h-12 text-gray-300 mb-4" />
            <div className="text-gray-500">알림이 없습니다</div>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 bg-white">
            {notifications.map((notification) => (
              <button
                key={notification.idx}
                onClick={() => handleNotificationClick(notification)}
                data-testid={`notification-item-${notification.idx}`}
                className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors ${
                  notification.is_read === "N" ? "bg-blue-50" : "bg-white"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    {notification.is_read === "N" ? (
                      <div className="w-2 h-2 bg-blue-500 rounded-full" />
                    ) : (
                      <Check className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        className={`text-sm truncate ${
                          notification.is_read === "N" ? "font-semibold text-gray-900" : "font-medium text-gray-700"
                        }`}
                      >
                        {notification.title}
                      </h3>
                      <span className="text-xs text-gray-400 flex-shrink-0">
                        {formatDate(notification.created_at)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 truncate mt-0.5">{notification.body}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0 mt-1" />
                </div>
              </button>
            ))}
          </div>
        )}

        {selectedNotification && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedNotification(null)}
          >
            <div
              className="bg-white rounded-lg w-full max-w-md max-h-[80vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">{selectedNotification.title}</h2>
                  <span className="text-xs text-gray-400">
                    {formatDate(selectedNotification.created_at)}
                  </span>
                </div>
              </div>
              <div className="p-4 overflow-y-auto max-h-[60vh]">
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{selectedNotification.body}</p>
              </div>
              <div className="p-4 border-t border-gray-200">
                <button
                  onClick={() => setSelectedNotification(null)}
                  data-testid="close-notification-modal"
                  className="w-full py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors"
                >
                  닫기
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
