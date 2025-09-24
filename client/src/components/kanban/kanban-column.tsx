import { useState } from "react";
import { Droppable } from "@hello-pangea/dnd";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, MoreHorizontal } from "lucide-react";
import KanbanCardEnhanced from "./kanban-card-enhanced";
import type { BoardList, BoardCard } from "@shared/schema";

interface KanbanColumnProps {
  list: BoardList;
  cards: BoardCard[];
  onCreateCard: (listId: string, title: string, description?: string) => void;
  onUpdateCard: (id: string, data: any) => void;
  onDeleteCard?: (id: string) => void;
  onCopyCard?: (id: string) => void;
  onArchiveCard?: (id: string) => void;
}

export default function KanbanColumn({
  list,
  cards,
  onCreateCard,
  onUpdateCard,
  onDeleteCard,
  onCopyCard,
  onArchiveCard,
}: KanbanColumnProps) {
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState("");
  const [newCardDescription, setNewCardDescription] = useState("");

  const handleCreateCard = () => {
    if (newCardTitle.trim()) {
      onCreateCard(
        list.id,
        newCardTitle.trim(),
        newCardDescription.trim() || undefined
      );
      setNewCardTitle("");
      setNewCardDescription("");
      setIsAddingCard(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleCreateCard();
    } else if (e.key === "Escape") {
      setIsAddingCard(false);
      setNewCardTitle("");
      setNewCardDescription("");
    }
  };

  return (
    <div className="flex-shrink-0 w-72" data-testid={`kanban-column-${list.id}`}>
      <div className="bg-muted rounded-lg p-3">
        {/* Column Header */}
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-foreground" data-testid={`text-list-title-${list.id}`}>
            {list.title}
          </h3>
          <div className="flex items-center space-x-1">
            <span className="text-xs text-muted-foreground bg-muted-foreground/10 px-2 py-1 rounded">
              {cards.length}
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-6 h-6 p-0 text-muted-foreground hover:text-foreground"
                  data-testid={`button-list-menu-${list.id}`}
                >
                  <MoreHorizontal className="w-3 h-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem data-testid={`button-edit-list-${list.id}`}>
                  Edit list
                </DropdownMenuItem>
                <DropdownMenuItem 
                  className="text-destructive"
                  data-testid={`button-delete-list-${list.id}`}
                >
                  Delete list
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Cards */}
        <Droppable droppableId={list.id}>
          {(provided, snapshot) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={`space-y-2 min-h-[20px] ${
                snapshot.isDraggingOver ? "bg-primary/10 rounded-md" : ""
              }`}
            >
              {cards.map((card, index) => (
                <KanbanCardEnhanced
                  key={card.id}
                  card={card}
                  index={index}
                  onUpdate={onUpdateCard}
                  onDelete={onDeleteCard}
                  onCopy={onCopyCard}
                  onArchive={onArchiveCard}
                />
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>

        {/* Add Card */}
        {isAddingCard ? (
          <div className="mt-2 space-y-2">
            <Input
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Enter a title for this card..."
              autoFocus
              data-testid={`input-new-card-title-${list.id}`}
            />
            <Textarea
              value={newCardDescription}
              onChange={(e) => setNewCardDescription(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Add a description..."
              className="resize-none h-20"
              data-testid={`textarea-new-card-description-${list.id}`}
            />
            <div className="flex space-x-2">
              <Button
                size="sm"
                onClick={handleCreateCard}
                disabled={!newCardTitle.trim()}
                data-testid={`button-create-card-${list.id}`}
              >
                Add Card
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setIsAddingCard(false);
                  setNewCardTitle("");
                  setNewCardDescription("");
                }}
                data-testid={`button-cancel-card-${list.id}`}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-background mt-2"
            onClick={() => setIsAddingCard(true)}
            data-testid={`button-add-card-${list.id}`}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add a card
          </Button>
        )}
      </div>
    </div>
  );
}
