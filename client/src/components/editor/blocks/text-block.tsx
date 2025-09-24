import { useState, useRef, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { Block, TextBlockContent } from "@/types";

interface TextBlockProps {
  block: Block;
  isEditing: boolean;
  onUpdate: (content: any) => void;
  onDelete: () => void;
  variant?: "text" | "quote";
}

export default function TextBlock({ 
  block, 
  isEditing, 
  onUpdate, 
  onDelete,
  variant = "text" 
}: TextBlockProps) {
  const content = block.content as TextBlockContent;
  const [text, setText] = useState(content?.text || "");
  const [isActive, setIsActive] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const content = block.content as TextBlockContent;
    setText(content?.text || "");
  }, [block.content]);

  const handleChange = (value: string) => {
    setText(value);
    onUpdate({ text: value });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && text === "") {
      e.preventDefault();
      onDelete();
    }
  };

  const autoResize = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  };

  useEffect(() => {
    autoResize();
  }, [text]);

  if (!isEditing && !text) {
    return null;
  }

  if (!isEditing) {
    return (
      <div 
        className={cn(
          "py-2 leading-relaxed",
          variant === "quote" && "border-l-4 border-border pl-4 italic text-muted-foreground"
        )}
        data-testid={`text-block-${block.id}`}
      >
        {text.split('\n').map((line: string, index: number) => (
          <p key={index} className={index > 0 ? "mt-2" : ""}>
            {line || "\u00A0"}
          </p>
        ))}
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "py-2",
        variant === "quote" && "border-l-4 border-border pl-4"
      )}
    >
      <Textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsActive(true)}
        onBlur={() => setIsActive(false)}
        placeholder={variant === "quote" ? "Type a quote..." : "Type something..."}
        className={cn(
          "resize-none border-none p-0 focus-visible:ring-0 bg-transparent",
          "min-h-[1.5rem] leading-relaxed",
          variant === "quote" && "italic text-muted-foreground"
        )}
        data-testid={`textarea-block-${block.id}`}
      />
    </div>
  );
}
