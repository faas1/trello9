import { useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Palette } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Block, CalloutBlockContent } from "@/types";

interface CalloutBlockProps {
  block: Block;
  isEditing: boolean;
  onUpdate: (content: any) => void;
  onDelete: () => void;
}

const calloutColors = [
  { name: "Blue", value: "blue", bg: "bg-blue-50 dark:bg-blue-950/30", border: "border-blue-200 dark:border-blue-800" },
  { name: "Green", value: "green", bg: "bg-green-50 dark:bg-green-950/30", border: "border-green-200 dark:border-green-800" },
  { name: "Yellow", value: "yellow", bg: "bg-yellow-50 dark:bg-yellow-950/30", border: "border-yellow-200 dark:border-yellow-800" },
  { name: "Red", value: "red", bg: "bg-red-50 dark:bg-red-950/30", border: "border-red-200 dark:border-red-800" },
  { name: "Purple", value: "purple", bg: "bg-purple-50 dark:bg-purple-950/30", border: "border-purple-200 dark:border-purple-800" },
  { name: "Gray", value: "gray", bg: "bg-gray-50 dark:bg-gray-950/30", border: "border-gray-200 dark:border-gray-800" },
];

const emojis = ["💡", "⚠️", "ℹ️", "✅", "❌", "📝", "🔥", "⭐", "📌", "🎯"];

export default function CalloutBlock({ 
  block, 
  isEditing, 
  onUpdate, 
  onDelete 
}: CalloutBlockProps) {
  const content = block.content as CalloutBlockContent;
  const [text, setText] = useState(content?.text || "");
  const [emoji, setEmoji] = useState(content?.emoji || "💡");
  const [background, setBackground] = useState(content?.background || "blue");

  useEffect(() => {
    const content = block.content as CalloutBlockContent;
    setText(content?.text || "");
    setEmoji(content?.emoji || "💡");
    setBackground(content?.background || "blue");
  }, [block.content]);

  const handleTextChange = (value: string) => {
    setText(value);
    onUpdate({ text: value, emoji, background });
  };

  const handleEmojiChange = (newEmoji: string) => {
    setEmoji(newEmoji);
    onUpdate({ text, emoji: newEmoji, background });
  };

  const handleBackgroundChange = (newBackground: string) => {
    setBackground(newBackground);
    onUpdate({ text, emoji, background: newBackground });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && text === "") {
      e.preventDefault();
      onDelete();
    }
  };

  const currentColor = calloutColors.find(c => c.value === background) || calloutColors[0];

  if (!isEditing && !text) {
    return null;
  }

  if (!isEditing) {
    return (
      <div 
        className={cn(
          "border-l-4 p-4 rounded-r-lg my-2",
          currentColor.bg,
          currentColor.border
        )}
        data-testid={`callout-block-${block.id}`}
      >
        <div className="flex items-start space-x-3">
          <span className="text-lg flex-shrink-0">{emoji}</span>
          <div className="flex-1 leading-relaxed">
            {text.split('\n').map((line: string, index: number) => (
              <p key={index} className={index > 0 ? "mt-2" : ""}>
                {line || "\u00A0"}
              </p>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "border-l-4 p-4 rounded-r-lg my-2",
        currentColor.bg,
        currentColor.border
      )}
    >
      <div className="flex items-center space-x-2 mb-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 px-2"
              data-testid={`button-emoji-${block.id}`}
            >
              {emoji}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <div className="grid grid-cols-5 gap-1 p-2">
              {emojis.map((emojiOption) => (
                <DropdownMenuItem
                  key={emojiOption}
                  onClick={() => handleEmojiChange(emojiOption)}
                  className="p-2 text-center justify-center"
                  data-testid={`button-emoji-${emojiOption}`}
                >
                  {emojiOption}
                </DropdownMenuItem>
              ))}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8"
              data-testid={`button-color-${block.id}`}
            >
              <Palette className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {calloutColors.map((color) => (
              <DropdownMenuItem
                key={color.value}
                onClick={() => handleBackgroundChange(color.value)}
                data-testid={`button-color-${color.value}`}
              >
                <div className={cn("w-4 h-4 rounded mr-2", color.bg, color.border, "border")} />
                {color.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      
      <Textarea
        value={text}
        onChange={(e) => handleTextChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type something inside this callout..."
        className="resize-none border-none p-0 focus-visible:ring-0 bg-transparent leading-relaxed"
        data-testid={`textarea-callout-${block.id}`}
      />
    </div>
  );
}
