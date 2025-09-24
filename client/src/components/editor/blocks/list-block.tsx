import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Block, ListBlockContent } from "@/types";

interface ListBlockProps {
  block: Block;
  isEditing: boolean;
  onUpdate: (content: any) => void;
  onDelete: () => void;
}

export default function ListBlock({ 
  block, 
  isEditing, 
  onUpdate, 
  onDelete 
}: ListBlockProps) {
  const content = block.content as ListBlockContent;
  const [items, setItems] = useState<string[]>(content?.items || [""]);
  const isNumbered = block.type === "numbered_list";

  useEffect(() => {
    const content = block.content as ListBlockContent;
    setItems(content?.items || [""]);
  }, [block.content]);

  const handleItemChange = (index: number, value: string) => {
    const newItems = [...items];
    newItems[index] = value;
    setItems(newItems);
    onUpdate({ items: newItems });
  };

  const handleAddItem = () => {
    const newItems = [...items, ""];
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
    } else if (e.key === "Backspace" && items[index] === "") {
      e.preventDefault();
      handleRemoveItem(index);
    }
  };

  if (!isEditing && items.every(item => !item.trim())) {
    return null;
  }

  if (!isEditing) {
    const ListComponent = isNumbered ? "ol" : "ul";
    return (
      <ListComponent 
        className={cn(
          "py-2 space-y-1",
          isNumbered ? "list-decimal list-inside" : "list-disc list-inside"
        )}
        data-testid={`list-block-${block.id}`}
      >
        {items
          .filter(item => item.trim())
          .map((item, index) => (
            <li key={index} className="text-foreground leading-relaxed">
              {item}
            </li>
          ))}
      </ListComponent>
    );
  }

  return (
    <div className="py-2">
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex items-center space-x-2">
            <span className="w-6 text-sm text-muted-foreground">
              {isNumbered ? `${index + 1}.` : "•"}
            </span>
            <Input
              value={item}
              onChange={(e) => handleItemChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              placeholder="List item"
              className="border-none p-0 focus-visible:ring-0 bg-transparent flex-1"
              data-testid={`input-list-item-${block.id}-${index}`}
            />
            {items.length > 1 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleRemoveItem(index)}
                className="w-6 h-6 p-0 text-muted-foreground hover:text-destructive"
                data-testid={`button-remove-item-${block.id}-${index}`}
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
          data-testid={`button-add-item-${block.id}`}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add item
        </Button>
      </div>
    </div>
  );
}
