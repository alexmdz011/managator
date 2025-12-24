import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MessageSquare, Send, Plus, ArrowLeft, User } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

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

export default function MessagesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedConversation, setSelectedConversation] = useState<number | null>(null);
  const [showNewConversationDialog, setShowNewConversationDialog] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [newConversation, setNewConversation] = useState({
    recipientId: 0,
    subject: "",
    content: ""
  });

  const { data: conversations = [], isLoading: loadingConversations } = useQuery<ConversationPreview[]>({
    queryKey: ['/api/messages/conversations'],
    queryFn: async () => {
      const res = await fetch('/api/messages/conversations', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch conversations');
      return res.json();
    }
  });

  const { data: conversationDetail, isLoading: loadingDetail } = useQuery<ConversationDetail>({
    queryKey: ['/api/messages/conversations', selectedConversation],
    queryFn: async () => {
      const res = await fetch(`/api/messages/conversations/${selectedConversation}`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch conversation');
      return res.json();
    },
    enabled: !!selectedConversation
  });

  const { data: availableRecipients = [] } = useQuery<Recipient[]>({
    queryKey: ['/api/messages/available-recipients'],
    queryFn: async () => {
      const res = await fetch('/api/messages/available-recipients', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch recipients');
      return res.json();
    }
  });

  const filteredRecipients = availableRecipients.filter(recipient => {
    if (!user) return false;
    
    if (user.role === 'manager' || user.role === 'superadmin') {
      return true;
    }
    if (user.role === 'tenant') {
      return recipient.role === 'manager' || recipient.role === 'superadmin';
    }
    if (user.role === 'vendor') {
      return recipient.role === 'manager' || recipient.role === 'superadmin';
    }
    return false;
  });

  const isValidRecipient = newConversation.recipientId > 0 && 
    filteredRecipients.some(r => r.id === newConversation.recipientId);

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
      queryClient.invalidateQueries({ queryKey: ['/api/messages/conversations', selectedConversation] });
      queryClient.invalidateQueries({ queryKey: ['/api/messages/conversations'] });
      setNewMessage("");
    },
    onError: (error: Error) => {
      toast({ title: error.message, variant: "destructive" });
    }
  });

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
      setShowNewConversationDialog(false);
      setNewConversation({ recipientId: 0, subject: "", content: "" });
      setSelectedConversation(data.id);
      toast({ title: "Conversation started" });
    },
    onError: (error: Error) => {
      toast({ title: error.message, variant: "destructive" });
    }
  });

  const handleSendMessage = () => {
    if (!selectedConversation || !newMessage.trim()) return;
    sendMessageMutation.mutate({ conversationId: selectedConversation, content: newMessage.trim() });
  };

  const getOtherParticipants = (participants: { id: number; firstName: string; lastName: string }[]) => {
    return participants.filter(p => p.id !== user?.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="heading-messages">Messages</h1>
          <p className="text-muted-foreground mt-2">
            Communicate with your property management team.
          </p>
        </div>
        <Button onClick={() => setShowNewConversationDialog(true)} data-testid="button-new-conversation">
          <Plus className="h-4 w-4 mr-2" />
          New Message
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-6 h-[600px]">
        <Card className="md:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Conversations</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[520px]">
              {loadingConversations ? (
                <div className="p-4 text-center text-muted-foreground">Loading...</div>
              ) : conversations.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground">
                  <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No conversations yet</p>
                </div>
              ) : (
                conversations.map((conv) => {
                  const others = getOtherParticipants(conv.participants);
                  return (
                    <div
                      key={conv.id}
                      className={`p-4 border-b cursor-pointer hover:bg-muted/50 transition-colors ${selectedConversation === conv.id ? 'bg-muted' : ''}`}
                      onClick={() => setSelectedConversation(conv.id)}
                      data-testid={`conversation-${conv.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${others[0]?.firstName}`} />
                          <AvatarFallback>{others[0]?.firstName?.charAt(0) || '?'}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="font-medium truncate">
                              {others.map(p => `${p.firstName} ${p.lastName}`).join(', ') || 'Unknown'}
                            </p>
                            {conv.unreadCount > 0 && (
                              <Badge className="ml-2">{conv.unreadCount}</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground truncate">
                            {conv.subject || conv.lastMessage?.content || 'No messages'}
                          </p>
                          {conv.lastMessage?.createdAt && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {format(new Date(conv.lastMessage.createdAt), 'MMM d, h:mm a')}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 flex flex-col">
          {!selectedConversation ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Select a conversation to view messages</p>
              </div>
            </div>
          ) : loadingDetail ? (
            <div className="flex-1 flex items-center justify-center">Loading...</div>
          ) : (
            <>
              <CardHeader className="border-b pb-3">
                <div className="flex items-center gap-3">
                  <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSelectedConversation(null)}>
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                  <div>
                    <CardTitle className="text-base">
                      {getOtherParticipants(conversationDetail?.participants || [])
                        .map(p => `${p.firstName} ${p.lastName}`).join(', ') || 'Conversation'}
                    </CardTitle>
                    {conversationDetail?.subject && (
                      <CardDescription>{conversationDetail.subject}</CardDescription>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col p-0">
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    {conversationDetail?.messages.map((msg) => {
                      const isOwn = msg.sender?.id === user?.id;
                      return (
                        <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[70%] ${isOwn ? 'order-2' : ''}`}>
                            {!isOwn && (
                              <div className="flex items-center gap-2 mb-1">
                                <Avatar className="h-6 w-6">
                                  <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${msg.sender?.firstName}`} />
                                  <AvatarFallback>{msg.sender?.firstName?.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <span className="text-xs text-muted-foreground">
                                  {msg.sender?.firstName} {msg.sender?.lastName}
                                </span>
                              </div>
                            )}
                            <div className={`rounded-lg p-3 ${isOwn ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                              <p className="text-sm">{msg.content}</p>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              {format(new Date(msg.createdAt), 'MMM d, h:mm a')}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
                <div className="p-4 border-t">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Type a message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                      data-testid="input-message"
                    />
                    <Button onClick={handleSendMessage} disabled={!newMessage.trim() || sendMessageMutation.isPending} data-testid="button-send">
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </>
          )}
        </Card>
      </div>

      <Dialog open={showNewConversationDialog} onOpenChange={setShowNewConversationDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Message</DialogTitle>
            <DialogDescription>
              Start a new conversation with someone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="recipient">To</Label>
              <Select
                value={newConversation.recipientId.toString()}
                onValueChange={(val) => setNewConversation({ ...newConversation, recipientId: parseInt(val) })}
              >
                <SelectTrigger id="recipient" data-testid="select-recipient">
                  <SelectValue placeholder="Select a recipient" />
                </SelectTrigger>
                <SelectContent>
                  {filteredRecipients.length === 0 ? (
                    <div className="p-2 text-sm text-muted-foreground text-center">No recipients available</div>
                  ) : (
                    filteredRecipients.map((recipient) => (
                      <SelectItem key={recipient.id} value={recipient.id.toString()}>
                        {recipient.firstName} {recipient.lastName} ({recipient.role})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject">Subject (optional)</Label>
              <Input
                id="subject"
                value={newConversation.subject}
                onChange={(e) => setNewConversation({ ...newConversation, subject: e.target.value })}
                placeholder="What's this about?"
                data-testid="input-subject"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">Message</Label>
              <Textarea
                id="content"
                value={newConversation.content}
                onChange={(e) => setNewConversation({ ...newConversation, content: e.target.value })}
                placeholder="Type your message..."
                rows={4}
                data-testid="input-content"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewConversationDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => createConversationMutation.mutate(newConversation)}
              disabled={!isValidRecipient || !newConversation.content.trim() || createConversationMutation.isPending}
              data-testid="button-start-conversation"
            >
              {createConversationMutation.isPending ? "Starting..." : "Send Message"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
