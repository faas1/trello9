import { useState, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Block, HeadingBlockContent } from "@/types";

interface HeadingBlockProps {
  block: Block;
  isEditing: boolean;
  onUpdate: (content: any) => void;
  onDelete: () => void;
}

export default function HeadingBlock({ 
  block, 
  isEditing, 
  onUpdate, 
  onDelete 
}: HeadingBlockProps) {
  const content = block.content as HeadingBlockContent;
  const [text, setText] = useState(content?.text || "");
  const [level, setLevel] = useState(content?.level || 1);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const content = block.content as HeadingBlockContent;
    setText(content?.text || "");
    setLevel(content?.level || 1);
  }, [block.content]);

  const handleTextChange = (value: string) => {
    setText(value);
    onUpdate({ text: value, level });
  };

  const handleLevelChange = (newLevel: number) => {
    setLevel(newLevel);
    onUpdate({ text, level: newLevel });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && text === "") {
      e.preventDefault();
      onDelete();
    }
  };

  const getHeadingStyles = (level: number) => {
    switch (level) {
      case 1:
        return "text-3xl font-bold";
      case 2:
        return "text-2xl font-semibold";
      case 3:
        return "text-xl font-semibold";
      default:
        return "text-3xl font-bold";
    }
  };

  if (!isEditing && !text) {
    return null;
  }

  if (!isEditing) {
    const HeadingComponent = `h${level}` as keyof JSX.IntrinsicElements;
    return (
      <HeadingComponent 
        className={cn(getHeadingStyles(level), "py-2 text-foreground")}
        data-testid={`heading-block-${block.id}`}
      >
        {text}
      </HeadingComponent>
    );
  }

  return (
    <div className="py-2">
      <div className="flex items-center space-x-2 mb-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="outline" 
              size="sm" 
              className="h-8"
              data-testid={`button-heading-level-${block.id}`}
            >
              H{level}
              <ChevronDown className="w-3 h-3 ml-1" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {[1, 2, 3].map((headerLevel) => (
              <DropdownMenuItem
                key={headerLevel}
                onClick={() => handleLevelChange(headerLevel)}
                data-testid={`button-heading-${headerLevel}`}
              >
                <span className={getHeadingStyles(headerLevel)}>
                  Heading {headerLevel}
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      
      <Input
        ref={inputRef}
        value={text}
        onChange={(e) => handleTextChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Heading"
        className={cn(
          "border-none p-0 focus-visible:ring-0 bg-transparent",
          getHeadingStyles(level)
        )}
        data-testid={`input-heading-${block.id}`}
      />
    </div>
  );
}
