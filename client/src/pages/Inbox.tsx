import Layout from "@/components/layout/Layout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Send, Phone, Video, MoreVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const conversations = [
  {
    id: 1,
    name: "Sarah Smith",
    message: "Hi, I have a question about the lease renewal.",
    time: "10:30 AM",
    unread: 2,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah"
  },
  {
    id: 2,
    name: "Michael Johnson",
    message: "Thanks for fixing the AC so quickly!",
    time: "Yesterday",
    unread: 0,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Michael"
  },
  {
    id: 3,
    name: "Downtown Maintenance",
    message: "We'll be there on Tuesday at 9am.",
    time: "2 days ago",
    unread: 0,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Vendor"
  },
  {
    id: 4,
    name: "Jennifer Brown",
    message: "Is guest parking available this weekend?",
    time: "3 days ago",
    unread: 0,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jennifer"
  }
];

const messages = [
  { id: 1, sender: "them", text: "Hi, I have a question about the lease renewal.", time: "10:30 AM" },
  { id: 2, sender: "me", text: "Hello Sarah, sure! What would you like to know?", time: "10:32 AM" },
  { id: 3, sender: "them", text: "Is there an increase in the rent for the next term?", time: "10:33 AM" },
  { id: 4, sender: "me", text: "Let me check that for you right now.", time: "10:33 AM" },
];

export default function Inbox() {
  const [selectedId, setSelectedId] = useState(1);

  return (
    <Layout>
      <div className="h-[calc(100vh-8rem)] flex flex-col">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Inbox</h1>
          <p className="text-muted-foreground mt-2">
            Communicate with tenants and vendors.
          </p>
        </div>

        <div className="flex-1 flex gap-6 overflow-hidden">
          {/* Sidebar */}
          <Card className="w-80 flex flex-col border-sidebar-border/50">
            <div className="p-4 border-b border-sidebar-border">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search messages..." className="pl-8 bg-background" />
              </div>
            </div>
            <ScrollArea className="flex-1">
              <div className="flex flex-col">
                {conversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedId(conv.id)}
                    className={cn(
                      "flex items-start gap-3 p-4 text-left hover:bg-accent/50 transition-colors border-b border-sidebar-border/50 last:border-0",
                      selectedId === conv.id && "bg-accent"
                    )}
                  >
                    <Avatar>
                      <AvatarImage src={conv.avatar} />
                      <AvatarFallback>{conv.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 overflow-hidden">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-sm">{conv.name}</span>
                        <span className="text-xs text-muted-foreground">{conv.time}</span>
                      </div>
                      <p className="text-sm text-muted-foreground truncate">{conv.message}</p>
                    </div>
                    {conv.unread > 0 && (
                      <div className="h-5 w-5 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold">
                        {conv.unread}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </ScrollArea>
          </Card>

          {/* Chat Area */}
          <Card className="flex-1 flex flex-col border-sidebar-border/50 overflow-hidden">
            <div className="p-4 border-b border-sidebar-border flex items-center justify-between bg-card/50 backdrop-blur">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={conversations[0].avatar} />
                  <AvatarFallback>S</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold">Sarah Smith</h3>
                  <p className="text-xs text-muted-foreground">Unit 4B • Sunset Apartments</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon"><Phone className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon"><Video className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
              </div>
            </div>

            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex max-w-[80%] flex-col",
                      msg.sender === "me" ? "ml-auto items-end" : "items-start"
                    )}
                  >
                    <div
                      className={cn(
                        "rounded-2xl px-4 py-2 text-sm",
                        msg.sender === "me"
                          ? "bg-primary text-primary-foreground rounded-br-none"
                          : "bg-muted rounded-bl-none"
                      )}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-muted-foreground mt-1 px-1">
                      {msg.time}
                    </span>
                  </div>
                ))}
              </div>
            </ScrollArea>

            <div className="p-4 border-t border-sidebar-border bg-card/50 backdrop-blur">
              <div className="flex gap-2">
                <Input placeholder="Type a message..." className="flex-1 bg-background" />
                <Button size="icon" className="shrink-0">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
