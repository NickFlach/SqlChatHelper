import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { ChatMessage } from "@/components/chat-message";
import { Database, Settings, Search, Clock, CheckCircle, Send } from "lucide-react";

interface ChatMessageData {
  id: number;
  userMessage: string;
  aiResponse: string;
  generatedSQL: string;
  confidence: number;
  queryResults: any[] | null;
  error: string | null;
  timestamp: string;
}

interface DatabaseSchema {
  [tableName: string]: {
    description: string;
    columns: string[];
  };
}

export default function Chat() {
  const [message, setMessage] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Get database schema
  const { data: schema } = useQuery<DatabaseSchema>({
    queryKey: ["/api/schema"],
  });

  // Get chat history
  const { data: chatHistory = [] } = useQuery<ChatMessageData[]>({
    queryKey: ["/api/chat/history"],
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (userMessage: string) => {
      const res = await apiRequest("POST", "/api/chat/message", { message: userMessage });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat/history"] });
      setMessage("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    },
  });

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  }, [message]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory, sendMessageMutation.isPending]);

  // Check connection status
  useEffect(() => {
    setIsConnected(!!schema);
  }, [schema]);

  const handleSendMessage = () => {
    if (!message.trim()) return;
    sendMessageMutation.mutate(message.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleQuickAction = (action: string) => {
    const quickActions: { [key: string]: string } = {
      "Show all tables": "Show me all the tables in the database",
      "Recent employees": "Show me employees hired in the last 3 months",
      "Top sales this month": "Show me the top 10 sales from this month",
      "Client summary": "Show me a summary of all clients with their total sales",
    };
    
    if (quickActions[action]) {
      setMessage(quickActions[action]);
      textareaRef.current?.focus();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Database className="text-white text-xl" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-slate-900">SQL Chat Assistant</h1>
                <p className="text-sm text-slate-500">Natural language to SQL queries</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className={`hidden md:flex items-center space-x-2 px-3 py-1 rounded-full ${isConnected ? 'bg-green-50' : 'bg-red-50'}`}>
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className={`text-sm font-medium ${isConnected ? 'text-green-700' : 'text-red-700'}`}>
                  {isConnected ? 'PostgreSQL Connected' : 'Database Disconnected'}
                </span>
              </div>
              <button className="text-slate-500 hover:text-slate-700 transition-colors">
                <Settings className="text-lg" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Chat Container */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
          {/* Database Schema Info */}
          {schema && (
            <div className="bg-slate-50 border-b border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-slate-700">Database Schema</h3>
                <button className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                  View Details
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {Object.keys(schema).map((tableName) => (
                  <span
                    key={tableName}
                    className="inline-flex items-center px-2 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-medium"
                  >
                    <Database className="mr-1 h-3 w-3" />
                    {tableName}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Chat Messages Area */}
          <div
            ref={chatContainerRef}
            className="overflow-y-auto p-6 space-y-6"
            style={{ height: "calc(100vh - 280px)" }}
          >
            {/* Welcome Message */}
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <Database className="text-white text-sm" />
              </div>
              <div className="flex-1 bg-blue-50 rounded-lg p-4 border border-blue-100">
                <div className="text-blue-900">
                  <p className="font-medium mb-2">Welcome to SQL Chat Assistant!</p>
                  <p className="text-sm text-blue-700">
                    I can help you write SQL queries using natural language. Try asking something like:
                  </p>
                  <div className="mt-3 space-y-1 text-sm">
                    <div className="text-blue-600 font-mono bg-blue-100 px-2 py-1 rounded">
                      "Show me all employees in the sales department"
                    </div>
                    <div className="text-blue-600 font-mono bg-blue-100 px-2 py-1 rounded">
                      "Find the top 5 clients by total sales"
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Chat History */}
            {chatHistory.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}

            {/* Loading Message */}
            {sendMessageMutation.isPending && (
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <Database className="text-white text-sm" />
                </div>
                <div className="flex-1 bg-blue-50 rounded-lg p-4 border border-blue-100">
                  <div className="flex items-center space-x-2">
                    <span className="text-blue-700">Analyzing your query...</span>
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Chat Input Area */}
          <div className="border-t border-slate-200 p-4 bg-slate-50">
            <div className="flex space-x-3">
              <div className="flex-1 relative">
                <Textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none transition-colors min-h-[60px]"
                  placeholder="Ask me anything about your database... (e.g., 'Show top 10 customers by revenue')"
                />
                <div className="absolute bottom-2 right-2 text-xs text-slate-400">
                  Press Enter to send
                </div>
              </div>
              <Button
                onClick={handleSendMessage}
                disabled={!message.trim() || sendMessageMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center justify-center min-w-[100px]"
              >
                <Send className="mr-2 h-4 w-4" />
                Send
              </Button>
            </div>

            {/* Quick Actions */}
            <div className="mt-3 flex flex-wrap gap-2">
              {["Show all tables", "Recent employees", "Top sales this month", "Client summary"].map((action) => (
                <button
                  key={action}
                  onClick={() => handleQuickAction(action)}
                  className="text-xs bg-white border border-slate-200 text-slate-600 px-3 py-1 rounded-full hover:bg-slate-50 transition-colors"
                >
                  {action}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Queries Today</p>
                <p className="text-2xl font-semibold text-slate-900">{chatHistory.length}</p>
              </div>
              <div className="bg-blue-50 p-2 rounded-lg">
                <Search className="text-blue-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Avg Response Time</p>
                <p className="text-2xl font-semibold text-slate-900">1.2s</p>
              </div>
              <div className="bg-green-50 p-2 rounded-lg">
                <Clock className="text-green-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Success Rate</p>
                <p className="text-2xl font-semibold text-slate-900">
                  {chatHistory.length > 0 
                    ? Math.round((chatHistory.filter(m => !m.error).length / chatHistory.length) * 100)
                    : 0}%
                </p>
              </div>
              <div className="bg-emerald-50 p-2 rounded-lg">
                <CheckCircle className="text-emerald-600" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
