import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Block, TodoBlockContent } from "@/types";

interface TodoItem {
  text: string;
  checked: boolean;
}

interface TodoBlockProps {
  block: Block;
  isEditing: boolean;
  onUpdate: (content: any) => void;
  onDelete: () => void;
}

export default function TodoBlock({ 
  block, 
  isEditing, 
  onUpdate, 
  onDelete 
}: TodoBlockProps) {
  const content = block.content as TodoBlockContent;
  const [items, setItems] = useState<TodoItem[]>(
    content?.items || [{ text: "", checked: false }]
  );

  useEffect(() => {
    const content = block.content as TodoBlockContent;
    setItems(content?.items || [{ text: "", checked: false }]);
  }, [block.content]);

  const handleItemChange = (index: number, text: string) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], text };
    setItems(newItems);
    onUpdate({ items: newItems });
  };

  const handleItemCheck = (index: number, checked: boolean) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], checked };
    setItems(newItems);
    onUpdate({ items: newItems });
  };

  const handleAddItem = () => {
    const newItems = [...items, { text: "", checked: false }];
    setItems(newItems);
    onUpdate({ items: newItems });
  };

  const handleRemoveItem = (index: number) => {
    if (items.length === 1) {
      onDelete();
      return;
    }
    
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
    onUpdate({ items: newItems });
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddItem();
    } else if (e.key === "Backspace" && items[index].text === "") {
      e.preventDefault();
      handleRemoveItem(index);
    }
  };

  if (!isEditing && items.every(item => !item.text.trim())) {
    return null;
  }

  if (!isEditing) {
    return (
      <div className="py-2 space-y-2" data-testid={`todo-block-${block.id}`}>
        {items
          .filter(item => item.text.trim())
          .map((item, index) => (
            <div key={index} className="flex items-center space-x-3">
              <Checkbox
                checked={item.checked}
                onCheckedChange={(checked) => handleItemCheck(index, checked as boolean)}
                data-testid={`checkbox-todo-${block.id}-${index}`}
              />
              <span 
                className={cn(
                  "flex-1 leading-relaxed",
                  item.checked ? "line-through text-muted-foreground" : "text-foreground"
                )}
              >
                {item.text}
              </span>
            </div>
          ))}
      </div>
    );
  }

  return (
    <div className="py-2">
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex items-center space-x-3">
            <Checkbox
              checked={item.checked}
              onCheckedChange={(checked) => handleItemCheck(index, checked as boolean)}
              data-testid={`checkbox-todo-${block.id}-${index}`}
            />
            <Input
              value={item.text}
              onChange={(e) => handleItemChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              placeholder="To-do item"
              className={cn(
                "border-none p-0 focus-visible:ring-0 bg-transparent flex-1",
                item.checked && "line-through text-muted-foreground"
              )}
              data-testid={`input-todo-${block.id}-${index}`}
            />
            {items.length > 1 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleRemoveItem(index)}
                className="w-6 h-6 p-0 text-muted-foreground hover:text-destructive"
                data-testid={`button-remove-todo-${block.id}-${index}`}
              >
                <X className="w-3 h-3" />
              </Button>
            )}
          </div>
        ))}
        
        <Button
          variant="ghost"
          size="sm"
          onClick={handleAddItem}
          className="text-muted-foreground hover:text-foreground ml-6"
          data-testid={`button-add-todo-${block.id}`}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add to-do
        </Button>
      </div>
    </div>
  );
}
