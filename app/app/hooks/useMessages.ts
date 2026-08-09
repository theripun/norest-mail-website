import { useState, useEffect, useCallback, useMemo } from 'react';
import { Email } from '../data/mockData';
import { useMail } from '../context/MailContext';
import { fetchMessages, ApiMessage } from '@/lib/mail_api';
import { getAccessToken } from '@/lib/token_manager';

// Convert API message to Email format
const convertApiMessageToEmail = (apiMessage: ApiMessage): Email => {
  const receivedDate = new Date(apiMessage.receivedAt);
  const formattedDate = receivedDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return {
    id: apiMessage.id,
    senderName: apiMessage.senderName || apiMessage.senderAddress.split('@')[0],
    senderEmail: apiMessage.senderAddress,
    recipientEmail: '', // Not provided by API
    subject: apiMessage.subject,
    snippet: apiMessage.preview,
    body: apiMessage.preview, // API only provides preview, using as body for now
    date: formattedDate,
    isUnread: !apiMessage.flags.seen,
    isStarred: apiMessage.flags.starred,
    hasAttachment: apiMessage.hasAttachments,
    // Set defaults for fields not provided by API
    labels: [],
  };
};

export function useMessages(folderKey: string) {
  const { folders, refreshFolders } = useMail();
  const [messages, setMessages] = useState<Email[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState({
    hasMore: false,
    nextCursor: null as string | null,
    total: 0
  });

  const loadMessages = useCallback(async () => {
    setIsLoading(true);
    try {
      const accessToken = getAccessToken();
      if (!accessToken) {
        console.log('No access token available, setting empty messages');
        setMessages([]);
        setPagination({ hasMore: false, nextCursor: null, total: 0 });
        setIsLoading(false);
        return;
      }

      const response = await fetchMessages(accessToken, { 
        folder: folderKey,
        limit: 25
      });

      if (response.success && response.data) {
        const convertedMessages = response.data.messages.map(convertApiMessageToEmail);
        setMessages(convertedMessages);
        setPagination({
          hasMore: response.meta.hasMore,
          nextCursor: response.meta.nextCursor,
          total: convertedMessages.length
        });
      } else {
        console.log('API response unsuccessful, setting empty messages');
        setMessages([]);
        setPagination({ hasMore: false, nextCursor: null, total: 0 });
      }
    } catch (err) {
      console.error("Failed to fetch messages for folder " + folderKey, err);
      setMessages([]);
      setPagination({ hasMore: false, nextCursor: null, total: 0 });
    } finally {
      setIsLoading(false);
    }
  }, [folderKey]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const markAsRead = async (ids: string[]) => {
    // Optimistic update
    setMessages(prev => prev.map(m => ids.includes(m.id) ? { ...m, isUnread: false } : m));
    try {
      // TODO: Implement actual API call to mark as read
      refreshFolders(); // Update unread count in sidebar
    } catch (err) {
      console.error("Failed to mark as read", err);
      loadMessages(); // Revert on failure
    }
  };

  const markAsUnread = async (ids: string[]) => {
    setMessages(prev => prev.map(m => ids.includes(m.id) ? { ...m, isUnread: true } : m));
    try {
      // TODO: Implement actual API call to mark as unread
      refreshFolders();
    } catch (err) {
      console.error("Failed to mark as unread", err);
      loadMessages();
    }
  };

  const archiveMessages = async (ids: string[]) => {
    // Optimistically remove from current view if we are not in archive
    if (folderKey !== 'archive') {
      setMessages(prev => prev.filter(m => !ids.includes(m.id)));
    }
    try {
      // TODO: Implement actual API call to archive messages
      refreshFolders();
    } catch (err) {
      console.error("Failed to archive messages", err);
      loadMessages();
    }
  };

  const trashMessages = async (ids: string[]) => {
    if (folderKey !== 'trash') {
      setMessages(prev => prev.filter(m => !ids.includes(m.id)));
    }
    try {
      // TODO: Implement actual API call to trash messages
      refreshFolders();
    } catch (err) {
      console.error("Failed to trash messages", err);
      loadMessages();
    }
  };

  const starMessages = async (ids: string[]) => {
    setMessages(prev => prev.map(m => ids.includes(m.id) ? { ...m, isStarred: true } : m));
    try {
      // TODO: Implement actual API call to star messages
    } catch (err) {
      console.error("Failed to star messages", err);
      loadMessages();
    }
  };

  return {
    messages,
    isLoading,
    pagination,
    markAsRead,
    markAsUnread,
    archiveMessages,
    trashMessages,
    starMessages,
    fetchMessages: loadMessages
  };
}
