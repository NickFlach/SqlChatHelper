import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface QueryResultsTableProps {
  results: any[];
  title?: string;
}

export function QueryResultsTable({ results, title = "Results" }: QueryResultsTableProps) {
  if (!results || results.length === 0) {
    return (
      <div className="border-t border-blue-200 bg-white p-4">
        <div className="text-center py-8">
          <p className="text-slate-500">No results found</p>
        </div>
      </div>
    );
  }

  const columns = Object.keys(results[0]);

  const formatValue = (value: any) => {
    if (value === null || value === undefined) {
      return <span className="text-slate-400 italic">null</span>;
    }
    if (typeof value === 'boolean') {
      return value ? 'true' : 'false';
    }
    if (typeof value === 'number') {
      return value.toLocaleString();
    }
    if (value instanceof Date) {
      return value.toLocaleDateString();
    }
    if (typeof value === 'string' && value.match(/^\d{4}-\d{2}-\d{2}/)) {
      // Format date strings
      return new Date(value).toLocaleDateString();
    }
    return String(value);
  };

  return (
    <div className="border-t border-blue-200 bg-white">
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-medium text-slate-900">{title}</h4>
          <span className="text-sm text-slate-500">
            {results.length} row{results.length !== 1 ? 's' : ''} returned
          </span>
        </div>
        
        <div className="overflow-x-auto max-h-96 border border-slate-200 rounded-lg">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                {columns.map((column) => (
                  <TableHead 
                    key={column}
                    className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider border-b border-slate-200"
                  >
                    {column.replace(/_/g, ' ')}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((row, index) => (
                <TableRow key={index} className="hover:bg-slate-50">
                  {columns.map((column) => (
                    <TableCell 
                      key={column}
                      className="px-3 py-3 text-sm text-slate-900 border-b border-slate-100"
                    >
                      {formatValue(row[column])}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
