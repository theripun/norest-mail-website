import { useState, useEffect, useCallback, useMemo } from 'react';
import { Email, MOCK_EMAILS, MOCK_DRAFTS, MOCK_SENT, MOCK_SCHEDULED, MOCK_ARCHIVE, MOCK_NEWSLETTERS, MOCK_NOTIFICATIONS } from '../data/mockData';
import { useMail } from '../context/MailContext';

export function useMessages(folderKey: string) {
  const { folders, refreshFolders } = useMail();
  const [messages, setMessages] = useState<Email[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Get mock data based on folder key
  const getMockDataForFolder = useCallback((key: string): Email[] => {
    switch (key.toLowerCase()) {
      case 'inbox':
        return MOCK_EMAILS;
      case 'drafts':
        return MOCK_DRAFTS;
      case 'sent':
        return MOCK_SENT;
      case 'scheduled':
        return MOCK_SCHEDULED;
      case 'archive':
        return MOCK_ARCHIVE;
      case 'newsletter':
        return MOCK_NEWSLETTERS;
      case 'notifications':
        return MOCK_NOTIFICATIONS;
      default:
        return MOCK_EMAILS;
    }
  }, []);

  const fetchMessages = useCallback(async () => {
    setIsLoading(true);
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));
      const mockData = getMockDataForFolder(folderKey);
      setMessages(mockData);
    } catch (err) {
      console.error("Failed to fetch messages for folder " + folderKey, err);
    } finally {
      setIsLoading(false);
    }
  }, [folderKey, getMockDataForFolder]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const markAsRead = async (ids: string[]) => {
    // Optimistic update
    setMessages(prev => prev.map(m => ids.includes(m.id) ? { ...m, isUnread: false } : m));
    try {
      // Mock implementation - no API call
      refreshFolders(); // Update unread count in sidebar
    } catch (err) {
      console.error("Failed to mark as read", err);
      fetchMessages(); // Revert on failure
    }
  };

  const markAsUnread = async (ids: string[]) => {
    setMessages(prev => prev.map(m => ids.includes(m.id) ? { ...m, isUnread: true } : m));
    try {
      // Mock implementation - no API call
      refreshFolders();
    } catch (err) {
      console.error("Failed to mark as unread", err);
      fetchMessages();
    }
  };

  const archiveMessages = async (ids: string[]) => {
    // Optimistically remove from current view if we are not in archive
    if (folderKey !== 'archive') {
      setMessages(prev => prev.filter(m => !ids.includes(m.id)));
    }
    try {
      // Mock implementation - no API call
      refreshFolders();
    } catch (err) {
      console.error("Failed to archive messages", err);
      fetchMessages();
    }
  };

  const trashMessages = async (ids: string[]) => {
    if (folderKey !== 'trash') {
      setMessages(prev => prev.filter(m => !ids.includes(m.id)));
    }
    try {
      // Mock implementation - no API call
      refreshFolders();
    } catch (err) {
      console.error("Failed to trash messages", err);
      fetchMessages();
    }
  };

  const starMessages = async (ids: string[]) => {
    setMessages(prev => prev.map(m => ids.includes(m.id) ? { ...m, isStarred: true } : m));
    try {
      // Mock implementation - no API call
    } catch (err) {
      console.error("Failed to star messages", err);
      fetchMessages();
    }
  };

  return {
    messages,
    isLoading,
    markAsRead,
    markAsUnread,
    archiveMessages,
    trashMessages,
    starMessages,
    fetchMessages
  };
}
