/**
 * QuerySection - Research query input component
 * Handles query input and depth selection
 */

import { Search, Loader2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle } from "lucide-react";

interface QuerySectionProps {
  query: string;
  depth: "basic" | "medium" | "deep";
  isLoading: boolean;
  validationError: string | null;
  onQueryChange: (query: string) => void;
  onDepthChange: (depth: "basic" | "medium" | "deep") => void;
  onSubmit: () => void;
}

export function QuerySection({
  query,
  depth,
  isLoading,
  validationError,
  onQueryChange,
  onDepthChange,
  onSubmit,
}: QuerySectionProps) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isLoading) {
      onSubmit();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="What would you like to research?"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            className="pl-10 h-12 text-lg"
          />
        </div>

        <Select value={depth} onValueChange={onDepthChange} disabled={isLoading}>
          <SelectTrigger className="w-full sm:w-[180px] h-12">
            <Zap className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="basic">Basic (1 iteration)</SelectItem>
            <SelectItem value="medium">Medium (2 iterations)</SelectItem>
            <SelectItem value="deep">Deep (3 iterations)</SelectItem>
          </SelectContent>
        </Select>

        <Button onClick={onSubmit} disabled={isLoading} size="lg" className="h-12 px-8">
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Researching...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4 mr-2" />
              Research
            </>
          )}
        </Button>
      </div>

      {validationError && (
        <div className="flex items-center gap-2 text-sm text-red-500">
          <AlertCircle className="w-4 h-4" />
          {validationError}
        </div>
      )}
    </div>
  );
}