import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sparkles, Send, Bot, User, Loader2, Plus, Trash2, Pencil, Check, X, Volume2, VolumeX, Phone, PhoneOff, MessageSquare, Settings, Users, Truck, Mic, Save, BookOpen } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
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
  content: "Hello! I'm your AI assistant. How can I help you today?",
  time: "Just now"
};

export default function AIAssistant() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [mainTab, setMainTab] = useState<"chat" | "settings">("chat");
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

  const [aiSettings, setAiSettings] = useState({
    tenantChatbotEnabled: false,
    tenantChatbotGreeting: "Hello! How can I help you today?",
    vendorChatbotEnabled: false,
    vendorChatbotGreeting: "Welcome! How can I assist you?",
    voiceAgentsEnabled: false,
    voiceAgentVoice: "default",
    generalInstructions: "",
    trainingMaterial: "",
  });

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

  const startConversation = useCallback(() => {
    if (!recognitionRef.current) {
      toast({ title: "Voice not supported", description: "Speech recognition is not available in your browser.", variant: "destructive" });
      return;
    }
    shouldContinueRef.current = true;
    setIsConversationMode(true);
    phaseRef.current = "listening";
    setConversationPhase("listening");
    setInput("");
    try { recognitionRef.current.start(); } catch {}
  }, [toast]);

  const stopConversation = useCallback(() => {
    shouldContinueRef.current = false;
    isProcessingRef.current = false;
    phaseRef.current = "idle";
    setIsConversationMode(false);
    setConversationPhase("idle");
    try { recognitionRef.current?.abort(); } catch {}
    try { synthRef.current?.cancel(); } catch {}
    setInput("");
  }, []);

  const startNewChat = () => {
    setCurrentSessionId(null);
    currentSessionIdRef.current = null;
    setMessages([initialMessage]);
    setInput("");
  };

  const loadSession = (session: ChatSession) => {
    try {
      const parsed = JSON.parse(session.messages) as Message[];
      setMessages([initialMessage, ...parsed]);
      setCurrentSessionId(session.id);
      currentSessionIdRef.current = session.id;
    } catch {
      setMessages([initialMessage]);
    }
  };

  const saveCurrentSession = async (msgs: Message[]) => {
    const messagesToSave = msgs.filter(m => m.id !== 1);
    if (messagesToSave.length === 0) return;
    
    const messagesJson = JSON.stringify(messagesToSave);
    const firstUserMsg = messagesToSave.find(m => m.role === "user");
    const title = firstUserMsg 
      ? firstUserMsg.content.substring(0, 50) + (firstUserMsg.content.length > 50 ? "..." : "")
      : "Chat";

    if (currentSessionId) {
      await updateSessionMutation.mutateAsync({ id: currentSessionId, messages: messagesJson });
    } else {
      const session = await createSessionMutation.mutateAsync({ title, messages: messagesJson });
      setCurrentSessionId(session.id);
      currentSessionIdRef.current = session.id;
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMessage: Message = {
      id: messages.length + 1,
      role: "user",
      content: input.trim(),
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

  const getPhaseLabel = () => {
    switch (conversationPhase) {
      case "listening": return "Listening...";
      case "processing": return "Thinking...";
      case "speaking": return "Speaking...";
      default: return "";
    }
  };

  const handleSaveSettings = () => {
    toast({ title: "Settings saved", description: "Your AI settings have been saved successfully." });
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">AI Assistant</h1>
            <p className="text-muted-foreground text-sm">Chat with AI or configure AI features</p>
          </div>
        </div>

        <Tabs value={mainTab} onValueChange={(v) => setMainTab(v as "chat" | "settings")}>
          <TabsList>
            <TabsTrigger value="chat" data-testid="tab-ai-chat">
              <MessageSquare className="h-4 w-4 mr-2" />
              Chat
            </TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-ai-settings">
              <Settings className="h-4 w-4 mr-2" />
              AI Features
            </TabsTrigger>
          </TabsList>

          <TabsContent value="chat" className="mt-4">
            <div className="h-[calc(100vh-14rem)] flex gap-4">
              <Card className="flex-1 flex flex-col">
                <CardHeader className="py-3 border-b flex-row items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className={cn("h-5 w-5", isConversationMode ? "text-green-500" : "text-primary")} />
                    <CardTitle className="text-base">Managator AI</CardTitle>
                    {isConversationMode && (
                      <Badge variant="secondary" className="text-xs bg-green-500/20 text-green-600">{getPhaseLabel()}</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => setTtsEnabled(!ttsEnabled)} title={ttsEnabled ? "Mute" : "Unmute"}>
                      {ttsEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                    </Button>
                    <Button variant="outline" size="sm" onClick={startNewChat}>
                      <Plus className="h-4 w-4 mr-1" />New
                    </Button>
                  </div>
                </CardHeader>
                
                <ScrollArea className="flex-1 p-4" ref={scrollRef}>
                  <div className="space-y-4 max-w-2xl mx-auto">
                    {messages.map((msg) => (
                      <div key={msg.id} className={cn("flex gap-3", msg.role === "user" ? "flex-row-reverse" : "flex-row")}>
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className={msg.role === "assistant" ? "bg-primary/10 text-primary" : "bg-muted"}>
                            {msg.role === "assistant" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                          </AvatarFallback>
                        </Avatar>
                        <div className={cn("max-w-[80%] rounded-lg px-4 py-2 text-sm whitespace-pre-wrap", msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted")}>
                          {msg.content}
                        </div>
                      </div>
                    ))}
                    {isLoading && (
                      <div className="flex gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary/10 text-primary"><Bot className="h-4 w-4" /></AvatarFallback>
                        </Avatar>
                        <div className="bg-muted rounded-lg px-4 py-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                      </div>
                    )}
                  </div>
                </ScrollArea>

                <div className="p-4 border-t">
                  <div className="flex items-center gap-2 max-w-2xl mx-auto">
                    {isConversationMode ? (
                      <Button variant="destructive" onClick={stopConversation}>
                        <PhoneOff className="h-4 w-4 mr-2" />End
                      </Button>
                    ) : (
                      <Button variant="default" className="bg-green-600 hover:bg-green-700" onClick={startConversation}>
                        <Phone className="h-4 w-4 mr-2" />Talk
                      </Button>
                    )}
                    <Input 
                      placeholder={isConversationMode ? getPhaseLabel() : "Type a message..."}
                      className="flex-1"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && !isConversationMode && handleSend()}
                      disabled={isConversationMode}
                    />
                    <Button onClick={handleSend} disabled={!input.trim() || isLoading || isConversationMode} data-testid="button-send-ai">
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>

              <Card className="w-64 hidden lg:flex flex-col">
                <CardHeader className="py-3 border-b">
                  <CardTitle className="text-sm">History</CardTitle>
                </CardHeader>
                <ScrollArea className="flex-1">
                  <div className="p-2 space-y-1">
                    {sessionsLoading ? (
                      <div className="flex justify-center py-4"><Loader2 className="h-4 w-4 animate-spin" /></div>
                    ) : sessions.length === 0 ? (
                      <p className="text-xs text-muted-foreground text-center py-4">No history</p>
                    ) : (
                      [...sessions].reverse().map((session) => (
                        <div key={session.id} className={cn("group flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-muted transition-colors", currentSessionId === session.id && "bg-muted")}>
                          {editingSessionId === session.id ? (
                            <div className="flex-1 flex items-center gap-1">
                              <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="h-6 text-xs" onKeyDown={(e) => e.key === "Enter" && saveSessionTitle()} autoFocus />
                              <Button variant="ghost" size="icon" className="h-5 w-5" onClick={saveSessionTitle}><Check className="h-3 w-3" /></Button>
                              <Button variant="ghost" size="icon" className="h-5 w-5" onClick={cancelEditing}><X className="h-3 w-3" /></Button>
                            </div>
                          ) : (
                            <>
                              <button className="flex-1 text-left truncate text-muted-foreground hover:text-foreground" onClick={() => loadSession(session)}>
                                {session.title}
                              </button>
                              <Button variant="ghost" size="icon" className="h-5 w-5 opacity-0 group-hover:opacity-100" onClick={() => startEditingSession(session)}><Pencil className="h-3 w-3" /></Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-5 w-5 opacity-0 group-hover:opacity-100 text-destructive"><Trash2 className="h-3 w-3" /></Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete chat?</AlertDialogTitle>
                                    <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => deleteSessionMutation.mutate(session.id)} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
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
            </div>
          </TabsContent>

          <TabsContent value="settings" className="mt-4">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Users className="h-4 w-4" />
                    Tenant Chatbot
                  </CardTitle>
                  <CardDescription>AI chatbot for tenant portal</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Enable Tenant Chatbot</Label>
                    <Switch 
                      checked={aiSettings.tenantChatbotEnabled} 
                      onCheckedChange={(v) => setAiSettings({...aiSettings, tenantChatbotEnabled: v})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Greeting Message</Label>
                    <Textarea 
                      placeholder="Hello! How can I help you today?"
                      value={aiSettings.tenantChatbotGreeting}
                      onChange={(e) => setAiSettings({...aiSettings, tenantChatbotGreeting: e.target.value})}
                      rows={2}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Truck className="h-4 w-4" />
                    Vendor Chatbot
                  </CardTitle>
                  <CardDescription>AI chatbot for vendor portal</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Enable Vendor Chatbot</Label>
                    <Switch 
                      checked={aiSettings.vendorChatbotEnabled} 
                      onCheckedChange={(v) => setAiSettings({...aiSettings, vendorChatbotEnabled: v})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Greeting Message</Label>
                    <Textarea 
                      placeholder="Welcome! How can I assist you?"
                      value={aiSettings.vendorChatbotGreeting}
                      onChange={(e) => setAiSettings({...aiSettings, vendorChatbotGreeting: e.target.value})}
                      rows={2}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Mic className="h-4 w-4" />
                    Voice Agents
                  </CardTitle>
                  <CardDescription>AI voice agents for phone calls</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Enable Voice Agents</Label>
                    <Switch 
                      checked={aiSettings.voiceAgentsEnabled} 
                      onCheckedChange={(v) => setAiSettings({...aiSettings, voiceAgentsEnabled: v})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Voice Type</Label>
                    <Input 
                      placeholder="default"
                      value={aiSettings.voiceAgentVoice}
                      onChange={(e) => setAiSettings({...aiSettings, voiceAgentVoice: e.target.value})}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <BookOpen className="h-4 w-4" />
                    General AI Settings
                  </CardTitle>
                  <CardDescription>Instructions and training for all AI features</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>AI Instructions</Label>
                    <Textarea 
                      placeholder="Provide specific instructions for how the AI should behave..."
                      value={aiSettings.generalInstructions}
                      onChange={(e) => setAiSettings({...aiSettings, generalInstructions: e.target.value})}
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Training Material</Label>
                    <Textarea 
                      placeholder="Add knowledge base content, FAQs, policies..."
                      value={aiSettings.trainingMaterial}
                      onChange={(e) => setAiSettings({...aiSettings, trainingMaterial: e.target.value})}
                      rows={4}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="mt-6 flex justify-end">
              <Button onClick={handleSaveSettings}>
                <Save className="h-4 w-4 mr-2" />
                Save Settings
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
