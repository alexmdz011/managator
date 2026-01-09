import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sparkles, Send, Bot, User, Clock, MessageSquare, ThumbsUp, ThumbsDown, Copy, FileText, PieChart, Loader2, Mic, MicOff, Plus, Trash2, Pencil, Check, X } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  time: string;
}

interface ChatSession {
  id: number;
  userId: number;
  title: string;
  messages: string;
  createdAt: string;
  updatedAt: string;
}

const initialMessage: Message = {
  id: 1,
  role: "assistant",
  content: "Hello! I'm your Managator AI agent. I can help you analyze property performance, draft lease agreements, or schedule maintenance. How can I assist you today?",
  time: "Just now"
};

export default function AIAssistant() {
  const queryClient = useQueryClient();
  const [messages, setMessages] = useState<Message[]>([initialMessage]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<number | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const { data: sessions = [], isLoading: sessionsLoading } = useQuery<ChatSession[]>({
    queryKey: ["/api/ai/sessions"],
  });

  const createSessionMutation = useMutation({
    mutationFn: async (data: { title: string; messages: string }) => {
      const res = await fetch("/api/ai/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/ai/sessions"] }),
  });

  const updateSessionMutation = useMutation({
    mutationFn: async ({ id, ...data }: { id: number; title?: string; messages?: string }) => {
      const res = await fetch(`/api/ai/sessions/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/ai/sessions"] }),
  });

  const deleteSessionMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/ai/sessions/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai/sessions"] });
      if (currentSessionId) {
        setCurrentSessionId(null);
        setMessages([initialMessage]);
      }
    },
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev + (prev ? ' ' : '') + transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Voice input is not supported in your browser");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const loadSession = async (session: ChatSession) => {
    setCurrentSessionId(session.id);
    try {
      const parsedMessages = JSON.parse(session.messages);
      setMessages([initialMessage, ...parsedMessages]);
    } catch {
      setMessages([initialMessage]);
    }
  };

  const startNewChat = () => {
    setCurrentSessionId(null);
    setMessages([initialMessage]);
    setInput("");
  };

  const saveCurrentSession = async (newMessages: Message[]) => {
    const messagesToSave = newMessages.filter(m => m.id !== 1);
    const messagesJson = JSON.stringify(messagesToSave);
    
    const firstUserMessage = messagesToSave.find(m => m.role === "user");
    const title = firstUserMessage 
      ? firstUserMessage.content.substring(0, 50) + (firstUserMessage.content.length > 50 ? "..." : "")
      : "New Chat";

    if (currentSessionId) {
      await updateSessionMutation.mutateAsync({ id: currentSessionId, messages: messagesJson });
    } else if (messagesToSave.length > 0) {
      const session = await createSessionMutation.mutateAsync({ title, messages: messagesJson });
      setCurrentSessionId(session.id);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMessage: Message = {
      id: messages.length + 1,
      role: "user",
      content: input,
      time: "Just now"
    };
    
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      const chatHistory = newMessages
        .filter(m => m.id !== 1)
        .map(m => ({ role: m.role, content: m.content }));

      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ messages: chatHistory }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to get response");
      }

      const assistantMessage: Message = {
        id: newMessages.length + 1,
        role: "assistant",
        content: data.response,
        time: "Just now"
      };

      const finalMessages = [...newMessages, assistantMessage];
      setMessages(finalMessages);
      await saveCurrentSession(finalMessages);
    } catch (error: any) {
      setMessages(prev => [
        ...prev,
        {
          id: prev.length + 1,
          role: "assistant",
          content: `Sorry, I encountered an error: ${error.message}. Please try again.`,
          time: "Just now"
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const startEditingSession = (session: ChatSession) => {
    setEditingSessionId(session.id);
    setEditTitle(session.title);
  };

  const saveSessionTitle = async () => {
    if (editingSessionId && editTitle.trim()) {
      await updateSessionMutation.mutateAsync({ id: editingSessionId, title: editTitle.trim() });
    }
    setEditingSessionId(null);
    setEditTitle("");
  };

  const cancelEditing = () => {
    setEditingSessionId(null);
    setEditTitle("");
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  const suggestions = [
    {
      title: "Draft Lease Renewal",
      description: "Create a renewal agreement for Unit 4B with a 5% increase.",
      icon: FileText
    },
    {
      title: "Analyze Expenses",
      description: "Compare maintenance costs for Q1 across all properties.",
      icon: PieChart
    }
  ];

  return (
    <Layout>
      <div className="h-[calc(100vh-8rem)] flex flex-col md:flex-row gap-6">
        
        <div className="flex-1 flex flex-col bg-card rounded-xl border border-sidebar-border overflow-hidden shadow-sm">
          <div className="p-4 border-b border-sidebar-border bg-card/50 backdrop-blur flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-lg">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="font-semibold">Managator AI</h2>
                <p className="text-xs text-muted-foreground">Powered by ChatGPT</p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="hidden md:flex" onClick={startNewChat}>
              <Plus className="mr-2 h-4 w-4" />
              New Chat
            </Button>
          </div>

          <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            <div className="space-y-6 max-w-3xl mx-auto">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex gap-4",
                    msg.role === "user" ? "flex-row-reverse" : "flex-row"
                  )}
                >
                  <Avatar className="h-8 w-8 mt-1 border border-sidebar-border">
                    <AvatarFallback className={msg.role === "assistant" ? "bg-primary/10 text-primary" : "bg-muted"}>
                      {msg.role === "assistant" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                    </AvatarFallback>
                  </Avatar>
                  <div className={cn(
                    "flex flex-col gap-1 max-w-[80%]",
                    msg.role === "user" ? "items-end" : "items-start"
                  )}>
                    <div className={cn(
                      "rounded-2xl px-5 py-3 text-sm shadow-sm whitespace-pre-wrap",
                      msg.role === "user" 
                        ? "bg-primary text-primary-foreground rounded-tr-none" 
                        : "bg-muted/50 border border-sidebar-border rounded-tl-none"
                    )}>
                      {msg.content}
                    </div>
                    {msg.role === "assistant" && msg.id !== 1 && (
                      <div className="flex items-center gap-2 mt-1 ml-1">
                         <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-foreground" onClick={() => navigator.clipboard.writeText(msg.content)}>
                           <Copy className="h-3 w-3" />
                         </Button>
                         <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-foreground">
                           <ThumbsUp className="h-3 w-3" />
                         </Button>
                         <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-foreground">
                           <ThumbsDown className="h-3 w-3" />
                         </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-4">
                  <Avatar className="h-8 w-8 mt-1 border border-sidebar-border">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      <Bot className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col gap-1 items-start">
                    <div className="rounded-2xl px-5 py-3 text-sm shadow-sm bg-muted/50 border border-sidebar-border rounded-tl-none">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="p-4 bg-card border-t border-sidebar-border">
            <div className="max-w-3xl mx-auto">
              {messages.length === 1 && (
                <div className="grid md:grid-cols-2 gap-3 mb-4">
                  {suggestions.map((s, i) => (
                    <button 
                      key={i}
                      onClick={() => setInput(s.description)}
                      className="text-left p-3 rounded-lg border border-sidebar-border bg-muted/30 hover:bg-muted/50 hover:border-primary/30 transition-all group"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <s.icon className="h-4 w-4 text-primary" />
                        <span className="font-medium text-sm group-hover:text-primary transition-colors">{s.title}</span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {s.description}
                      </p>
                    </button>
                  ))}
                </div>
              )}
              
              <div className="relative flex items-center gap-2">
                <Button
                  variant={isListening ? "destructive" : "outline"}
                  size="icon"
                  className="h-12 w-12 shrink-0"
                  onClick={toggleListening}
                  title={isListening ? "Stop listening" : "Start voice input"}
                >
                  {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                </Button>
                <div className="relative flex-1">
                  <Input 
                    placeholder={isListening ? "Listening..." : "Ask Managator about your properties..."} 
                    className="pr-12 py-6 bg-muted/30 border-sidebar-border focus-visible:ring-primary/20 shadow-sm"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                    disabled={isListening}
                  />
                  <Button 
                    size="icon" 
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-9 bg-primary hover:bg-primary/90 text-primary-foreground transition-all shadow-sm"
                    onClick={handleSend}
                    disabled={!input.trim() || isLoading}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <p className="text-[10px] text-center text-muted-foreground mt-2">
                Managator AI can make mistakes. Consider checking important information.
              </p>
            </div>
          </div>
        </div>

        <div className="w-80 hidden md:flex flex-col gap-4">
          <Card className="flex-1 flex flex-col border-sidebar-border/50 bg-card/50">
            <CardHeader className="pb-3 border-b border-sidebar-border">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                Chat History
              </CardTitle>
            </CardHeader>
            <ScrollArea className="flex-1">
              <div className="p-2 space-y-1">
                {sessionsLoading ? (
                  <div className="flex justify-center py-4">
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  </div>
                ) : sessions.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No chat history yet</p>
                ) : (
                  [...sessions].reverse().map((session) => (
                    <div 
                      key={session.id} 
                      className={cn(
                        "group flex items-center gap-2 px-3 py-2 rounded-md text-sm hover:bg-muted/50 transition-colors",
                        currentSessionId === session.id && "bg-muted/50"
                      )}
                    >
                      {editingSessionId === session.id ? (
                        <div className="flex-1 flex items-center gap-1">
                          <Input
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="h-6 text-xs"
                            onKeyDown={(e) => e.key === "Enter" && saveSessionTitle()}
                            autoFocus
                          />
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={saveSessionTitle}>
                            <Check className="h-3 w-3" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={cancelEditing}>
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : (
                        <>
                          <button 
                            className="flex-1 text-left flex items-center gap-2 text-muted-foreground hover:text-foreground"
                            onClick={() => loadSession(session)}
                          >
                            <MessageSquare className="h-3 w-3 opacity-50" />
                            <span className="truncate flex-1">{session.title}</span>
                          </button>
                          <span className="text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100">
                            {formatDate(session.updatedAt)}
                          </span>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6 opacity-0 group-hover:opacity-100"
                            onClick={() => startEditingSession(session)}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-6 w-6 opacity-0 group-hover:opacity-100 text-destructive hover:text-destructive"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete chat?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently delete this chat session. This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction 
                                  onClick={() => deleteSessionMutation.mutate(session.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </>
                      )}
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </Card>
          
          <Card className="border-sidebar-border/50 bg-gradient-to-br from-primary/10 to-transparent border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="bg-primary/20 p-2 rounded-full">
                  <Sparkles className="h-4 w-4 text-primary" />
                </div>
                <h3 className="font-semibold text-sm">Voice Enabled</h3>
              </div>
              <p className="text-xs text-muted-foreground mb-3">
                Click the microphone button to speak your questions.
              </p>
            </CardContent>
          </Card>
        </div>

      </div>
    </Layout>
  );
}
