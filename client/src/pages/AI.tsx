import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sparkles, Send, Bot, User, Clock, MessageSquare, ThumbsUp, ThumbsDown, Copy, FileText, PieChart, Loader2, Plus, Trash2, Pencil, Check, X, Volume2, VolumeX, Phone, PhoneOff } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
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

type ConversationPhase = "idle" | "listening" | "processing" | "speaking";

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
  const [editingSessionId, setEditingSessionId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [conversationPhase, setConversationPhase] = useState<ConversationPhase>("idle");
  const [isConversationMode, setIsConversationMode] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const shouldContinueRef = useRef(false);
  const phaseRef = useRef<ConversationPhase>("idle");
  const isProcessingRef = useRef(false);
  const messagesRef = useRef<Message[]>([initialMessage]);
  const ttsEnabledRef = useRef(true);
  const currentSessionIdRef = useRef<number | null>(null);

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
      const viewport = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages, isLoading]);

  useEffect(() => { messagesRef.current = messages; }, [messages]);
  useEffect(() => { ttsEnabledRef.current = ttsEnabled; }, [ttsEnabled]);
  useEffect(() => { currentSessionIdRef.current = currentSessionId; }, [currentSessionId]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const queryFromUrl = params.get("q");
    if (queryFromUrl && queryFromUrl.trim()) {
      setInput(queryFromUrl.trim());
      window.history.replaceState({}, "", window.location.pathname);
      
      setTimeout(() => {
        const submitButton = document.querySelector('[data-testid="button-send-ai"]') as HTMLButtonElement;
        if (submitButton && !submitButton.disabled) {
          submitButton.click();
        }
      }, 100);
    }
  }, []);

  useEffect(() => {
    if ('speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
      window.speechSynthesis.getVoices();
    }
    
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = "";
        let interimTranscript = "";
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        if (finalTranscript) {
          const stopCommands = ["stop", "stop listening", "end conversation", "goodbye", "bye"];
          if (stopCommands.some(cmd => finalTranscript.toLowerCase().trim() === cmd)) {
            stopConversationInternal();
            return;
          }
          
          if (shouldContinueRef.current && !isProcessingRef.current) {
            isProcessingRef.current = true;
            try { recognitionRef.current?.stop(); } catch {}
            setInput(finalTranscript);
            handleVoiceSendInternal(finalTranscript);
          }
        } else if (interimTranscript) {
          setInput(interimTranscript);
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        if (event.error === 'no-speech' && shouldContinueRef.current && !isProcessingRef.current) {
          setTimeout(() => startListeningInternal(), 300);
        } else if (event.error !== 'aborted' && !isProcessingRef.current) {
          phaseRef.current = "idle";
          setConversationPhase("idle");
        }
      };

      recognitionRef.current.onend = () => {
        if (shouldContinueRef.current && phaseRef.current === "listening" && !isProcessingRef.current) {
          setTimeout(() => {
            if (shouldContinueRef.current && !isProcessingRef.current) {
              startListeningInternal();
            }
          }, 200);
        }
      };
    }

    function startListeningInternal() {
      if (!recognitionRef.current || isProcessingRef.current) return;
      try {
        phaseRef.current = "listening";
        setConversationPhase("listening");
        setInput("");
        recognitionRef.current.start();
      } catch {}
    }

    function stopConversationInternal() {
      shouldContinueRef.current = false;
      isProcessingRef.current = false;
      phaseRef.current = "idle";
      setIsConversationMode(false);
      setConversationPhase("idle");
      try { recognitionRef.current?.abort(); } catch {}
      try { synthRef.current?.cancel(); } catch {}
      setInput("");
    }

    async function handleVoiceSendInternal(text: string) {
      if (!text.trim()) {
        isProcessingRef.current = false;
        if (shouldContinueRef.current) startListeningInternal();
        return;
      }
      
      phaseRef.current = "processing";
      setConversationPhase("processing");
      setInput("");
      
      const currentMessages = [...messagesRef.current];
      const userMessage: Message = {
        id: currentMessages.length + 1,
        role: "user",
        content: text,
        time: "Just now"
      };
      
      const newMessages = [...currentMessages, userMessage];
      setMessages(newMessages);
      messagesRef.current = newMessages;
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
        
        if (!response.ok) throw new Error(data.error || "Failed to get response");

        const assistantMessage: Message = {
          id: newMessages.length + 1,
          role: "assistant",
          content: data.response,
          time: "Just now"
        };

        const finalMessages = [...newMessages, assistantMessage];
        setMessages(finalMessages);
        messagesRef.current = finalMessages;
        
        const messagesToSave = finalMessages.filter(m => m.id !== 1);
        const messagesJson = JSON.stringify(messagesToSave);
        const firstUserMsg = messagesToSave.find(m => m.role === "user");
        const title = firstUserMsg 
          ? firstUserMsg.content.substring(0, 50) + (firstUserMsg.content.length > 50 ? "..." : "")
          : "Voice Chat";
        
        if (currentSessionIdRef.current) {
          fetch(`/api/ai/sessions/${currentSessionIdRef.current}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ messages: messagesJson }),
          }).then(() => queryClient.invalidateQueries({ queryKey: ["/api/ai/sessions"] }));
        } else if (messagesToSave.length > 0) {
          fetch("/api/ai/sessions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ title, messages: messagesJson }),
          }).then(res => res.json()).then(session => {
            setCurrentSessionId(session.id);
            currentSessionIdRef.current = session.id;
            queryClient.invalidateQueries({ queryKey: ["/api/ai/sessions"] });
          });
        }
        
        if (shouldContinueRef.current && synthRef.current && ttsEnabledRef.current) {
          phaseRef.current = "speaking";
          setConversationPhase("speaking");
          
          await new Promise<void>((resolve) => {
            const cleanText = data.response.replace(/[*#_`]/g, '').substring(0, 500);
            const utterance = new SpeechSynthesisUtterance(cleanText);
            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            utterance.volume = 1.0;
            
            const voices = synthRef.current!.getVoices();
            const preferredVoice = voices.find((v: SpeechSynthesisVoice) => 
              v.name.includes('Google') && v.lang.startsWith('en') && v.name.includes('Female')
            ) || voices.find((v: SpeechSynthesisVoice) => 
              v.name.includes('Google') && v.lang.startsWith('en')
            ) || voices.find((v: SpeechSynthesisVoice) => 
              v.name.includes('Samantha') || v.name.includes('Karen') || v.name.includes('Zira')
            ) || voices.find((v: SpeechSynthesisVoice) => 
              v.lang.startsWith('en-US') && !v.name.includes('compact')
            ) || voices.find((v: SpeechSynthesisVoice) => v.lang.startsWith('en')) || voices[0];
            if (preferredVoice) utterance.voice = preferredVoice;
            
            utterance.onend = () => resolve();
            utterance.onerror = () => resolve();
            
            synthRef.current!.speak(utterance);
          });
        }
        
        isProcessingRef.current = false;
        setIsLoading(false);
        
        if (shouldContinueRef.current) {
          startListeningInternal();
        } else {
          phaseRef.current = "idle";
          setConversationPhase("idle");
        }
      } catch (error: any) {
        const errorMessage = "Sorry, I encountered an error. Please try again.";
        const errorMessages: Message[] = [...messagesRef.current, { id: messagesRef.current.length + 1, role: "assistant", content: errorMessage, time: "Just now" }];
        setMessages(errorMessages);
        messagesRef.current = errorMessages;
        
        isProcessingRef.current = false;
        setIsLoading(false);
        
        if (shouldContinueRef.current) {
          startListeningInternal();
        } else {
          phaseRef.current = "idle";
          setConversationPhase("idle");
        }
      }
    }

    return () => {
      try { recognitionRef.current?.abort(); } catch {}
      try { synthRef.current?.cancel(); } catch {}
    };
  }, [queryClient]);

  const speakText = useCallback((text: string): Promise<void> => {
    return new Promise((resolve) => {
      if (!synthRef.current) {
        resolve();
        return;
      }
      synthRef.current.cancel();
      const cleanText = text.replace(/[*#_`]/g, '').substring(0, 500);
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      const voices = synthRef.current.getVoices();
      const preferredVoice = voices.find(v => 
        v.name.includes('Google') && v.lang.startsWith('en') && v.name.includes('Female')
      ) || voices.find(v => 
        v.name.includes('Google') && v.lang.startsWith('en')
      ) || voices.find(v => 
        v.name.includes('Samantha') || v.name.includes('Karen') || v.name.includes('Zira')
      ) || voices.find(v => 
        v.lang.startsWith('en-US') && !v.name.includes('compact')
      ) || voices.find(v => v.lang.startsWith('en')) || voices[0];
      if (preferredVoice) utterance.voice = preferredVoice;
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      synthRef.current.speak(utterance);
    });
  }, []);

  const startConversation = () => {
    if (!recognitionRef.current) {
      alert("Voice input is not supported in your browser");
      return;
    }
    shouldContinueRef.current = true;
    isProcessingRef.current = false;
    phaseRef.current = "listening";
    setIsConversationMode(true);
    setConversationPhase("listening");
    setInput("");
    try {
      recognitionRef.current.start();
    } catch {}
  };

  const stopConversation = () => {
    shouldContinueRef.current = false;
    isProcessingRef.current = false;
    phaseRef.current = "idle";
    setIsConversationMode(false);
    setConversationPhase("idle");
    try { recognitionRef.current?.abort(); } catch {}
    try { synthRef.current?.cancel(); } catch {}
    setInput("");
  };

  const loadSession = (session: ChatSession) => {
    setCurrentSessionId(session.id);
    currentSessionIdRef.current = session.id;
    try {
      const parsedMessages = JSON.parse(session.messages);
      const allMessages = [initialMessage, ...parsedMessages];
      setMessages(allMessages);
      messagesRef.current = allMessages;
    } catch {
      setMessages([initialMessage]);
      messagesRef.current = [initialMessage];
    }
  };

  const startNewChat = () => {
    setCurrentSessionId(null);
    currentSessionIdRef.current = null;
    setMessages([initialMessage]);
    messagesRef.current = [initialMessage];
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
      
      if (!response.ok) throw new Error(data.error || "Failed to get response");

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
        { id: prev.length + 1, role: "assistant", content: `Sorry, I encountered an error: ${error.message}. Please try again.`, time: "Just now" }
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

  const getPhaseLabel = () => {
    switch (conversationPhase) {
      case "listening": return "Listening...";
      case "processing": return "Thinking...";
      case "speaking": return "Speaking...";
      default: return "";
    }
  };

  const suggestions = [
    { title: "Draft Lease Renewal", description: "Create a renewal agreement for Unit 4B with a 5% increase.", icon: FileText },
    { title: "Analyze Expenses", description: "Compare maintenance costs for Q1 across all properties.", icon: PieChart }
  ];

  return (
    <Layout>
      <div className="h-[calc(100vh-8rem)] flex flex-col md:flex-row gap-6">
        
        <div className="flex-1 flex flex-col bg-card rounded-xl border border-sidebar-border overflow-hidden shadow-sm">
          <div className="p-4 border-b border-sidebar-border bg-card/50 backdrop-blur flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={cn("p-2 rounded-lg transition-colors", isConversationMode ? "bg-green-500/20 animate-pulse" : "bg-primary/10")}>
                <Sparkles className={cn("h-5 w-5", isConversationMode ? "text-green-500" : "text-primary")} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold">Managator AI</h2>
                  {isConversationMode && (
                    <Badge variant="secondary" className="text-xs bg-green-500/20 text-green-600">{getPhaseLabel()}</Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">Your property management assistant</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setTtsEnabled(!ttsEnabled)} title={ttsEnabled ? "Mute responses" : "Enable voice responses"}>
                {ttsEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </Button>
              <Button variant="outline" size="sm" className="hidden md:flex" onClick={startNewChat}>
                <Plus className="mr-2 h-4 w-4" />New Chat
              </Button>
            </div>
          </div>

          <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            <div className="space-y-6 max-w-3xl mx-auto">
              {messages.map((msg) => (
                <div key={msg.id} className={cn("flex gap-4", msg.role === "user" ? "flex-row-reverse" : "flex-row")}>
                  <Avatar className="h-8 w-8 mt-1 border border-sidebar-border">
                    <AvatarFallback className={msg.role === "assistant" ? "bg-primary/10 text-primary" : "bg-muted"}>
                      {msg.role === "assistant" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                    </AvatarFallback>
                  </Avatar>
                  <div className={cn("flex flex-col gap-1 max-w-[80%]", msg.role === "user" ? "items-end" : "items-start")}>
                    <div className={cn("rounded-2xl px-5 py-3 text-sm shadow-sm whitespace-pre-wrap", msg.role === "user" ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-muted/50 border border-sidebar-border rounded-tl-none")}>
                      {msg.content}
                    </div>
                    {msg.role === "assistant" && msg.id !== 1 && (
                      <div className="flex items-center gap-2 mt-1 ml-1">
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-foreground" onClick={() => navigator.clipboard.writeText(msg.content)}><Copy className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-foreground" onClick={() => speakText(msg.content)} title="Read aloud"><Volume2 className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-foreground"><ThumbsUp className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-foreground"><ThumbsDown className="h-3 w-3" /></Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-4">
                  <Avatar className="h-8 w-8 mt-1 border border-sidebar-border">
                    <AvatarFallback className="bg-primary/10 text-primary"><Bot className="h-4 w-4" /></AvatarFallback>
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
              {messages.length === 1 && !isConversationMode && (
                <div className="grid md:grid-cols-2 gap-3 mb-4">
                  {suggestions.map((s, i) => (
                    <button key={i} onClick={() => setInput(s.description)} className="text-left p-3 rounded-lg border border-sidebar-border bg-muted/30 hover:bg-muted/50 hover:border-primary/30 transition-all group">
                      <div className="flex items-center gap-2 mb-1">
                        <s.icon className="h-4 w-4 text-primary" />
                        <span className="font-medium text-sm group-hover:text-primary transition-colors">{s.title}</span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-1">{s.description}</p>
                    </button>
                  ))}
                </div>
              )}
              
              <div className="relative flex items-center gap-2">
                {isConversationMode ? (
                  <div className="relative">
                    <div className="absolute inset-0 bg-red-500 rounded-lg animate-ping opacity-30" />
                    <div className="absolute inset-0 bg-red-500/50 rounded-lg animate-pulse" />
                    <Button variant="destructive" size="lg" className="relative h-12 px-6 gap-2 shadow-lg shadow-red-500/30" onClick={stopConversation}>
                      <PhoneOff className="h-5 w-5" />End Call
                    </Button>
                  </div>
                ) : (
                  <Button variant="default" size="lg" className="h-12 px-6 gap-2 bg-green-600 hover:bg-green-700 shadow-lg hover:shadow-green-500/30 transition-all" onClick={startConversation} title="Start voice conversation">
                    <Phone className="h-5 w-5" />Talk
                  </Button>
                )}
                
                <div className="relative flex-1">
                  <Input 
                    placeholder={isConversationMode ? (conversationPhase === "listening" ? "Listening... (say 'stop' to end)" : getPhaseLabel()) : "Ask Managator about your properties..."}
                    className={cn("pr-12 py-6 bg-muted/30 border-sidebar-border focus-visible:ring-primary/20 shadow-sm", isConversationMode && conversationPhase === "listening" && "border-green-500 bg-green-500/5")}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && !isConversationMode && handleSend()}
                    disabled={isConversationMode}
                  />
                  <Button size="icon" className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-9 bg-primary hover:bg-primary/90 text-primary-foreground transition-all shadow-sm" onClick={handleSend} disabled={!input.trim() || isLoading || isConversationMode} data-testid="button-send-ai">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <p className="text-[10px] text-center text-muted-foreground mt-2">
                {isConversationMode ? "Voice conversation active. Say 'stop' or click 'End Call' to finish." : "Click 'Talk' for hands-free conversation, or type your message."}
              </p>
            </div>
          </div>
        </div>

        <div className="w-80 hidden md:flex flex-col gap-4">
          <Card className="flex-1 flex flex-col border-sidebar-border/50 bg-card/50">
            <CardHeader className="pb-3 border-b border-sidebar-border">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />Chat History
              </CardTitle>
            </CardHeader>
            <ScrollArea className="flex-1">
              <div className="p-2 space-y-1">
                {sessionsLoading ? (
                  <div className="flex justify-center py-4"><Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /></div>
                ) : sessions.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No chat history yet</p>
                ) : (
                  [...sessions].reverse().map((session) => (
                    <div key={session.id} className={cn("group flex items-center gap-2 px-3 py-2 rounded-md text-sm hover:bg-muted/50 transition-colors", currentSessionId === session.id && "bg-muted/50")}>
                      {editingSessionId === session.id ? (
                        <div className="flex-1 flex items-center gap-1">
                          <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="h-6 text-xs" onKeyDown={(e) => e.key === "Enter" && saveSessionTitle()} autoFocus />
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={saveSessionTitle}><Check className="h-3 w-3" /></Button>
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={cancelEditing}><X className="h-3 w-3" /></Button>
                        </div>
                      ) : (
                        <>
                          <button className="flex-1 text-left flex items-center gap-2 text-muted-foreground hover:text-foreground" onClick={() => loadSession(session)}>
                            <MessageSquare className="h-3 w-3 opacity-50" />
                            <span className="truncate flex-1">{session.title}</span>
                          </button>
                          <span className="text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100">{formatDate(session.updatedAt)}</span>
                          <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => startEditingSession(session)}><Pencil className="h-3 w-3" /></Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 text-destructive hover:text-destructive"><Trash2 className="h-3 w-3" /></Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete chat?</AlertDialogTitle>
                                <AlertDialogDescription>This will permanently delete this chat session. This action cannot be undone.</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => deleteSessionMutation.mutate(session.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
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
          
          <Card className="border-sidebar-border/50 bg-gradient-to-br from-green-500/10 to-transparent border-green-500/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="bg-green-500/20 p-2 rounded-full"><Phone className="h-4 w-4 text-green-600" /></div>
                <h3 className="font-semibold text-sm">Voice Conversation</h3>
              </div>
              <p className="text-xs text-muted-foreground mb-3">Click "Talk" for a hands-free conversation. The AI will speak responses and keep listening until you say "stop".</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Volume2 className="h-3 w-3" />
                <span>TTS: {ttsEnabled ? "On" : "Off"}</span>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </Layout>
  );
}
