// client/src/shared/components/patterns/FilterBar.tsx
import { Card, CardContent } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Filter } from "lucide-react";

interface FilterOption {
  label: string;
  value: string;
  count?: number;
}

interface FilterBarProps {
  label?: string;
  options: FilterOption[];
  activeFilter: string;
  onFilterChange: (value: string) => void;
}

export function FilterBar({ label = "Filter", options, activeFilter, onFilterChange }: FilterBarProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium">{label}:</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            {options.map((option) => (
              <Button
                key={option.value}
                variant={activeFilter === option.value ? "default" : "outline"}
                size="sm"
                onClick={() => onFilterChange(option.value)}
                className="transition-all duration-200"
              >
                {option.label}
                {option.count !== undefined && (
                  <span className="ml-1.5 opacity-70">({option.count})</span>
                )}
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
