import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from "lucide-react";

interface DataTableProps<T> {
  data: T[];
  columns: {
    header: string;
    accessorKey?: keyof T;
    cell?: (item: T) => React.ReactNode;
    className?: string;
  }[];
  title?: string;
  action?: React.ReactNode;
  searchPlaceholder?: string;
  onRowClick?: (item: T) => void;
}

export function DataTable<T>({ data, columns, title, action, searchPlaceholder = "Search...", onRowClick }: DataTableProps<T>) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative w-full">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={searchPlaceholder}
              className="pl-9 bg-card border-sidebar-border"
            />
          </div>
          <Button variant="outline" size="icon" className="shrink-0 border-sidebar-border">
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>
        {action}
      </div>
      
      <div className="rounded-md border border-sidebar-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="border-sidebar-border hover:bg-transparent">
              {columns.map((col, i) => (
                <TableHead key={i} className={col.className}>
                  {col.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item, i) => (
              <TableRow 
                key={i} 
                className={`border-sidebar-border hover:bg-accent/50 ${onRowClick ? 'cursor-pointer' : ''}`}
                onClick={() => onRowClick?.(item)}
              >
                {columns.map((col, j) => (
                  <TableCell key={j} className={col.className}>
                    {col.cell ? col.cell(item) : (item as any)[col.accessorKey!]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between px-2">
        <div className="text-xs text-muted-foreground">
          Showing <strong>1-10</strong> of <strong>{data.length}</strong>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" className="h-8 w-8 p-0 border-sidebar-border" disabled>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" className="h-8 w-8 p-0 border-sidebar-border">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
