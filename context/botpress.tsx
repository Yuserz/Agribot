import { supabase } from "@/utils/supabase";
import type { User } from "@supabase/supabase-js";
import {
  BotpressMessage,
  BotpressSession,
  clearLocalSession,
  getMessages,
  initSession,
  pollForBotReply,
  resetConversation,
  sendMessage as apiSendMessage,
} from "@/utils/botpress";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useIsOnline } from "@/hooks/use-online";
import { useAuth } from "./auth";

export interface ChatMessage {
  id: string;
  text: string;
  sender: "bot" | "user";
  timestamp: Date;
  choices?: { label: string; value: string }[];
}

type BotpressContextType = {
  messages: ChatMessage[];
  isLoading: boolean;
  isInitializing: boolean;
  /** A chat session is open. False after a failed connection attempt. */
  isConnected: boolean;
  retryConnection: () => void;
  sendMessage: (text: string) => Promise<void>;
  pendingMessage: string;
  setPendingMessage: (text: string) => void;
  clearPendingMessage: () => void;
  startNewConversation: () => void;
};

const BotpressContext = createContext<BotpressContextType>({
  messages: [],
  isLoading: false,
  isInitializing: true,
  isConnected: false,
  retryConnection: () => {},
  sendMessage: async () => {},
  pendingMessage: "",
  setPendingMessage: () => {},
  clearPendingMessage: () => {},
  startNewConversation: () => {},
});

/**
 * The account keeps a reference to its chat (Botpress user + conversation) in
 * the Supabase user's metadata, so the same chat opens on any device.
 */
const ACCOUNT_CHAT_KEY = "botpress_chat";

function readAccountChatRef(user: User | null): BotpressSession | null {
  const ref = user?.user_metadata?.[ACCOUNT_CHAT_KEY];
  if (!ref?.userId || !ref?.userKey) return null;
  return { userId: ref.userId, userKey: ref.userKey, conversationId: ref.conversationId };
}

async function saveAccountChatRef(session: BotpressSession): Promise<void> {
  await supabase.auth.updateUser({ data: { [ACCOUNT_CHAT_KEY]: session } });
}

function sameChatRef(a: BotpressSession | null, b: BotpressSession): boolean {
  return !!a && a.userId === b.userId && a.userKey === b.userKey && a.conversationId === b.conversationId;
}

function toChatMessage(msg: BotpressMessage, userId: string): ChatMessage {
  const { payload } = msg;
  return {
    id: msg.id,
    text: payload.type === "text" || payload.type === "choice" ? payload.text : "",
    sender: msg.userId === userId ? "user" : "bot",
    timestamp: new Date(msg.createdAt),
    choices: payload.type === "choice" ? payload.options : undefined,
  };
}

export function BotpressProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id ?? null;
  const userRef = useRef(user);
  userRef.current = user;
  const previousUserIdRef = useRef<string | null | undefined>(undefined);
  const clearingRef = useRef<Promise<void>>(Promise.resolve());
  const freshConversationRef = useRef(false);
  const online = useIsOnline();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [pendingMessage, setPendingMessage] = useState("");
  const [sessionKey, setSessionKey] = useState(0);
  const sessionRef = useRef<BotpressSession | null>(null);

  const doSend = useCallback(
    async (session: BotpressSession, text: string, showUserBubble: boolean) => {
      if (showUserBubble) {
        setMessages((prev) => [
          ...prev,
          {
            id: "user-" + Date.now(),
            text,
            sender: "user",
            timestamp: new Date(),
          },
        ]);
      }
      setIsLoading(true);
      try {
        const sent = await apiSendMessage(session, text);
        const reply = await pollForBotReply(session, sent.createdAt);
        if (reply) {
          setMessages((prev) => [...prev, toChatMessage(reply, session.userId)]);
        }
      } catch {
        if (showUserBubble) {
          setMessages((prev) => [
            ...prev,
            {
              id: "err-" + Date.now(),
              text: "Something went wrong. Please try again.",
              sender: "bot",
              timestamp: new Date(),
            },
          ]);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  // React to who is using the app. Watching the id (not the user object) keeps
  // token refreshes and metadata saves from restarting the chat.
  useEffect(() => {
    if (authLoading) return;
    const previous = previousUserIdRef.current;
    previousUserIdRef.current = userId;
    if (previous === undefined || previous === userId) return;

    // Signed in, signed out, or switched accounts: start from that user's chat.
    sessionRef.current = null;
    setMessages([]);
    setIsConnected(false);
    setIsInitializing(true);
    if (previous) {
      // Logged out (or switched): don't leave the account's chat on this
      // device for the next person.
      clearingRef.current = clearLocalSession().catch(() => {});
    }
  }, [authLoading, userId]);

  useEffect(() => {
    // Chat works for everyone, guests included; it only needs a connection.
    // Offline: keep whatever is on screen and connect once back online.
    if (authLoading || !online || sessionRef.current) return;

    let cancelled = false;

    (async () => {
      setIsInitializing(true);
      try {
        await clearingRef.current;
        // Signed in: open the chat saved to the account. After "new
        // conversation", keep the Botpress user but start a new thread.
        const saved = userId ? readAccountChatRef(userRef.current) : null;
        const seed = saved && freshConversationRef.current
          ? { ...saved, conversationId: undefined }
          : saved;
        freshConversationRef.current = false;

        const session = await initSession(seed);
        if (cancelled) return;
        sessionRef.current = session;
        setIsConnected(true);

        // Save the reference to the account so this chat follows the user.
        // A guest's chat is adopted by the account they sign in to.
        if (userId && !sameChatRef(saved, session)) {
          saveAccountChatRef(session).catch(() => {});
        }

        const history = await getMessages(session);
        if (cancelled) return;

        // Strip the silent "hi" init ping from history so it never appears in the UI
        const visible = history.filter((m, i) => {
          if (m.userId !== session.userId) return true;
          const text = m.payload.type === "text" ? m.payload.text : "";
          const isFirstUserMsg = !history.slice(0, i).some((p) => p.userId === session.userId);
          return !(isFirstUserMsg && text.toLowerCase() === "hi");
        });

        if (visible.length > 0) {
          setMessages(visible.map((m) => toChatMessage(m, session.userId)));
        } else {
          await doSend(session, "hi", false);
        }
      } catch {
        // The chat screen offers a retry when isConnected stays false.
        if (!cancelled) setIsConnected(false);
      } finally {
        if (!cancelled) setIsInitializing(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, userId, online, doSend, sessionKey]);

  const retryConnection = useCallback(() => {
    sessionRef.current = null;
    setIsInitializing(true);
    setSessionKey((k) => k + 1);
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!sessionRef.current || isLoading) return;
      await doSend(sessionRef.current, text, true);
    },
    [isLoading, doSend],
  );

  const clearPendingMessage = useCallback(() => setPendingMessage(""), []);

  const startNewConversation = useCallback(() => {
    sessionRef.current = null;
    freshConversationRef.current = true;
    // Show "Connecting" rather than flashing the connection-error screen.
    setIsInitializing(true);
    setIsConnected(false);
    resetConversation().then(() => {
      setMessages([]);
      setSessionKey((k) => k + 1);
    });
  }, []);

  return (
    <BotpressContext.Provider
      value={{
        messages,
        isLoading,
        isInitializing,
        isConnected,
        retryConnection,
        sendMessage,
        pendingMessage,
        setPendingMessage,
        clearPendingMessage,
        startNewConversation,
      }}
    >
      {children}
    </BotpressContext.Provider>
  );
}

export const useBotpress = () => useContext(BotpressContext);
