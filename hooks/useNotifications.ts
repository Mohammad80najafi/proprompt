'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSocket } from '@/contexts/SocketContext';

interface NotificationCounts {
  unreadMessages: number;
  pendingChangeRequests: number;
  uniqueUsersCount: number;
}

export function useNotifications() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [counts, setCounts] = useState<NotificationCounts>({
    unreadMessages: 0,
    pendingChangeRequests: 0,
    uniqueUsersCount: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchCounts = useCallback(async () => {
    if (!user) {
      setCounts({ unreadMessages: 0, pendingChangeRequests: 0, uniqueUsersCount: 0 });
      setLoading(false);
      return;
    }

    try {
      const [conversationsRes, changeRequestsRes] = await Promise.all([
        fetch('/api/chat'),
        fetch('/api/change-requests'),
      ]);

      let unreadMessages = 0;
      let pendingChangeRequests = 0;
      const uniqueUsers = new Set<string>();

      if (conversationsRes.ok) {
        const conversationsData = await conversationsRes.json();
        const conversations = conversationsData.conversations || [];
        unreadMessages = conversations.reduce(
          (acc: number, c: { unreadCount: number; user: { _id: string } }) => {
            if (c.unreadCount > 0) {
              uniqueUsers.add(c.user._id);
            }
            return acc + (c.unreadCount || 0);
          },
          0
        );
      }

      if (changeRequestsRes.ok) {
        const changeRequestsData = await changeRequestsRes.json();
        const pendingRequests = (changeRequestsData.changeRequests || []).filter(
          (r: { status: string }) => r.status === 'pending'
        );
        pendingChangeRequests = pendingRequests.length;
        pendingRequests.forEach((r: { requesterId: { _id: string } }) => {
          uniqueUsers.add(r.requesterId._id);
        });
      }

      setCounts({
        unreadMessages,
        pendingChangeRequests,
        uniqueUsersCount: uniqueUsers.size,
      });
    } catch (error) {
      console.error('Error fetching notification counts:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts]);

  // Listen for real-time updates via socket
  useEffect(() => {
    if (!socket || !user) return;

    const handleNewMessage = () => {
      fetchCounts();
    };

    const handleChangeRequest = () => {
      fetchCounts();
    };

    const handleMessageRead = () => {
      fetchCounts();
    };

    const handleChangeRequestResolved = () => {
      fetchCounts();
    };

    socket.on('message:new', handleNewMessage);
    socket.on('change-request:new', handleChangeRequest);
    socket.on('message:read', handleMessageRead);
    socket.on('change-request:resolved', handleChangeRequestResolved);

    return () => {
      socket.off('message:new', handleNewMessage);
      socket.off('change-request:new', handleChangeRequest);
      socket.off('message:read', handleMessageRead);
      socket.off('change-request:resolved', handleChangeRequestResolved);
    };
  }, [socket, user, fetchCounts]);

  // Refresh counts periodically
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(fetchCounts, 60000); // Every minute
    return () => clearInterval(interval);
  }, [user, fetchCounts]);

  const totalCount = counts.unreadMessages + counts.pendingChangeRequests;

  return {
    ...counts,
    totalCount,
    loading,
    refresh: fetchCounts,
  };
}
