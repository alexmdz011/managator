import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  Search,
  Sparkles,
  Users,
  Building2,
  DoorOpen,
  Key,
  Wrench,
  FileText,
  Loader2,
} from "lucide-react";

interface SearchResult {
  id: number;
  type: "tenant" | "property" | "unit" | "lease" | "maintenance" | "document";
  title: string;
  subtitle?: string;
  href: string;
}

interface SearchResponse {
  results: SearchResult[];
}

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  tenant: Users,
  property: Building2,
  unit: DoorOpen,
  lease: Key,
  maintenance: Wrench,
  document: FileText,
};

const typeLabels: Record<string, string> = {
  tenant: "Tenant",
  property: "Property",
  unit: "Unit",
  lease: "Lease",
  maintenance: "Maintenance",
  document: "Document",
};

export default function GlobalSearch() {
  const [, navigate] = useLocation();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  const fetchResults = useCallback(async (searchQuery: string) => {
    if (searchQuery.trim().length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
      if (response.ok) {
        const data: SearchResponse = await response.json();
        setResults(data.results || []);
      }
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      fetchResults(query);
    }, 200);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query, fetchResults]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (result: SearchResult) => {
    navigate(result.href);
    setIsOpen(false);
    setQuery("");
  };

  const handleAskAI = () => {
    const trimmedQuery = query.trim();
    if (trimmedQuery) {
      navigate(`/manager/ai?q=${encodeURIComponent(trimmedQuery)}`);
    } else {
      navigate("/manager/ai");
    }
    setIsOpen(false);
    setQuery("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const totalItems = results.length + 1;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < totalItems - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : totalItems - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < results.length) {
        handleSelect(results[selectedIndex]);
      } else if (selectedIndex === results.length) {
        handleAskAI();
      } else if (selectedIndex === -1) {
        if (results.length > 0) {
          handleSelect(results[0]);
        } else {
          handleAskAI();
        }
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const showDropdown = isOpen && (query.trim().length >= 2 || query.trim().length > 0);

  return (
    <div ref={containerRef} className="relative flex-1 md:max-w-md">
      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
      <Input
        ref={inputRef}
        type="text"
        placeholder="Search for tenants, units, leases, documents, and more..."
        className="w-full bg-secondary/50 pl-9 focus-visible:ring-1"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsOpen(true);
          setSelectedIndex(-1);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        data-testid="input-global-search"
      />

      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-popover border rounded-lg shadow-lg z-50 overflow-hidden">
          {loading && (
            <div className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Searching...
            </div>
          )}

          {!loading && results.length > 0 && (
            <div className="max-h-[300px] overflow-y-auto">
              {results.map((result, index) => {
                const Icon = typeIcons[result.type] || FileText;
                return (
                  <button
                    key={`${result.type}-${result.id}`}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-accent transition-colors",
                      selectedIndex === index && "bg-accent"
                    )}
                    onClick={() => handleSelect(result)}
                    data-testid={`search-result-${result.type}-${result.id}`}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{result.title}</div>
                      {result.subtitle && (
                        <div className="text-xs text-muted-foreground truncate">{result.subtitle}</div>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {typeLabels[result.type]}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {!loading && query.trim().length >= 2 && results.length === 0 && (
            <div className="px-3 py-2 text-sm text-muted-foreground">
              No results found
            </div>
          )}

          <div className="border-t">
            <button
              className={cn(
                "w-full flex items-center gap-3 px-3 py-3 text-left hover:bg-accent transition-colors",
                selectedIndex === results.length && "bg-accent"
              )}
              onClick={handleAskAI}
              data-testid="search-ask-ai"
            >
              <div className="h-6 w-6 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
              </div>
              <div className="flex-1">
                <span className="text-sm font-medium">Ask AI Agent</span>
                {query.trim() && (
                  <span className="text-sm text-muted-foreground">: {query.trim()}</span>
                )}
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
