"use client";

import React, { createContext, useContext, useState, useMemo } from 'react';
import {
  MOCK_EMAILS, Email,
  MOCK_DRAFTS, MOCK_SENT, MOCK_SCHEDULED,
  MOCK_ARCHIVE, MOCK_SPAM, MOCK_TRASH,
  MOCK_NEWSLETTERS, MOCK_NOTIFICATIONS, MOCK_SUBSCRIPTIONS
} from '../data/mockData';

type MailContextType = {
  emails: Email[];
  drafts: Email[];
  sent: Email[];
  scheduled: Email[];
  archive: Email[];
  spam: Email[];
  trash: Email[];
  newsletters: Email[];
  notifications: Email[];
  subscriptions: Email[];

  deleteEmail: (id: string) => void;
  toggleReadStatus: (id: string) => void;
  moveToTrash: (id: string) => void;
  restoreFromTrash: (id: string) => void;
  emptyTrash: () => void;
  unreadInboxCount: number;
};

const MailContext = createContext<MailContextType | undefined>(undefined);

export function MailProvider({ children }: { children: React.ReactNode }) {
  const [emails, setEmails] = useState<Email[]>(MOCK_EMAILS);
  const [drafts, setDrafts] = useState<Email[]>(MOCK_DRAFTS);
  const [sent, setSent] = useState<Email[]>(MOCK_SENT);
  const [scheduled, setScheduled] = useState<Email[]>(MOCK_SCHEDULED);
  const [archive, setArchive] = useState<Email[]>(MOCK_ARCHIVE);
  const [spam, setSpam] = useState<Email[]>(MOCK_SPAM);
  const [trash, setTrash] = useState<Email[]>(MOCK_TRASH);
  const [newsletters, setNewsletters] = useState<Email[]>(MOCK_NEWSLETTERS);
  const [notifications, setNotifications] = useState<Email[]>(MOCK_NOTIFICATIONS);
  const [subscriptions, setSubscriptions] = useState<Email[]>(MOCK_SUBSCRIPTIONS);

  const deleteEmail = (id: string) => {
    setEmails(prev => prev.filter(e => e.id !== id));
  };

  const toggleReadStatus = (id: string) => {
    setEmails(prev => prev.map(e => e.id === id ? { ...e, isUnread: !e.isUnread } : e));
  };

  const moveToTrash = (id: string) => {
    // Basic mock implementation
    const emailToMove = emails.find(e => e.id === id);
    if (emailToMove) {
      setEmails(prev => prev.filter(e => e.id !== id));
      setTrash(prev => [{ ...emailToMove, deletionDate: new Date().toISOString() }, ...prev]);
    }
  };

  const restoreFromTrash = (id: string) => {
    const emailToRestore = trash.find(e => e.id === id);
    if (emailToRestore) {
      setTrash(prev => prev.filter(e => e.id !== id));
      setEmails(prev => [emailToRestore, ...prev]);
    }
  };

  const emptyTrash = () => setTrash([]);

  const unreadInboxCount = useMemo(() => {
    return emails.filter(e => e.isUnread).length;
  }, [emails]);

  return (
    <MailContext.Provider value={{
      emails, drafts, sent, scheduled, archive, spam, trash, newsletters, notifications, subscriptions,
      deleteEmail, toggleReadStatus, moveToTrash, restoreFromTrash, emptyTrash, unreadInboxCount
    }}>
      {children}
    </MailContext.Provider>
  );
}

export function useMail() {
  const context = useContext(MailContext);
  if (context === undefined) {
    throw new Error('useMail must be used within a MailProvider');
  }
  return context;
}
