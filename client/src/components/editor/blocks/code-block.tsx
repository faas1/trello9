import { useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Code, ChevronDown, Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Block, CodeBlockContent } from "@/types";

interface CodeBlockProps {
  block: Block;
  isEditing: boolean;
  onUpdate: (content: any) => void;
  onDelete: () => void;
}

const languages = [
  { name: "JavaScript", value: "javascript" },
  { name: "TypeScript", value: "typescript" },
  { name: "Python", value: "python" },
  { name: "Java", value: "java" },
  { name: "C++", value: "cpp" },
  { name: "HTML", value: "html" },
  { name: "CSS", value: "css" },
  { name: "SQL", value: "sql" },
  { name: "JSON", value: "json" },
  { name: "Plain Text", value: "text" },
];

export default function CodeBlock({ 
  block, 
  isEditing, 
  onUpdate, 
  onDelete 
}: CodeBlockProps) {
  const content = block.content as CodeBlockContent;
  const [text, setText] = useState(content?.text || "");
  const [language, setLanguage] = useState(content?.language || "javascript");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const content = block.content as CodeBlockContent;
    setText(content?.text || "");
    setLanguage(content?.language || "javascript");
  }, [block.content]);

  const handleTextChange = (value: string) => {
    setText(value);
    onUpdate({ text: value, language });
  };

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    onUpdate({ text, language: newLanguage });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const textarea = e.target as HTMLTextAreaElement;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newText = text.substring(0, start) + "  " + text.substring(end);
      setText(newText);
      onUpdate({ text: newText, language });
      
      // Reset cursor position
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 2;
      }, 0);
    } else if (e.key === "Backspace" && text === "") {
      e.preventDefault();
      onDelete();
    }
  };

  const currentLanguage = languages.find(lang => lang.value === language) || languages[0];

  if (!isEditing && !text) {
    return null;
  }

  if (!isEditing) {
    return (
      <div className="bg-gray-900 dark:bg-gray-950 rounded-lg my-2 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 bg-gray-800 dark:bg-gray-900 border-b border-gray-700">
          <div className="flex items-center space-x-2">
            <Code className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400">{currentLanguage.name}</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="text-gray-400 hover:text-gray-200 h-6"
            data-testid={`button-copy-${block.id}`}
          >
            {copied ? (
              <Check className="w-3 h-3" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
          </Button>
        </div>
        <pre 
          className="p-4 overflow-x-auto text-gray-100 text-sm leading-relaxed"
          data-testid={`code-block-${block.id}`}
        >
          <code>{text}</code>
        </pre>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 dark:bg-gray-950 rounded-lg my-2 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 bg-gray-800 dark:bg-gray-900 border-b border-gray-700">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-gray-400 hover:text-gray-200 h-6"
              data-testid={`button-language-${block.id}`}
            >
              <Code className="w-4 h-4 mr-2" />
              {currentLanguage.name}
              <ChevronDown className="w-3 h-3 ml-1" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {languages.map((lang) => (
              <DropdownMenuItem
                key={lang.value}
                onClick={() => handleLanguageChange(lang.value)}
                data-testid={`button-lang-${lang.value}`}
              >
                {lang.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="text-gray-400 hover:text-gray-200 h-6"
          data-testid={`button-copy-${block.id}`}
        >
          {copied ? (
            <Check className="w-3 h-3" />
          ) : (
            <Copy className="w-3 h-3" />
          )}
        </Button>
      </div>
      
      <Textarea
        value={text}
        onChange={(e) => handleTextChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type your code here..."
        className="resize-none border-none p-4 focus-visible:ring-0 bg-transparent text-gray-100 font-mono text-sm leading-relaxed min-h-[120px]"
        style={{ fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace' }}
        data-testid={`textarea-code-${block.id}`}
      />
    </div>
  );
}
