"use client";

import { useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createClient } from "@/lib/supabase/client";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  Send,
  User,
  Brain,
  TrendingUp,
  Sparkles,
  Plus,
  MessageSquare,
  Trash2,
  ChevronDown,
  Loader2,
  Wand2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import type {
  ChatMessage,
  ChatSession,
  MealLog,
  SymptomLog,
  BristolLog,
} from "@/types";
import { models } from "@/utils/openrouter";
import { getSystemPrompt, createContextMessage } from "@/lib/prompts";
import { formatRelativeTime } from "@/lib/utils";

const DEFAULT_QUESTIONS = [
  "What should I eat for slow motility?",
  "Why am I bloated after eating beans?",
  "How can I improve my gut health?",
  "What does my transit time mean?",
  "Foods to avoid with IBS?",
];

const SYSTEM_PROMPT = getSystemPrompt("chat");
const MAX_CONTEXT_MESSAGES = 10; // Number of previous messages to include for memory

export default function ChatPage() {
  // Session state
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(
    null,
  );

  // Messages state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);

  // Model and context
  const [selectedModel, setSelectedModel] = useState(models[0].id);
  const [userContext, setUserContext] = useState({
    latestTransitTime: null as number | null,
    recentBristolAvg: null as number | null,
    currentMotility: null as string | null,
    recentMeals: [] as MealLog[],
    recentSymptoms: [] as SymptomLog[],
  });

  // Generated questions
  const [generatedQuestions, setGeneratedQuestions] = useState<string[]>([]);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  // Load sessions on mount
  useEffect(() => {
    loadSessions();
    loadUserContext();
  }, []);

  // Load messages when session changes
  useEffect(() => {
    if (currentSessionId) {
      loadSessionMessages(currentSessionId);
      const session = sessions.find((s) => s.id === currentSessionId);
      setCurrentSession(session || null);
    } else {
      // No session - show welcome with no messages
      setMessages([]);
      setCurrentSession(null);
    }
  }, [currentSessionId]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const loadSessions = async () => {
    try {
      setIsLoadingSessions(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("chat_sessions")
        .select("*")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
        .limit(50);

      if (data) {
        setSessions(data);
        // If there are sessions, load the most recent one
        if (data.length > 0 && !currentSessionId) {
          setCurrentSessionId(data[0].id);
        }
      }
    } catch (error) {
      console.error("Error loading sessions:", error);
    } finally {
      setIsLoadingSessions(false);
    }
  };

  const loadSessionMessages = async (sessionId: string) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("chat_messages")
        .select("*")
        .eq("session_id", sessionId)
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

      if (data && data.length > 0) {
        setMessages(data);
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.error("Error loading messages:", error);
    }
  };

  const loadUserContext = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      // Get latest transit test
      const { data: tests } = await supabase
        .from("transit_tests")
        .select("*")
        .eq("user_id", user.id)
        .eq("status", "completed")
        .order("created_at", { ascending: false })
        .limit(1);

      if (tests && tests.length > 0) {
        setUserContext((prev) => ({
          ...prev,
          latestTransitTime: tests[0].transit_time_hours,
          currentMotility: tests[0].motility_score,
        }));
      }

      // Get recent Bristol logs
      const { data: bristolLogs } = await supabase
        .from("bristol_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("logged_at", { ascending: false })
        .limit(7);

      if (bristolLogs && bristolLogs.length > 0) {
        const avg =
          bristolLogs.reduce((sum, log) => sum + log.bristol_type, 0) /
          bristolLogs.length;
        setUserContext((prev) => ({ ...prev, recentBristolAvg: avg }));
      }

      // Get recent meals
      const { data: meals } = await supabase
        .from("meal_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("logged_at", { ascending: false })
        .limit(5);

      if (meals) {
        setUserContext((prev) => ({ ...prev, recentMeals: meals }));
      }

      // Get recent symptoms
      const { data: symptoms } = await supabase
        .from("symptom_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("logged_at", { ascending: false })
        .limit(5);

      if (symptoms) {
        setUserContext((prev) => ({ ...prev, recentSymptoms: symptoms }));
      }
    } catch (error) {
      console.error("Error loading user context:", error);
    }
  };

  const createNewSession = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("chat_sessions")
        .insert([
          {
            user_id: user.id,
            title: "New Chat",
            model_used: selectedModel,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      setSessions((prev) => [data, ...prev]);
      setCurrentSessionId(data.id);
      setMessages([]);
    } catch (error) {
      toast.error("Failed to create new chat");
      console.error(error);
    }
  };

  const deleteSession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();

    try {
      const { error } = await supabase
        .from("chat_sessions")
        .delete()
        .eq("id", sessionId);

      if (error) throw error;

      setSessions((prev) => prev.filter((s) => s.id !== sessionId));

      if (currentSessionId === sessionId) {
        const remaining = sessions.filter((s) => s.id !== sessionId);
        setCurrentSessionId(remaining.length > 0 ? remaining[0].id : null);
      }

      toast.success("Chat deleted");
    } catch (error) {
      toast.error("Failed to delete chat");
      console.error(error);
    }
  };

  const generateSessionTitle = async (
    sessionId: string,
    firstMessage: string,
  ) => {
    // Generate a title based on the first user message
    const title =
      firstMessage.length > 40
        ? firstMessage.substring(0, 40) + "..."
        : firstMessage;

    try {
      await supabase
        .from("chat_sessions")
        .update({ title })
        .eq("id", sessionId);

      setSessions((prev) =>
        prev.map((s) => (s.id === sessionId ? { ...s, title } : s)),
      );
    } catch (error) {
      console.error("Error updating session title:", error);
    }
  };

  const saveMessage = async (message: ChatMessage, sessionId: string) => {
    try {
      await supabase.from("chat_messages").insert([
        {
          user_id: message.user_id,
          session_id: sessionId,
          role: message.role,
          content: message.content,
          context: message.context,
        },
      ]);
    } catch (error) {
      console.error("Error saving message:", error);
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Please sign in to use the AI chat");
        return;
      }

      setLoading(true);

      // Create session if doesn't exist
      let sessionId = currentSessionId;
      if (!sessionId) {
        const { data: newSession } = await supabase
          .from("chat_sessions")
          .insert([
            {
              user_id: user.id,
              title: "New Chat",
              model_used: selectedModel,
            },
          ])
          .select()
          .single();

        if (newSession) {
          sessionId = newSession.id;
          setCurrentSessionId(sessionId);
          setSessions((prev) => [newSession, ...prev]);
        }
      }

      if (!sessionId) {
        toast.error("Failed to create chat session");
        return;
      }

      // Create user message
      const userMsg: ChatMessage = {
        id: Date.now().toString(),
        user_id: user.id,
        session_id: sessionId,
        role: "user",
        content: input,
        created_at: new Date().toISOString(),
      };

      const newMessages = [...messages, userMsg];
      setMessages(newMessages);
      const currentInput = input;
      setInput("");

      // Save user message to database
      await saveMessage(userMsg, sessionId);

      // Generate title if this is the first user message
      if (messages.length === 0) {
        generateSessionTitle(sessionId, currentInput);
      }

      // Prepare context message with health data
      const contextMessage = createContextMessage("chat", currentInput, {
        latestTransitTime: userContext.latestTransitTime,
        currentMotility: userContext.currentMotility,
        recentBristolAvg: userContext.recentBristolAvg,
        recentMeals: userContext.recentMeals,
        recentSymptoms: userContext.recentSymptoms,
      });

      // Build message history for AI memory (include recent conversation)
      const recentMessages = messages.slice(-MAX_CONTEXT_MESSAGES);
      const messageHistory = recentMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      // Create placeholder AI message for streaming
      const aiMsgId = (Date.now() + 1).toString();
      const aiMsg: ChatMessage = {
        id: aiMsgId,
        user_id: user.id,
        session_id: sessionId,
        role: "assistant",
        content: "",
        context: {
          latest_transit_time: userContext.latestTransitTime || undefined,
          recent_bristol_average: userContext.recentBristolAvg || undefined,
          model_used: selectedModel,
        },
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);

      // Call OpenRouter API with conversation history for memory
      const response = await fetch("/api/openrouter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: selectedModel,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...messageHistory, // <-- Previous conversation history for memory!
            { role: "user", content: contextMessage },
          ],
          stream: true,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get AI response");
      }

      // Handle streaming response
      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader available");

      const decoder = new TextDecoder();
      let fullContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") continue;

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                fullContent += content;
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === aiMsgId ? { ...msg, content: fullContent } : msg,
                  ),
                );
              }
            } catch (e) {
              // Ignore parse errors for incomplete chunks
            }
          }
        }
      }

      // Save final AI message to database
      const finalAiMsg: ChatMessage = {
        ...aiMsg,
        content: fullContent,
      };
      await saveMessage(finalAiMsg, sessionId);

      // Update session's updated_at
      await supabase
        .from("chat_sessions")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", sessionId);
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to get AI response. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const generateQuestions = async () => {
    try {
      setIsGeneratingQuestions(true);

      // Prepare context message with health data
      const contextMessage = createContextMessage(
        "chat",
        "Generate personalized questions based on my health data",
        {
          latestTransitTime: userContext.latestTransitTime,
          currentMotility: userContext.currentMotility,
          recentBristolAvg: userContext.recentBristolAvg,
          recentMeals: userContext.recentMeals,
          recentSymptoms: userContext.recentSymptoms,
        },
      );

      const response = await fetch("/api/openrouter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: selectedModel,
          messages: [
            { role: "system", content: getSystemPrompt("question_generation") },
            { role: "user", content: contextMessage },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "question_generation",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  questions: {
                    type: "array",
                    items: { type: "string" },
                    description: "Array of 5 personalized questions",
                  },
                },
                required: ["questions"],
              },
            },
          },
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate questions");
      }

      const data = await response.json();
      const result = JSON.parse(data.content);

      if (result.questions && Array.isArray(result.questions)) {
        setGeneratedQuestions(result.questions.slice(0, 5));
        toast.success("Generated personalized questions for you!");
      }
    } catch (error) {
      console.error("Error generating questions:", error);
      toast.error("Failed to generate questions. Using defaults.");
      setGeneratedQuestions([]);
    } finally {
      setIsGeneratingQuestions(false);
    }
  };

  const SessionList = ({ onSelect }: { onSelect?: () => void }) => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-black/5">
        <Button
          onClick={() => {
            createNewSession();
            onSelect?.();
          }}
          className="w-full gap-2 rounded-full bg-entero-accent hover:bg-entero-violet text-white"
        >
          <Plus className="w-4 h-4" />
          New Chat
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {isLoadingSessions ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin text-entero-muted" />
            </div>
          ) : sessions.length === 0 ? (
            <p className="text-center text-sm text-entero-muted py-8">
              No chats yet
            </p>
          ) : (
            sessions.map((session) => (
              <button
                key={session.id}
                onClick={() => {
                  setCurrentSessionId(session.id);
                  onSelect?.();
                }}
                className={`w-full text-left p-3 rounded-xl transition-colors group flex items-center gap-3 ${
                  currentSessionId === session.id
                    ? "bg-entero-accent/10 text-entero-accent"
                    : "hover:bg-black/5 text-entero-text"
                }`}
              >
                <MessageSquare className="w-4 h-4 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {session.title}
                  </p>
                  <p className="text-xs text-entero-muted">
                    {formatRelativeTime(session.updated_at)}
                  </p>
                </div>
                <button
                  onClick={(e) => deleteSession(session.id, e)}
                  className="p-1.5 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-500 transition-all"
                  title="Delete chat"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </button>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );

  return (
    <div className="w-full h-[calc(100vh-6rem)] overflow-hidden">
      <div className="flex gap-4 h-full min-w-0">
        {/* Sidebar - Desktop */}
        <Card className="hidden md:flex w-72 flex-shrink-0 flex-col card-glass border-white/60">
          <SessionList />
        </Card>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between mb-4 min-w-0 relative">
            {/* Left: Sidebar Trigger (Mobile) */}
            <div className="md:hidden flex-shrink-0">
              <SidebarTrigger className="rounded-xl" />
            </div>

            {/* Center: Chat Title - Mobile Dropdown / Desktop Static */}
            <div className="flex-1 min-w-0 flex justify-center">
              {/* Mobile: Centered Dropdown */}
              <div className="md:hidden">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-black/5 transition-colors">
                      <span className="text-lg font-bold text-entero-text truncate max-w-[200px] sm:max-w-[280px]">
                        {currentSession?.title || "AI Chat"}
                      </span>
                      <ChevronDown className="w-4 h-4 text-entero-muted flex-shrink-0" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="center"
                    className="w-72 max-h-[60vh] overflow-y-auto"
                  >
                    {/* New Chat Option */}
                    <DropdownMenuItem
                      onClick={createNewSession}
                      className="cursor-pointer py-3"
                    >
                      <Plus className="w-4 h-4 mr-2 text-entero-accent" />
                      <span className="font-medium">New Chat</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {/* Recent Sessions */}
                    {sessions.length === 0 ? (
                      <div className="px-3 py-4 text-sm text-entero-muted text-center">
                        No previous chats
                      </div>
                    ) : (
                      sessions.slice(0, 10).map((session) => (
                        <DropdownMenuItem
                          key={session.id}
                          onClick={() => setCurrentSessionId(session.id)}
                          className={`cursor-pointer py-3 ${
                            currentSessionId === session.id
                              ? "bg-entero-accent/10"
                              : ""
                          }`}
                        >
                          <MessageSquare className="w-4 h-4 mr-2 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">
                              {session.title}
                            </p>
                            <p className="text-xs text-entero-muted">
                              {formatRelativeTime(session.updated_at)}
                            </p>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteSession(session.id, e);
                            }}
                            className="p-1.5 rounded-full opacity-0 hover:opacity-100 hover:bg-red-50 hover:text-red-500 transition-all"
                            title="Delete chat"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </DropdownMenuItem>
                      ))
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Desktop: Static Title with Icon */}
              <div className="hidden md:flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-entero-accent to-entero-violet flex items-center justify-center shadow-lg shadow-entero-accent/30 flex-shrink-0">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-bold text-entero-text truncate max-w-[350px]">
                  {currentSession?.title || "AI Chat"}
                </h1>
              </div>
            </div>

            {/* Right spacer for mobile balance (hidden but takes up space) */}
            <div className="md:hidden w-10 flex-shrink-0" />

            <div className="hidden sm:flex items-center gap-3">
              {userContext.latestTransitTime && (
                <Badge className="rounded-full px-4 py-1 bg-entero-accent/10 text-entero-accent border-0">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Transit: {userContext.latestTransitTime.toFixed(0)}h
                </Badge>
              )}
            </div>
          </div>

          {/* Chat Container */}
          <Card className="flex-1 flex flex-col overflow-hidden card-glass border-white/60 min-w-0">
            <ScrollArea className="flex-1 p-4 w-full" ref={scrollRef}>
              <div className="space-y-4 max-w-3xl mx-auto w-full">
                {/* Welcome Message if no session */}
                {messages.length === 0 && !currentSessionId && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center py-12"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-entero-lavender to-entero-accent flex items-center justify-center shadow-lg mx-auto mb-4">
                      <Sparkles className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-xl font-semibold text-entero-text mb-2">
                      Welcome to Entero AI
                    </h2>
                    <p className="text-entero-muted max-w-md mx-auto mb-6">
                      I have access to your gut health data and can provide
                      personalized insights. Start a new chat or select a
                      previous conversation.
                    </p>
                    <Button
                      onClick={createNewSession}
                      className="gap-2 rounded-full bg-entero-accent hover:bg-entero-violet text-white"
                    >
                      <Plus className="w-4 h-4" />
                      Start New Chat
                    </Button>
                  </motion.div>
                )}

                <AnimatePresence>
                  {messages.map((message, index) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`flex gap-3 ${
                        message.role === "user" ? "flex-row-reverse" : ""
                      }`}
                    >
                      <Avatar
                        className={`flex-shrink-0 ${message.role === "assistant" ? "bg-entero-accent" : "bg-entero-muted/20"}`}
                      >
                        <AvatarFallback
                          className={
                            message.role === "assistant"
                              ? "bg-gradient-to-br from-entero-lavender to-entero-accent text-white"
                              : "bg-entero-muted/20 text-entero-muted"
                          }
                        >
                          {message.role === "assistant" ? (
                            <Sparkles className="w-4 h-4" />
                          ) : (
                            <User className="w-4 h-4" />
                          )}
                        </AvatarFallback>
                      </Avatar>
                      <div
                        className={`min-w-0 max-w-[calc(100%-3rem)] ${
                          message.role === "user" ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`rounded-2xl px-5 py-3 overflow-hidden ${
                            message.role === "user"
                              ? "bg-entero-accent text-white shadow-lg shadow-entero-accent/20"
                              : "bg-white/80 border border-black/5"
                          }`}
                        >
                          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words overflow-wrap-anywhere">
                            {message.content}
                          </p>
                        </div>
                        <span className="text-xs text-entero-muted mt-1 block">
                          {new Date(message.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {loading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex gap-3"
                  >
                    <Avatar className="flex-shrink-0 bg-entero-accent">
                      <AvatarFallback className="bg-gradient-to-br from-entero-lavender to-entero-accent text-white">
                        <Sparkles className="w-4 h-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="bg-white/80 border border-black/5 rounded-2xl px-5 py-3">
                      <div className="flex gap-1">
                        <span
                          className="w-2 h-2 bg-entero-accent rounded-full animate-bounce"
                          style={{ animationDelay: "0ms" }}
                        />
                        <span
                          className="w-2 h-2 bg-entero-accent rounded-full animate-bounce"
                          style={{ animationDelay: "150ms" }}
                        />
                        <span
                          className="w-2 h-2 bg-entero-accent rounded-full animate-bounce"
                          style={{ animationDelay: "300ms" }}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </ScrollArea>

            {/* Quick Questions */}
            {messages.length < 3 && currentSessionId && (
              <div className="px-4 py-3 border-t border-black/5">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-entero-muted">
                    {generatedQuestions.length > 0
                      ? "AI-generated questions for you:"
                      : "Quick questions:"}
                  </p>
                  {/* <button
                    onClick={generateQuestions}
                    disabled={isGeneratingQuestions}
                    className="flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-gradient-to-r from-entero-accent/20 to-entero-lavender/20 text-entero-accent hover:from-entero-accent/30 hover:to-entero-lavender/30 transition-all disabled:opacity-50"
                    title="Generate personalized questions based on your health data"
                  >
                    {isGeneratingQuestions ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Wand2 className="w-3 h-3" />
                    )}
                    {isGeneratingQuestions ? 'Generating...' : 'AI Suggest'}
                  </button> */}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(generatedQuestions.length > 0
                    ? generatedQuestions
                    : DEFAULT_QUESTIONS
                  ).map((q, i) => (
                    <button
                      key={i}
                      onClick={() => setInput(q)}
                      className={`text-xs px-4 py-1.5 rounded-full transition-colors flex items-center gap-1.5 ${
                        generatedQuestions.length > 0
                          ? "bg-gradient-to-r from-entero-accent/10 to-entero-lavender/10 text-entero-accent hover:from-entero-accent/20 hover:to-entero-lavender/20 border border-entero-accent/20"
                          : "bg-entero-accent/10 text-entero-accent hover:bg-entero-accent/20"
                      }`}
                    >
                      {generatedQuestions.length > 0 && (
                        <Sparkles className="w-3 h-3" />
                      )}
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Area */}
            <div className="p-4 border-t border-black/5">
              <div className="flex gap-3 max-w-3xl mx-auto">
                <Input
                  placeholder={
                    currentSessionId
                      ? "Ask about your gut health..."
                      : "Start a new chat to begin..."
                  }
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyPress}
                  disabled={loading || !currentSessionId}
                  className="flex-1 rounded-full border-black/10 bg-white/70 focus:bg-white transition-colors px-5"
                />
                <Button
                  onClick={sendMessage}
                  disabled={loading || !input.trim() || !currentSessionId}
                  className="rounded-full bg-entero-accent hover:bg-entero-violet text-white shadow-lg shadow-entero-accent/25 transition-all duration-200 hover:scale-[1.02] px-6"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-entero-muted mt-3 text-center">
                AI responses are for informational purposes only. Always consult
                healthcare providers for medical advice.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
