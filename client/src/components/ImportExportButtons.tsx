import type { ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Download, Upload, FileDown, FileUp, HelpCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface FieldInfo {
  name: string;
  required: boolean;
  type: string;
  description?: string;
}

interface ImportExportButtonsProps {
  entityName: string;
  entityNamePlural: string;
  data: any[];
  fields: FieldInfo[];
  onImport: (data: any[]) => Promise<void>;
  exportFileName?: string;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function escapeCSVValue(value: any): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function ImportExportButtons({
  entityName,
  entityNamePlural,
  data,
  fields,
  onImport,
  exportFileName
}: ImportExportButtonsProps) {
  const { toast } = useToast();

  const downloadTemplate = () => {
    const headers = fields.map(f => f.name).join(',');
    const exampleRow = fields.map(f => {
      if (f.type === 'number') return '0';
      if (f.type === 'boolean') return 'false';
      if (f.type === 'date') return '2024-01-01';
      return `Example ${f.name}`;
    }).join(',');
    
    const csv = `${headers}\n${exampleRow}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${entityName.toLowerCase()}_import_template.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Template downloaded", description: "Fill in the template and import it back." });
  };

  const exportData = () => {
    if (data.length === 0) {
      toast({ title: "No data to export", variant: "destructive" });
      return;
    }

    const headers = fields.map(f => f.name).join(',');
    const rows = data.map(item => 
      fields.map(f => escapeCSVValue(item[f.name])).join(',')
    ).join('\n');

    const csv = `${headers}\n${rows}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = exportFileName || `${entityNamePlural.toLowerCase()}_export.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Export complete", description: `${data.length} ${entityNamePlural.toLowerCase()} exported.` });
  };

  const handleImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        let text = event.target?.result as string;
        
        if (text.charCodeAt(0) === 0xFEFF) {
          text = text.slice(1);
        }
        
        const lines = text.split(/\r?\n/).filter(line => line.trim());
        if (lines.length < 2) {
          toast({ title: "Invalid file", description: "File must have headers and at least one data row.", variant: "destructive" });
          return;
        }

        const headers = parseCSVLine(lines[0]);
        const requiredFields = fields.filter(f => f.required);
        const missingRequired = requiredFields.filter(f => 
          !headers.some(h => h.toLowerCase() === f.name.toLowerCase())
        );
        
        if (missingRequired.length > 0) {
          toast({ 
            title: "Missing required fields", 
            description: `Missing: ${missingRequired.map(f => f.name).join(', ')}`, 
            variant: "destructive" 
          });
          return;
        }

        const importData = lines.slice(1).map((line, lineIdx) => {
          const values = parseCSVLine(line);
          const obj: any = {};
          
          headers.forEach((header, idx) => {
            const field = fields.find(f => f.name.toLowerCase() === header.toLowerCase());
            if (field) {
              let value: any = values[idx] || '';
              
              if (field.type === 'number') {
                value = parseFloat(value) || 0;
              } else if (field.type === 'boolean') {
                value = value.toLowerCase() === 'true' || value === '1';
              }
              
              obj[field.name] = value;
            }
          });
          
          return obj;
        });

        const invalidRows = importData.filter((row, idx) => {
          return requiredFields.some(f => !row[f.name] || row[f.name] === '');
        });
        
        if (invalidRows.length > 0) {
          toast({ 
            title: "Validation error", 
            description: `${invalidRows.length} row(s) have missing required fields.`, 
            variant: "destructive" 
          });
          return;
        }

        await onImport(importData);
        toast({ title: "Import successful", description: `${importData.length} ${entityNamePlural.toLowerCase()} imported.` });
      } catch (error: any) {
        toast({ title: "Import failed", description: error.message || "Failed to parse file.", variant: "destructive" });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const requiredFields = fields.filter(f => f.required);
  const optionalFields = fields.filter(f => !f.required);

  return (
    <div className="flex items-center gap-2">
      <TooltipProvider>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" data-testid={`button-import-${entityName.toLowerCase()}`}>
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            <div className="p-3 space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <FileUp className="h-4 w-4" />
                Import {entityNamePlural}
              </div>
              
              <div className="space-y-2">
                <div className="text-xs text-muted-foreground">Required fields:</div>
                <div className="flex flex-wrap gap-1">
                  {requiredFields.map(f => (
                    <Tooltip key={f.name}>
                      <TooltipTrigger asChild>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary/10 text-primary text-xs rounded">
                          {f.name}
                          <HelpCircle className="h-3 w-3 opacity-50" />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-[200px]">
                        <p className="text-xs">{f.description || `${f.type} field`}</p>
                      </TooltipContent>
                    </Tooltip>
                  ))}
                </div>
              </div>

              {optionalFields.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs text-muted-foreground">Optional fields:</div>
                  <div className="flex flex-wrap gap-1">
                    {optionalFields.map(f => (
                      <Tooltip key={f.name}>
                        <TooltipTrigger asChild>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-muted text-muted-foreground text-xs rounded">
                            {f.name}
                            <HelpCircle className="h-3 w-3 opacity-50" />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-[200px]">
                          <p className="text-xs">{f.description || `${f.type} field`}</p>
                        </TooltipContent>
                      </Tooltip>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <DropdownMenuSeparator />
            
            <DropdownMenuItem onClick={downloadTemplate} className="cursor-pointer">
              <FileDown className="h-4 w-4 mr-2" />
              Download Template
            </DropdownMenuItem>
            
            <DropdownMenuItem asChild className="cursor-pointer">
              <label className="flex items-center w-full cursor-pointer">
                <FileUp className="h-4 w-4 mr-2" />
                Upload CSV File
                <input
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={handleImport}
                />
              </label>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TooltipProvider>

      <Button variant="outline" size="sm" onClick={exportData} data-testid={`button-export-${entityName.toLowerCase()}`}>
        <Download className="h-4 w-4 mr-2" />
        Export
      </Button>
    </div>
  );
}
