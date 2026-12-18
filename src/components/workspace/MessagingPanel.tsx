import React, { useEffect, useRef, useState } from "react";
import { MessageSquare, Send, ShieldAlert } from "lucide-react";
import { useSnackbar } from "notistack";
import {
  messagingGetMessages,
  messagingListConversations,
  messagingSendMessage,
} from "@/api";
import { getApiErrorMessage } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { useSocket } from "@/context/SocketContext";
import type { ConversationItem, MessageItem } from "@/types";

interface MessagingPanelProps {
  initialConversationId?: string | null;
}

const MessagingPanel: React.FC<MessagingPanelProps> = ({
  initialConversationId,
}) => {
  const { user } = useAuth();
  const { socket, lastMessage } = useSocket();
  const { enqueueSnackbar } = useSnackbar();

  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialConversationId || null,
  );
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [draft, setDraft] = useState("");
  const [safetyNotice, setSafetyNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialConversationId) {
      setSelectedId(initialConversationId);
    }
  }, [initialConversationId]);

  const loadConversations = async () => {
    try {
      const res = await messagingListConversations();
      if (res instanceof Error) throw res;
      setConversations(res.data);
      if (!selectedId && res.data.length > 0) {
        setSelectedId(res.data[0]._id);
      }
    } catch (err) {
      enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadConversations();
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      return;
    }

    socket?.emit("conversation:join", selectedId);
    messagingGetMessages(selectedId)
      .then((res) => {
        if (res instanceof Error) throw res;
        if (res instanceof Error) throw res;
        setMessages(res.data);
      })
      .catch((err) => {
        enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
      });

    return () => {
      socket?.emit("conversation:leave", selectedId);
    };
  }, [selectedId, socket]);

  useEffect(() => {
    if (!lastMessage) return;
    if (lastMessage.conversationId === selectedId) {
      setMessages((prev) =>
        prev.some((m) => m._id === lastMessage._id)
          ? prev
          : [...prev, lastMessage],
      );
    }
    void loadConversations();
  }, [lastMessage]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !draft.trim()) return;
    const text = draft.trim();
    setDraft("");

    try {
      const res = await messagingSendMessage(selectedId, text);
      if (res instanceof Error) throw res;
      setMessages((prev) =>
        prev.some((m) => m._id === res.data.message._id)
          ? prev
          : [...prev, res.data.message],
      );
      setSafetyNotice(res.data.safetyNotice);
    } catch (err) {
      setDraft(text);
      enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
    }
  };

  const activeConvo = conversations.find((c) => c._id === selectedId);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-4 min-h-[520px]">
        {/* Conversation List */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#11120F] overflow-hidden flex flex-col">
          <div className="p-4 border-b border-white/[0.07] text-xs font-bold uppercase tracking-wider text-gray-400">
            Threads ({conversations.length})
          </div>
          <div className="flex-1 divide-y divide-white/[0.05] overflow-y-auto">
            {loading ? (
              <p className="p-6 text-xs text-gray-500">Loading threads...</p>
            ) : conversations.length === 0 ? (
              <p className="p-6 text-xs text-gray-500">
                No conversations yet. Start a message from any creator profile
                or booking.
              </p>
            ) : (
              conversations.map((convo) => {
                const isCustomer = user?._id === convo.customerId?._id;
                const peerName = isCustomer
                  ? convo.providerProfileId?.businessName ||
                    convo.providerUserId?.fullName
                  : convo.customerId?.fullName;
                const active = convo._id === selectedId;

                return (
                  <button
                    key={convo._id}
                    onClick={() => setSelectedId(convo._id)}
                    className={`w-full p-4 text-left transition-colors ${
                      active
                        ? "bg-[#E2BE58]/10 border-l-2 border-[#E2BE58]"
                        : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white truncate">
                        {peerName || "Pixora User"}
                      </span>
                      {convo.bookingId?.bookingReference && (
                        <span className="text-[10px] text-[#E2BE58] font-semibold">
                          {convo.bookingId.bookingReference}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-gray-400 truncate">
                      {convo.lastMessageText ||
                        convo.bookingId?.serviceDescription ||
                        "Open conversation"}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Message Thread */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#11120F] flex flex-col overflow-hidden">
          {activeConvo ? (
            <>
              <div className="p-4 border-b border-white/[0.07] flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {user?._id === activeConvo.customerId?._id
                      ? activeConvo.providerProfileId?.businessName ||
                        activeConvo.providerUserId?.fullName
                      : activeConvo.customerId?.fullName}
                  </h3>
                  {activeConvo.bookingId && (
                    <p className="text-[11px] text-gray-400">
                      Booking {activeConvo.bookingId.bookingReference} ·{" "}
                      {activeConvo.bookingId.serviceDescription}
                    </p>
                  )}
                </div>
              </div>

              {safetyNotice && (
                <div className="mx-4 mt-3 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200 flex items-center gap-2">
                  <ShieldAlert size={15} className="shrink-0" />
                  <span>{safetyNotice}</span>
                </div>
              )}

              <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[380px]">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-gray-500 text-xs py-12">
                    <MessageSquare className="mb-2 opacity-60" size={24} />
                    Say hello and confirm shoot details here.
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMine = msg.senderId?._id === user?._id;
                    return (
                      <div
                        key={msg._id}
                        className={`flex flex-col ${
                          isMine ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                            isMine
                              ? "bg-[#E2BE58] text-black font-medium"
                              : "bg-black/50 border border-white/[0.08] text-gray-200"
                          }`}
                        >
                          {msg.content}
                        </div>
                        <span className="mt-1 text-[10px] text-gray-500">
                          {msg.senderId?.fullName} ·{" "}
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              <form
                onSubmit={handleSend}
                className="p-3 border-t border-white/[0.07] flex gap-2"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a message..."
                  className="form-control text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#E2BE58] hover:bg-[#efd276] text-black font-bold text-xs flex items-center gap-1.5 shrink-0"
                >
                  <Send size={14} /> Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-gray-500 text-xs">
              <MessageSquare size={28} className="mb-3 opacity-50" />
              Select a conversation thread to view and send messages.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessagingPanel;
