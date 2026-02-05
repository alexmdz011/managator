import { useLocation } from "wouter";
import Layout from "@/components/layout/Layout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Send, MessageSquare, Plus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect, useMemo, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

type Recipient = {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
};

type ConversationPreview = {
  id: number;
  subject: string | null;
  createdAt: string;
  participants: { id: number; firstName: string; lastName: string; role: string }[];
  lastMessage: { content: string; createdAt: string } | null;
  unreadCount: number;
};

type ConversationDetail = {
  id: number;
  subject: string | null;
  messages: {
    id: number;
    content: string;
    createdAt: string;
    sender: { id: number; firstName: string; lastName: string; role: string } | null;
  }[];
  participants: { id: number; firstName: string; lastName: string; role: string }[];
};

export default function Inbox() {
  const [location] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedConversationId, setSelectedConversationId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [newConversationOpen, setNewConversationOpen] = useState(false);
  const [recipientSearch, setRecipientSearch] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [newConversation, setNewConversation] = useState({
    recipientId: 0,
    subject: "",
    content: ""
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch conversations list
  const { data: conversations = [], isLoading: loadingConversations } = useQuery<ConversationPreview[]>({
    queryKey: ['/api/messages/conversations'],
    queryFn: async () => {
      const res = await fetch('/api/messages/conversations', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch conversations');
      return res.json();
    }
  });

  // Fetch selected conversation details
  const { data: conversationDetail, isLoading: loadingDetail } = useQuery<ConversationDetail>({
    queryKey: ['/api/messages/conversations', selectedConversationId],
    queryFn: async () => {
      const res = await fetch(`/api/messages/conversations/${selectedConversationId}`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch conversation');
      return res.json();
    },
    enabled: !!selectedConversationId,
    refetchInterval: 5000 // Poll for new messages every 5 seconds
  });

  // Fetch available recipients
  const { data: recipients = [] } = useQuery<Recipient[]>({
    queryKey: ['/api/messages/available-recipients'],
    queryFn: async () => {
      const res = await fetch('/api/messages/available-recipients', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  // Filter recipients based on user role
  const filteredRecipientsByRole = useMemo(() => {
    if (!user) return [];
    
    if (user.role === 'manager' || user.role === 'superadmin') {
      return recipients;
    }
    if (user.role === 'tenant') {
      return recipients.filter(r => r.role === 'manager' || r.role === 'superadmin');
    }
    if (user.role === 'vendor') {
      return recipients.filter(r => r.role === 'manager' || r.role === 'superadmin');
    }
    return [];
  }, [user, recipients]);

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async ({ conversationId, content }: { conversationId: number; content: string }) => {
      const res = await fetch(`/api/messages/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ content })
      });
      if (!res.ok) throw new Error('Failed to send message');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/messages/conversations', selectedConversationId] });
      queryClient.invalidateQueries({ queryKey: ['/api/messages/conversations'] });
      setNewMessage("");
    },
    onError: (error: Error) => {
      toast({ title: error.message, variant: "destructive" });
    }
  });

  // Create conversation mutation
  const createConversationMutation = useMutation({
    mutationFn: async (data: typeof newConversation) => {
      const res = await fetch('/api/messages/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to start conversation');
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/messages/conversations'] });
      setNewConversationOpen(false);
      setNewConversation({ recipientId: 0, subject: "", content: "" });
      setSelectedConversationId(data.id);
      toast({ title: "Conversation started" });
    },
    onError: (error: Error) => {
      toast({ title: error.message, variant: "destructive" });
    }
  });

  // Handle send message
  const handleSendMessage = () => {
    if (!selectedConversationId || !newMessage.trim()) return;
    sendMessageMutation.mutate({ conversationId: selectedConversationId, content: newMessage.trim() });
  };

  // Handle key press for sending message on Enter
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Get other participants (not current user)
  const getOtherParticipants = (participants: { id: number; firstName: string; lastName: string }[]) => {
    return participants.filter(p => p.id !== user?.id);
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [conversationDetail?.messages]);

  // Parse URL parameter to start conversation with specific user
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const userId = params.get('userId');
    if (userId) {
      const targetUser = recipients.find(r => r.id === parseInt(userId));
      if (targetUser) {
        setNewConversation({
          recipientId: parseInt(userId),
          subject: "",
          content: ""
        });
        setNewConversationOpen(true);
      }
    }
  }, [location, recipients]);

  // Filter conversations based on search
  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversations;
    const query = searchQuery.toLowerCase();
    return conversations.filter(conv => {
      const others = getOtherParticipants(conv.participants);
      const participantNames = others.map(p => `${p.firstName} ${p.lastName}`).join(' ').toLowerCase();
      return participantNames.includes(query) ||
        (conv.subject && conv.subject.toLowerCase().includes(query)) ||
        (conv.lastMessage && conv.lastMessage.content.toLowerCase().includes(query));
    });
  }, [conversations, searchQuery, user?.id]);

  // Filter recipients for new conversation dialog
  const filteredRecipients = useMemo(() => {
    if (!recipientSearch.trim()) return filteredRecipientsByRole;
    const query = recipientSearch.toLowerCase();
    return filteredRecipientsByRole.filter(r =>
      `${r.firstName} ${r.lastName}`.toLowerCase().includes(query) ||
      r.email.toLowerCase().includes(query) ||
      r.role.toLowerCase().includes(query)
    );
  }, [filteredRecipientsByRole, recipientSearch]);

  const isValidRecipient = newConversation.recipientId > 0 && 
    filteredRecipientsByRole.some(r => r.id === newConversation.recipientId);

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
            <div className="p-4 border-b border-sidebar-border space-y-3">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search conversations..." 
                  className="pl-8 bg-background" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search-conversations"
                />
              </div>
              <Dialog open={newConversationOpen} onOpenChange={setNewConversationOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full" size="sm" data-testid="button-new-conversation">
                    <Plus className="h-4 w-4 mr-2" />
                    New Conversation
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Start New Conversation</DialogTitle>
                    <DialogDescription>Select a recipient and send your message</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>To</Label>
                      <div className="relative mt-1">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                          placeholder="Search by name, email, or role..." 
                          className="pl-8"
                          value={recipientSearch}
                          onChange={(e) => setRecipientSearch(e.target.value)}
                          data-testid="input-search-recipients"
                        />
                      </div>
                      {newConversation.recipientId > 0 && (
                        <div className="mt-2 p-2 bg-muted rounded flex items-center justify-between">
                          <span className="text-sm">
                            {filteredRecipientsByRole.find(r => r.id === newConversation.recipientId)?.firstName}{' '}
                            {filteredRecipientsByRole.find(r => r.id === newConversation.recipientId)?.lastName}
                          </span>
                          <Button variant="ghost" size="sm" onClick={() => setNewConversation({...newConversation, recipientId: 0})}>
                            Change
                          </Button>
                        </div>
                      )}
                      {newConversation.recipientId === 0 && (
                        <ScrollArea className="h-[150px] border rounded-md mt-2">
                          <div className="p-2 space-y-1">
                            {filteredRecipients.length === 0 ? (
                              <div className="p-4 text-center text-muted-foreground text-sm">
                                No recipients found
                              </div>
                            ) : (
                              filteredRecipients.map((r) => (
                                <button
                                  key={r.id}
                                  onClick={() => setNewConversation({...newConversation, recipientId: r.id})}
                                  className="w-full flex items-center gap-3 p-2 text-left rounded hover:bg-accent transition-colors"
                                  data-testid={`recipient-${r.id}`}
                                >
                                  <Avatar className="h-8 w-8">
                                    <AvatarFallback>{r.firstName.charAt(0)}{r.lastName.charAt(0)}</AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-medium text-sm truncate">{r.firstName} {r.lastName}</p>
                                    <p className="text-xs text-muted-foreground truncate">{r.email}</p>
                                  </div>
                                  <span className="text-xs text-muted-foreground capitalize bg-muted px-2 py-0.5 rounded">{r.role}</span>
                                </button>
                              ))
                            )}
                          </div>
                        </ScrollArea>
                      )}
                    </div>
                    <div>
                      <Label>Subject (optional)</Label>
                      <Input
                        value={newConversation.subject}
                        onChange={(e) => setNewConversation({...newConversation, subject: e.target.value})}
                        placeholder="What's this about?"
                        className="mt-1"
                        data-testid="input-subject"
                      />
                    </div>
                    <div>
                      <Label>Message</Label>
                      <Textarea
                        value={newConversation.content}
                        onChange={(e) => setNewConversation({...newConversation, content: e.target.value})}
                        placeholder="Type your message..."
                        rows={3}
                        className="mt-1"
                        data-testid="input-content"
                      />
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => createConversationMutation.mutate(newConversation)}
                      disabled={!isValidRecipient || !newConversation.content.trim() || createConversationMutation.isPending}
                      data-testid="button-start-conversation"
                    >
                      {createConversationMutation.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Send Message
                        </>
                      )}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            <ScrollArea className="flex-1">
              <div className="flex flex-col">
                {loadingConversations ? (
                  <div className="p-8 text-center">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                  </div>
                ) : filteredConversations.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground text-sm">
                    <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No conversations yet</p>
                    <p className="text-xs mt-1">Start a new conversation to get started</p>
                  </div>
                ) : filteredConversations.map((conv) => {
                  const others = getOtherParticipants(conv.participants);
                  const displayName = others.map(p => `${p.firstName} ${p.lastName}`).join(', ') || 'Unknown';
                  const initials = others[0]?.firstName?.charAt(0) || '?';
                  
                  return (
                    <button
                      key={conv.id}
                      onClick={() => setSelectedConversationId(conv.id)}
                      className={cn(
                        "flex items-start gap-3 p-4 text-left hover:bg-accent/50 transition-colors border-b border-sidebar-border/50 last:border-0",
                        selectedConversationId === conv.id && "bg-accent"
                      )}
                      data-testid={`conversation-${conv.id}`}
                    >
                      <Avatar>
                        <AvatarFallback>{initials}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 overflow-hidden">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-sm truncate">{displayName}</span>
                          {conv.lastMessage?.createdAt && (
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(conv.lastMessage.createdAt), 'MMM d')}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground truncate">
                          {conv.subject || conv.lastMessage?.content || 'No messages'}
                        </p>
                      </div>
                      {conv.unreadCount > 0 && (
                        <div className="h-5 w-5 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold">
                          {conv.unreadCount}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </ScrollArea>
          </Card>

          {/* Chat Area */}
          <Card className="flex-1 flex flex-col border-sidebar-border/50 overflow-hidden">
            {!selectedConversationId ? (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <MessageSquare className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">Select a conversation</h3>
                  <p className="text-sm">Choose a conversation from the list or start a new one</p>
                </div>
              </div>
            ) : loadingDetail ? (
              <div className="flex-1 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                <div className="p-4 border-b border-sidebar-border flex items-center justify-between bg-card/50 backdrop-blur">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>
                        {getOtherParticipants(conversationDetail?.participants || [])[0]?.firstName?.charAt(0) || '?'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold">
                        {getOtherParticipants(conversationDetail?.participants || [])
                          .map(p => `${p.firstName} ${p.lastName}`).join(', ') || 'Conversation'}
                      </h3>
                      {conversationDetail?.subject && (
                        <p className="text-xs text-muted-foreground">{conversationDetail.subject}</p>
                      )}
                    </div>
                  </div>
                </div>

                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    {conversationDetail?.messages.length === 0 ? (
                      <div className="text-center text-muted-foreground py-8">
                        <p>No messages yet. Send the first message!</p>
                      </div>
                    ) : (
                      conversationDetail?.messages.map((msg) => {
                        const isOwn = msg.sender?.id === user?.id;
                        return (
                          <div
                            key={msg.id}
                            className={cn(
                              "flex max-w-[80%] flex-col",
                              isOwn ? "ml-auto items-end" : "items-start"
                            )}
                          >
                            {!isOwn && (
                              <div className="flex items-center gap-2 mb-1">
                                <Avatar className="h-6 w-6">
                                  <AvatarFallback>{msg.sender?.firstName?.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <span className="text-xs text-muted-foreground">
                                  {msg.sender?.firstName} {msg.sender?.lastName}
                                </span>
                              </div>
                            )}
                            <div
                              className={cn(
                                "rounded-2xl px-4 py-2 text-sm",
                                isOwn
                                  ? "bg-primary text-primary-foreground rounded-br-none"
                                  : "bg-muted rounded-bl-none"
                              )}
                            >
                              {msg.content}
                            </div>
                            <span className="text-[10px] text-muted-foreground mt-1 px-1">
                              {format(new Date(msg.createdAt), 'MMM d, h:mm a')}
                            </span>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>

                <div className="p-4 border-t border-sidebar-border bg-card/50 backdrop-blur">
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Type a message..." 
                      className="flex-1 bg-background" 
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={handleKeyPress}
                      disabled={sendMessageMutation.isPending}
                      data-testid="input-message"
                    />
                    <Button 
                      size="icon" 
                      className="shrink-0"
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim() || sendMessageMutation.isPending}
                      data-testid="button-send-message"
                    >
                      {sendMessageMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </Card>
        </div>
      </div>
    </Layout>
  );
}
