const BASE_URL = "http://localhost:9000/api/v1";

export interface Folder {
  id: string;
  mailboxId: string;
  name: string;
  type: string;
  messageCount: number;
  unreadCount: number;
  parentId: string | null;
  sortOrder: string;
  createdAt: string;
}

export interface FoldersResponse {
  success: boolean;
  data: Folder[];
  meta: {};
  requestId: string;
}

export interface ApiMessageFlags {
  id: string;
  messageId: string;
  seen: boolean;
  starred: boolean;
  important: boolean;
  answered: boolean;
  forwarded: boolean;
  draft: boolean;
}

export interface ApiMessage {
  id: string;
  threadId: string;
  folderId: string;
  senderName: string;
  senderAddress: string;
  subject: string;
  preview: string;
  receivedAt: string;
  size: number;
  flags: ApiMessageFlags;
  hasAttachments: boolean;
}

export interface MessagesResponse {
  success: boolean;
  data: {
    messages: ApiMessage[];
  };
  meta: {
    hasMore: boolean;
    nextCursor: string | null;
  };
  requestId: string;
}

export interface FetchMessagesParams {
  folder?: string;
  cursor?: string;
  limit?: number;
  unread?: boolean;
  starred?: boolean;
  hasAttachments?: boolean;
}

export async function fetchFolders(accessToken: string): Promise<FoldersResponse> {
  const url = `${BASE_URL}/mail/folders`;
  console.log(`Fetching folders from: ${url}`);
  
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}`,
      },
    });

    console.log(`Folders response status: ${response.status} ${response.statusText}`);

    if (!response.ok) {
      let errorMessage = `Failed to fetch folders: ${response.statusText}`;
      try {
        const errorData = await response.json();
        console.log('Error response data:', errorData);
        if (errorData.message) {
          errorMessage = errorData.message;
        }
      } catch (e) {
        console.log('Could not parse error response:', e);
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    console.log('Folders fetched successfully:', data);
    return data;
  } catch (error: any) {
    console.error('Fetch folders error details:', error);
    
    if (error instanceof TypeError && error.message === "Failed to fetch") {
      throw new Error(`Network error: Unable to connect to ${BASE_URL}. Possible causes: CORS issue, wrong port, or server not accepting connections.`);
    }
    
    throw error;
  }
}

export async function fetchMessages(accessToken: string, params: FetchMessagesParams = {}): Promise<MessagesResponse> {
  const url = new URL(`${BASE_URL}/mail/messages`);
  
  // Add query parameters
  if (params.folder) url.searchParams.append('folder', params.folder);
  if (params.cursor) url.searchParams.append('cursor', params.cursor);
  if (params.limit) url.searchParams.append('limit', params.limit.toString());
  if (params.unread !== undefined) url.searchParams.append('unread', params.unread.toString());
  if (params.starred !== undefined) url.searchParams.append('starred', params.starred.toString());
  if (params.hasAttachments !== undefined) url.searchParams.append('hasAttachments', params.hasAttachments.toString());
  
  console.log(`Fetching messages from: ${url.toString()}`);
  
  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}`,
      },
    });

    console.log(`Messages response status: ${response.status} ${response.statusText}`);

    if (!response.ok) {
      let errorMessage = `Failed to fetch messages: ${response.statusText}`;
      try {
        const errorData = await response.json();
        console.log('Error response data:', errorData);
        if (errorData.message) {
          errorMessage = errorData.message;
        }
      } catch (e) {
        console.log('Could not parse error response:', e);
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    console.log('Messages fetched successfully:', data);
    return data;
  } catch (error: any) {
    console.error('Fetch messages error details:', error);
    
    if (error instanceof TypeError && error.message === "Failed to fetch") {
      throw new Error(`Network error: Unable to connect to ${BASE_URL}. Possible causes: CORS issue, wrong port, or server not accepting connections.`);
    }
    
    throw error;
  }
}
