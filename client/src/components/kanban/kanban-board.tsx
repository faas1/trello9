import { useState, useEffect, useMemo } from "react";
import { DragDropContext, Droppable, DropResult } from "@hello-pangea/dnd";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Plus, MoreHorizontal, Share2, Users } from "lucide-react";
import KanbanColumn from "./kanban-column";
import ShareBoardModal from "@/components/modals/share-board-modal";
import BoardFilters, { type FilterState } from "./board-filters";
import type { Board, BoardList, BoardCard } from "@shared/schema";

interface KanbanBoardProps {
  board: Board;
  lists: BoardList[];
  cards: BoardCard[];
  currentUser?: { id: string; firstName?: string; lastName?: string };
  onCreateList: (title: string) => void;
  onCreateCard: (listId: string, title: string, description?: string) => void;
  onMoveCard: (cardId: string, newListId: string, newPosition: number) => void;
  onUpdateCard: (id: string, data: any) => void;
  onDeleteCard?: (id: string) => void;
  onCopyCard?: (id: string) => void;
  onArchiveCard?: (id: string) => void;
}

export default function KanbanBoard({
  board,
  lists,
  cards,
  currentUser,
  onCreateList,
  onCreateCard,
  onMoveCard,
  onUpdateCard,
  onDeleteCard,
  onCopyCard,
  onArchiveCard,
}: KanbanBoardProps) {
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState("");
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    keyword: '',
    members: [],
    completed: undefined,
    dueDateFilter: undefined,
    labels: [],
    showEmptyLists: true,
  });
  const { toast } = useToast();

  const handleCreateList = () => {
    if (newListTitle.trim()) {
      onCreateList(newListTitle.trim());
      setNewListTitle("");
      setIsAddingList(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleCreateList();
    } else if (e.key === "Escape") {
      setIsAddingList(false);
      setNewListTitle("");
    }
  };

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) {
      return;
    }

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    onMoveCard(draggableId, destination.droppableId, destination.index);
  };

  // Handler functions for card actions
  const handleDeleteCard = (cardId: string) => {
    onDeleteCard?.(cardId);
    toast({
      title: "Cartão excluído",
      description: "O cartão foi excluído com sucesso.",
    });
  };

  const handleCopyCard = (cardId: string) => {
    onCopyCard?.(cardId);
    toast({
      title: "Cartão copiado",
      description: "O cartão foi copiado com sucesso.",
    });
  };

  const handleArchiveCard = (cardId: string) => {
    onArchiveCard?.(cardId);
    toast({
      title: "Cartão arquivado",
      description: "O cartão foi arquivado com sucesso.",
    });
  };

  // Filter cards based on current filters
  const filteredCards = useMemo(() => {
    return cards.filter(card => {
      // Keyword filter
      if (filters.keyword) {
        const keyword = filters.keyword.toLowerCase();
        const titleMatch = card.title.toLowerCase().includes(keyword);
        const descriptionMatch = card.description?.toLowerCase().includes(keyword);
        if (!titleMatch && !descriptionMatch) {
          return false;
        }
      }

      // Members filter
      if (filters.members.length > 0) {
        const hasNoMembersFilter = filters.members.includes('no-members');
        const hasAssignedToMeFilter = filters.members.includes('assigned-to-me');
        const specificMemberIds = filters.members.filter(m => !['no-members', 'assigned-to-me'].includes(m));

        let memberMatch = false;

        // Check for no members
        if (hasNoMembersFilter && (!card.assignedTo || (Array.isArray(card.assignedTo) && card.assignedTo.length === 0))) {
          memberMatch = true;
        }

        // Check for assigned to me (would need current user ID - for now skip this)
        // if (hasAssignedToMeFilter && currentUser && card.assignedTo?.includes(currentUser.id)) {
        //   memberMatch = true;
        // }

        // Check for specific members
        if (specificMemberIds.length > 0 && card.assignedTo && Array.isArray(card.assignedTo)) {
          const hasSpecificMember = specificMemberIds.some(memberId => (card.assignedTo as any[])?.includes(memberId));
          if (hasSpecificMember) {
            memberMatch = true;
          }
        }

        if (!memberMatch) {
          return false;
        }
      }

      // Completion status filter
      if (filters.completed !== undefined) {
        if (card.isCompleted !== filters.completed) {
          return false;
        }
      }

      // Due date filter
      if (filters.dueDateFilter) {
        const now = new Date();
        const cardDueDate = card.dueDate ? new Date(card.dueDate) : null;

        switch (filters.dueDateFilter) {
          case 'no-dates':
            if (cardDueDate) return false;
            break;
          case 'overdue':
            if (!cardDueDate || cardDueDate >= now) return false;
            break;
          case 'due-day':
            if (!cardDueDate) return false;
            const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
            if (cardDueDate < now || cardDueDate > tomorrow) return false;
            break;
          case 'due-week':
            if (!cardDueDate) return false;
            const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
            if (cardDueDate < now || cardDueDate > nextWeek) return false;
            break;
          case 'due-month':
            if (!cardDueDate) return false;
            const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
            if (cardDueDate < now || cardDueDate > nextMonth) return false;
            break;
        }
      }

      // Labels filter (would need to implement labels on cards)
      if (filters.labels.length > 0) {
        // For now, skip labels as they're not implemented in the current card schema
        // In real implementation, check if card has any of the selected labels
      }

      return true;
    });
  }, [cards, filters]);

  // Group filtered cards by list
  const cardsByList = filteredCards.reduce((acc, card) => {
    if (!acc[card.listId]) {
      acc[card.listId] = [];
    }
    acc[card.listId].push(card);
    return acc;
  }, {} as Record<string, BoardCard[]>);

  // Sort cards by position within each list
  Object.keys(cardsByList).forEach(listId => {
    cardsByList[listId].sort((a, b) => a.position - b.position);
  });

  // Filter lists based on showEmptyLists setting
  const visibleLists = useMemo(() => {
    if (filters.showEmptyLists) {
      return lists;
    }
    return lists.filter(list => {
      const listCards = cardsByList[list.id];
      return listCards && listCards.length > 0;
    });
  }, [lists, cardsByList, filters.showEmptyLists]);

  return (
    <div 
      className="h-full p-6 overflow-x-auto"
      style={{
        backgroundImage: board.background ? `url(${board.background})` : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="mb-6">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-2" data-testid="text-board-title">
              {board.title}
            </h1>
            {board.description && (
              <p className="text-muted-foreground" data-testid="text-board-description">
                {board.description}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsShareModalOpen(true)}
              className="flex items-center gap-2"
              data-testid="button-share-board"
            >
              <Share2 className="w-4 h-4" />
              Compartilhar
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground"
            >
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <BoardFilters
        boardId={board.id}
        onFiltersChange={setFilters}
        cardCount={cards.length}
        currentUser={currentUser}
        filteredCardCount={filteredCards.length}
      />

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex space-x-4 pb-4">
          {visibleLists
            .sort((a, b) => a.position - b.position)
            .map((list) => (
              <KanbanColumn
                key={list.id}
                list={list}
                cards={cardsByList[list.id] || []}
                onCreateCard={onCreateCard}
                onUpdateCard={onUpdateCard}
                onDeleteCard={handleDeleteCard}
                onCopyCard={handleCopyCard}
                onArchiveCard={handleArchiveCard}
              />
            ))}

          {/* Add List Column */}
          <div className="flex-shrink-0 w-72">
            {isAddingList ? (
              <div className="bg-muted rounded-lg p-3">
                <Input
                  value={newListTitle}
                  onChange={(e) => setNewListTitle(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Enter list title..."
                  className="mb-3"
                  autoFocus
                  data-testid="input-new-list-title"
                />
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    onClick={handleCreateList}
                    disabled={!newListTitle.trim()}
                    data-testid="button-create-list"
                  >
                    Add List
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setIsAddingList(false);
                      setNewListTitle("");
                    }}
                    data-testid="button-cancel-list"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="ghost"
                className="w-full h-12 border-2 border-dashed border-muted-foreground/50 hover:border-muted-foreground hover:bg-muted/50 text-muted-foreground"
                onClick={() => setIsAddingList(true)}
                data-testid="button-add-list"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add a list
              </Button>
            )}
          </div>
        </div>
      </DragDropContext>

      {/* Share Modal */}
      <ShareBoardModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        boardId={board.id}
        boardTitle={board.title}
      />
    </div>
  );
}
