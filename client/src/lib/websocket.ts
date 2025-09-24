import { useEffect, useRef, useState } from "react";

export interface WebSocketMessage {
  type: string;
  payload: any;
  userId?: string;
  timestamp: number;
}

export function useWebSocket() {
  const ws = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    const connect = () => {
      try {
        ws.current = new WebSocket(wsUrl);

        ws.current.onopen = () => {
          console.log("WebSocket connected");
          setIsConnected(true);
        };

        ws.current.onclose = () => {
          console.log("WebSocket disconnected");
          setIsConnected(false);
          
          // Attempt to reconnect after 3 seconds
          setTimeout(connect, 3000);
        };

        ws.current.onerror = (error) => {
          console.error("WebSocket error:", error);
          setIsConnected(false);
        };

        ws.current.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data);
            setLastMessage(message);
          } catch (error) {
            console.error("Failed to parse WebSocket message:", error);
          }
        };
      } catch (error) {
        console.error("Failed to create WebSocket connection:", error);
        setTimeout(connect, 3000);
      }
    };

    connect();

    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);

  const sendMessage = (type: string, payload: any) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      const message: WebSocketMessage = {
        type,
        payload,
        timestamp: Date.now(),
      };
      ws.current.send(JSON.stringify(message));
    }
  };

  return {
    isConnected,
    lastMessage,
    sendMessage,
  };
}

// Hook for block editor collaboration
export function useBlockCollaboration(pageId: string) {
  const { isConnected, lastMessage, sendMessage } = useWebSocket();

  const broadcastBlockChange = (blockId: string, content: any) => {
    sendMessage("block_changed", {
      pageId,
      blockId,
      content,
    });
  };

  const broadcastBlockCreated = (block: any) => {
    sendMessage("block_created", {
      pageId,
      block,
    });
  };

  const broadcastBlockDeleted = (blockId: string) => {
    sendMessage("block_deleted", {
      pageId,
      blockId,
    });
  };

  const broadcastUserCursor = (blockId: string, position: number) => {
    sendMessage("user_cursor", {
      pageId,
      blockId,
      position,
    });
  };

  return {
    isConnected,
    lastMessage,
    broadcastBlockChange,
    broadcastBlockCreated,
    broadcastBlockDeleted,
    broadcastUserCursor,
  };
}

// Hook for Kanban board collaboration
export function useKanbanCollaboration(boardId: string) {
  const { isConnected, lastMessage, sendMessage } = useWebSocket();

  const broadcastCardMoved = (cardId: string, newListId: string, newPosition: number) => {
    sendMessage("card_moved", {
      boardId,
      cardId,
      newListId,
      newPosition,
    });
  };

  const broadcastCardUpdated = (cardId: string, updates: any) => {
    sendMessage("card_updated", {
      boardId,
      cardId,
      updates,
    });
  };

  const broadcastCardCreated = (card: any) => {
    sendMessage("card_created", {
      boardId,
      card,
    });
  };

  const broadcastListCreated = (list: any) => {
    sendMessage("list_created", {
      boardId,
      list,
    });
  };

  return {
    isConnected,
    lastMessage,
    broadcastCardMoved,
    broadcastCardUpdated,
    broadcastCardCreated,
    broadcastListCreated,
  };
}
