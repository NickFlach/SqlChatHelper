import { useState } from "react";
import { User, Database, Copy, Play, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { SQLCodeBlock } from "./sql-code-block";
import { QueryResultsTable } from "./query-results-table";

interface ChatMessageProps {
  message: {
    id: number;
    userMessage: string;
    aiResponse: string;
    generatedSQL: string;
    confidence: number;
    queryResults: any[] | null;
    error: string | null;
    timestamp: string;
  };
}

export function ChatMessage({ message }: ChatMessageProps) {
  const [isExecuting, setIsExecuting] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const executeQueryMutation = useMutation({
    mutationFn: async (sql: string) => {
      const res = await apiRequest("POST", "/api/query/execute", { sql });
      return await res.json();
    },
    onSuccess: (data) => {
      // Update the message with new results
      queryClient.invalidateQueries({ queryKey: ["/api/chat/history"] });
      toast({
        title: "Query executed successfully",
        description: `Returned ${data.results.length} rows`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Query execution failed",
        description: error.message || "Failed to execute query",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsExecuting(false);
    },
  });

  const handleCopySQL = async () => {
    try {
      await navigator.clipboard.writeText(message.generatedSQL || '');
      toast({
        title: "Copied to clipboard",
        description: "SQL query copied successfully",
      });
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Could not copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const handleExecuteQuery = () => {
    setIsExecuting(true);
    executeQueryMutation.mutate(message.generatedSQL);
  };

  return (
    <>
      {/* User Message */}
      <div className="flex items-start space-x-3 justify-end">
        <div className="flex-1 max-w-2xl bg-slate-100 rounded-lg p-4 border border-slate-200">
          <p className="text-slate-900">{message.userMessage}</p>
        </div>
        <div className="flex-shrink-0 w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center">
          <User className="text-white text-sm" />
        </div>
      </div>

      {/* AI Response */}
      <div className="flex items-start space-x-3 animate-in slide-in-from-bottom duration-300">
        <div className="flex-shrink-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
          <Database className="text-white text-sm" />
        </div>
        <div className="flex-1 bg-blue-50 rounded-lg border border-blue-100 overflow-hidden">
          <div className="p-4">
            <p className="text-blue-900 mb-3">{message.aiResponse}</p>

            {/* SQL Code Block */}
            <SQLCodeBlock 
              sql={message.generatedSQL}
              onCopy={handleCopySQL}
            />

            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center space-x-4">
                <Button
                  onClick={handleExecuteQuery}
                  disabled={isExecuting || executeQueryMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  <Play className="mr-2 h-4 w-4" />
                  {isExecuting || executeQueryMutation.isPending ? "Executing..." : "Execute Query"}
                </Button>
                
                {message.confidence && (
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-blue-600">Confidence:</span>
                    <div className="flex items-center space-x-1">
                      <div className="w-16 h-2 bg-blue-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-600 transition-all duration-300"
                          style={{ width: `${message.confidence * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-blue-700 font-medium">
                        {Math.round(message.confidence * 100)}%
                      </span>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                {message.error ? (
                  <div className="flex items-center text-red-600 text-xs">
                    <AlertCircle className="mr-1 h-3 w-3" />
                    Query failed
                  </div>
                ) : message.queryResults ? (
                  <div className="flex items-center text-green-600 text-xs">
                    <CheckCircle className="mr-1 h-3 w-3" />
                    {message.queryResults.length} rows
                  </div>
                ) : null}
                <span className="text-xs text-blue-600">Read-only execution enabled</span>
              </div>
            </div>
          </div>

          {/* Query Results or Error */}
          {message.error && (
            <div className="border-t border-red-200 bg-red-50 p-4">
              <div className="flex items-center space-x-2 mb-2">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <h4 className="font-medium text-red-900">Query Error</h4>
              </div>
              <p className="text-sm text-red-700 font-mono bg-red-100 p-2 rounded">
                {message.error}
              </p>
            </div>
          )}

          {message.queryResults && (
            <QueryResultsTable 
              results={message.queryResults}
              title="Query Results"
            />
          )}
        </div>
      </div>
    </>
  );
}
