import { useState, useEffect } from "react";
import { Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SQLCodeBlockProps {
  sql: string;
  onCopy?: () => void;
}

export function SQLCodeBlock({ sql = '', onCopy }: SQLCodeBlockProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  const handleCopy = () => {
    setCopied(true);
    onCopy?.();
  };

  // Simple SQL syntax highlighting
  const highlightSQL = (sql: string) => {
    if (!sql || typeof sql !== 'string') {
      return 'No SQL query generated';
    }
    
    const keywords = [
      'SELECT', 'FROM', 'WHERE', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'OUTER',
      'ON', 'GROUP', 'BY', 'ORDER', 'ASC', 'DESC', 'HAVING', 'LIMIT',
      'OFFSET', 'UNION', 'DISTINCT', 'AS', 'AND', 'OR', 'NOT', 'IN',
      'EXISTS', 'BETWEEN', 'LIKE', 'IS', 'NULL', 'COUNT', 'SUM', 'AVG',
      'MAX', 'MIN', 'CURRENT_DATE', 'INTERVAL'
    ];

    let highlighted = sql;
    
    // Highlight keywords
    keywords.forEach(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
      highlighted = highlighted.replace(regex, `<span class="text-green-400 font-medium">${keyword}</span>`);
    });

    // Highlight strings
    highlighted = highlighted.replace(/'([^']*)'/g, '<span class="text-red-400">\'$1\'</span>');
    
    // Highlight numbers
    highlighted = highlighted.replace(/\b\d+\b/g, '<span class="text-blue-400">$&</span>');
    
    // Highlight comments
    highlighted = highlighted.replace(/--.*$/gm, '<span class="text-gray-400 italic">$&</span>');

    return highlighted;
  };

  return (
    <div className="rounded-lg overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
        <span className="text-slate-300 text-sm font-medium">Generated SQL</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-colors"
        >
          {copied ? (
            <Check className="h-4 w-4" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </Button>
      </div>
      <div className="p-4 overflow-x-auto">
        <pre className="text-slate-200 font-mono text-sm leading-relaxed">
          <code 
            dangerouslySetInnerHTML={{ 
              __html: highlightSQL(sql)
            }}
          />
        </pre>
      </div>
    </div>
  );
}
