"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BrainCircuit,
  Send,
  ArrowLeft,
  Loader2,
  MessageCircle,
} from "lucide-react";

interface Topic {
  id: string;
  rawPrompt: string;
  normalizedTitle: string;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export default function StudyBuddyPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [topicsLoading, setTopicsLoading] = useState(true);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    fetch("/api/topics")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setTopics(data);
      })
      .catch(() => {})
      .finally(() => setTopicsLoading(false));
  }, []);

  useEffect(() => {
    setMessagesLoading(true);
    const url = selectedTopicId
      ? `/api/study-buddy?topicId=${selectedTopicId}`
      : "/api/study-buddy";

    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (data.messages) setMessages(data.messages);
        else setMessages([]);
      })
      .catch(() => setMessages([]))
      .finally(() => setMessagesLoading(false));
  }, [selectedTopicId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  async function handleSend() {
    const text = input.trim();
    if (!text || isSending) return;

    const userMessage: Message = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsSending(true);

    try {
      const res = await fetch("/api/study-buddy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          topicId: selectedTopicId,
        }),
      });

      if (!res.ok) throw new Error("Failed to send message");

      const data = await res.json();

      const assistantMessage: Message = {
        id: `resp-${Date.now()}`,
        role: "assistant",
        content: data.answer,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsSending(false);
      textareaRef.current?.focus();
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#06060b] ambient-bg">
      {/* Header */}
      <header className="glass-md sticky top-0 z-20 shrink-0">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link href="/dashboard">
            <Button
              variant="ghost"
              size="icon"
              className="text-white/40 hover:text-white/80"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <BrainCircuit className="h-5 w-5 text-violet-400" />
            <h1 className="text-lg font-semibold text-white/90">
              Study Buddy
            </h1>
          </div>
        </div>
      </header>

      {/* Topic pills */}
      <div className="shrink-0 border-b border-white/[0.04]">
        <div className="mx-auto max-w-4xl px-4 py-3 sm:px-6">
          {topicsLoading ? (
            <div className="flex gap-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-8 w-24 rounded-full bg-white/5" />
              ))}
            </div>
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              <button
                onClick={() => setSelectedTopicId(null)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                  selectedTopicId === null
                    ? "bg-violet-500/20 text-violet-300 border border-violet-500/30"
                    : "glass text-white/50 hover:text-white/70"
                }`}
              >
                All
              </button>
              {topics.map((topic) => (
                <button
                  key={topic.id}
                  onClick={() => setSelectedTopicId(topic.id)}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                    selectedTopicId === topic.id
                      ? "bg-violet-500/20 text-violet-300 border border-violet-500/30"
                      : "glass text-white/50 hover:text-white/70"
                  }`}
                >
                  {topic.normalizedTitle}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="relative flex-1 overflow-y-auto">
        <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
          {messagesLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className={`flex ${i % 2 === 0 ? "justify-end" : ""}`}>
                  <Skeleton
                    className={`h-16 rounded-2xl bg-white/5 ${
                      i % 2 === 0 ? "w-2/3" : "w-3/4"
                    }`}
                  />
                </div>
              ))}
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-violet-500/10 mb-4">
                <MessageCircle className="h-8 w-8 text-violet-400/60" />
              </div>
              <p className="text-base font-medium text-white/50 mb-1">
                No messages yet
              </p>
              <p className="text-sm text-white/30 text-center max-w-xs">
                Ask your study buddy anything — concepts, problems, explanations, or practice questions.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex animate-in fade-in slide-in-from-bottom-2 duration-300 ${
                    msg.role === "user" ? "justify-end" : ""
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-5 py-4 sm:max-w-[75%] ${
                      msg.role === "user"
                        ? "glass-bubble-user rounded-tr-sm"
                        : "glass-bubble rounded-tl-sm"
                    }`}
                  >
                    {msg.role === "assistant" ? (
                      <div className="prose prose-invert prose-sm max-w-none prose-p:text-white/85 prose-headings:text-white/90 prose-strong:text-white/90 prose-code:text-violet-300 prose-code:bg-white/5 prose-code:rounded prose-code:px-1.5 prose-code:py-0.5 prose-pre:bg-white/[0.03] prose-pre:border prose-pre:border-white/[0.06] prose-a:text-violet-400 prose-li:text-white/85">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <p className="text-sm text-[#e8e8ed] whitespace-pre-wrap">
                        {msg.content}
                      </p>
                    )}
                  </div>
                </div>
              ))}

              {isSending && (
                <div className="flex animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div className="glass-bubble rounded-2xl rounded-tl-sm px-5 py-4">
                    <Loader2 className="h-4 w-4 animate-spin text-violet-400" />
                  </div>
                </div>
              )}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      <div className="glass-md sticky bottom-0 shrink-0 border-t border-white/[0.04]">
        <div className="mx-auto flex max-w-4xl items-end gap-3 px-4 py-3 sm:px-6">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask your study buddy anything..."
            rows={1}
            className="glass-input flex-1 resize-none rounded-xl px-4 py-3 text-sm text-white/90 placeholder:text-white/25 focus:outline-none"
            style={{ maxHeight: "120px", minHeight: "44px" }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = "auto";
              target.style.height = `${Math.min(target.scrollHeight, 120)}px`;
            }}
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || isSending}
            size="icon"
            className="mb-0.5 h-10 w-10 shrink-0 rounded-xl bg-violet-500/80 text-white hover:bg-violet-500/90 disabled:opacity-30"
          >
            {isSending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
