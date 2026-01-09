import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sparkles, Send, Bot, User, Clock, MessageSquare, ThumbsUp, ThumbsDown, Copy, FileText, PieChart, Loader2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  time: string;
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "assistant",
      content: "Hello! I'm your Managator AI agent. I can help you analyze property performance, draft lease agreements, or schedule maintenance. How can I assist you today?",
      time: "Just now"
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMessage: Message = {
      id: messages.length + 1,
      role: "user",
      content: input,
      time: "Just now"
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const chatHistory = [...messages, userMessage]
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

      setMessages(prev => [
        ...prev,
        {
          id: prev.length + 1,
          role: "assistant",
          content: data.response,
          time: "Just now"
        }
      ]);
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
        
        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-card rounded-xl border border-sidebar-border overflow-hidden shadow-sm">
          <div className="p-4 border-b border-sidebar-border bg-card/50 backdrop-blur flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-lg">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="font-semibold">Managator AI</h2>
                <p className="text-xs text-muted-foreground">Powered by advanced models</p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="hidden md:flex">
              <Sparkles className="mr-2 h-4 w-4" />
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
                      "rounded-2xl px-5 py-3 text-sm shadow-sm",
                      msg.role === "user" 
                        ? "bg-primary text-primary-foreground rounded-tr-none" 
                        : "bg-muted/50 border border-sidebar-border rounded-tl-none"
                    )}>
                      {msg.content}
                    </div>
                    {msg.role === "assistant" && (
                      <div className="flex items-center gap-2 mt-1 ml-1">
                         <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-foreground">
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

          {/* Input Area */}
          <div className="p-4 bg-card border-t border-sidebar-border">
            <div className="max-w-3xl mx-auto">
              {messages.length === 1 && (
                <div className="grid md:grid-cols-2 gap-3 mb-4">
                  {suggestions.map((s, i) => (
                    <button 
                      key={i}
                      onClick={() => {
                        setInput(s.description);
                      }}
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
              
              <div className="relative flex items-center">
                <Input 
                  placeholder="Ask Managator about your properties..." 
                  className="pr-12 py-6 bg-muted/30 border-sidebar-border focus-visible:ring-primary/20 shadow-sm"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                />
                <Button 
                  size="icon" 
                  className="absolute right-1.5 h-9 w-9 bg-primary hover:bg-primary/90 text-primary-foreground transition-all shadow-sm"
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-[10px] text-center text-muted-foreground mt-2">
                Managator AI can make mistakes. Consider checking important information.
              </p>
            </div>
          </div>
        </div>

        {/* History Sidebar */}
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
                 {[
                   { title: "Lease Analysis - Unit 4B", time: "Today" },
                   { title: "Maintenance Cost Q1", time: "Yesterday" },
                   { title: "Tenant Welcome Email", time: "3 days ago" },
                   { title: "Marketing Description", time: "Last week" },
                 ].map((chat, i) => (
                   <button 
                     key={i} 
                     className="w-full text-left px-3 py-2 rounded-md text-sm hover:bg-muted/50 hover:text-foreground text-muted-foreground transition-colors flex items-center gap-2 group"
                   >
                     <MessageSquare className="h-3 w-3 opacity-50 group-hover:opacity-100" />
                     <span className="truncate flex-1">{chat.title}</span>
                   </button>
                 ))}
              </div>
            </ScrollArea>
          </Card>
          
          <Card className="border-sidebar-border/50 bg-gradient-to-br from-primary/10 to-transparent border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="bg-primary/20 p-2 rounded-full">
                  <Sparkles className="h-4 w-4 text-primary" />
                </div>
                <h3 className="font-semibold text-sm">Upgrade to Pro</h3>
              </div>
              <p className="text-xs text-muted-foreground mb-3">
                Get advanced analytics and unlimited AI usage.
              </p>
              <Button size="sm" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                Upgrade Plan
              </Button>
            </CardContent>
          </Card>
        </div>

      </div>
    </Layout>
  );
}
