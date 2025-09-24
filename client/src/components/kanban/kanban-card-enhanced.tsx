import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { Draggable } from "@hello-pangea/dnd";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Calendar,
  MessageSquare,
  Paperclip,
  Edit3,
  Save,
  X,
  Users,
  Tag,
  Move,
  Copy,
  Archive,
  Trash2,
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import type { BoardCard } from "@shared/schema";

// Import the new components
import CardContextMenu from "./card-context-menu";
import LabelEditor from "./label-editor";
import MemberSelector from "./member-selector";
import DatePicker from "./date-picker";

interface Label {
  id: string;
  name: string;
  color: string;
}

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  profileImageUrl?: string;
}

interface KanbanCardProps {
  card: BoardCard;
  index: number;
  boardId?: string;
  onUpdate: (id: string, data: Partial<BoardCard>) => void;
  onDelete?: (id: string) => void;
  onCopy?: (id: string) => void;
  onArchive?: (id: string) => void;
}


export default function KanbanCardEnhanced({ 
  card, 
  index, 
  boardId,
  onUpdate,
  onDelete,
  onCopy,
  onArchive,
}: KanbanCardProps) {
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isLabelEditorOpen, setIsLabelEditorOpen] = useState(false);
  const [isMemberSelectorOpen, setIsMemberSelectorOpen] = useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [editTitle, setEditTitle] = useState(card.title);
  const [editDescription, setEditDescription] = useState(card.description || "");

  const handleCardClick = () => {
    setIsDetailModalOpen(true);
  };

  const labels = (card.labels as Label[]) || [];
  const assignedMembers = (card.assignedTo as string[]) || [];

  const getLabelColor = (label: Label) => {
    const colors = {
      red: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
      green: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      blue: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      yellow: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
      purple: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
      orange: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
    };
    return colors[label.color as keyof typeof colors] || colors.blue;
  };

  // Fetch board members for user display
  const { data: boardMembers = [] } = useQuery({
    queryKey: [`/api/boards/${boardId}/members`],
    queryFn: () => apiRequest("GET", `/api/boards/${boardId}/members`),
    enabled: !!boardId,
    retry: false,
  });

  const getUserById = (id: string) => {
    const member = boardMembers.find((m: any) => m.userId === id || m.user?.id === id);
    if (member) {
      return member.user || member;
    }
    // Fallback for unknown users
    return {
      id: id,
      email: `user-${id}@example.com`,
      firstName: "Usuário",
      lastName: id.slice(-4),
      profileImageUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${id}`
    };
  };

  const getUserInitials = (user: User) => {
    return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
  };

  const getAvatarUrl = (user: User) => {
    return user.profileImageUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`;
  };

  const isOverdue = card.dueDate && new Date(card.dueDate) < new Date();

  // Handler functions for context menu
  const handleOpenCard = () => {
    setIsDetailModalOpen(true);
  };

  const handleEditLabels = () => {
    setIsLabelEditorOpen(true);
  };

  const handleChangeMembers = () => {
    setIsMemberSelectorOpen(true);
  };

  const handleChangeCover = () => {
    // TODO: Implement cover selector
    console.log("Change cover not implemented yet");
  };

  const handleEditDates = () => {
    setIsDatePickerOpen(true);
  };

  const handleMoveCard = () => {
    // TODO: Implement move card
    console.log("Move card not implemented yet");
  };

  const handleCopyCard = () => {
    onCopy?.(card.id);
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}/board/${card.listId}?card=${card.id}`;
    navigator.clipboard.writeText(url).then(() => {
      // Success notification will be handled by parent if toast is available
      console.log("Link copiado para o clipboard");
    });
  };

  const handleMirror = () => {
    // TODO: Implement mirror functionality
    console.log("Mirror not implemented yet");
  };

  const handleScheduleFocus = () => {
    // TODO: Implement schedule focus
    console.log("Schedule focus not implemented yet");
  };

  const handleArchiveCard = () => {
    onArchive?.(card.id);
  };

  const handleDeleteCard = () => {
    onDelete?.(card.id);
  };

  const handleUpdateLabels = (newLabels: Label[]) => {
    onUpdate(card.id, { labels: newLabels });
  };

  const handleUpdateMembers = (memberIds: string[]) => {
    onUpdate(card.id, { assignedTo: memberIds });
  };

  const handleUpdateDate = (date: Date | null) => {
    onUpdate(card.id, { dueDate: date });
  };

  const handleSaveTitle = () => {
    if (editTitle.trim() !== card.title) {
      onUpdate(card.id, { title: editTitle.trim() });
    }
    setIsEditingTitle(false);
  };

  const handleSaveDescription = () => {
    if (editDescription !== (card.description || "")) {
      onUpdate(card.id, { description: editDescription });
    }
    setIsEditingDescription(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      action();
    } else if (e.key === "Escape") {
      setIsEditingTitle(false);
      setIsEditingDescription(false);
      setEditTitle(card.title);
      setEditDescription(card.description || "");
    }
  };

  return (
    <>
      <Draggable draggableId={card.id} index={index}>
        {(provided, snapshot) => (
          <Card
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            className={cn(
              "cursor-pointer transition-all duration-200 hover:shadow-md group",
              snapshot.isDragging && "rotate-2 shadow-lg"
            )}
            onClick={handleCardClick}
            data-testid={`kanban-card-${card.id}`}
          >
            <CardContent className="p-3">
              {/* Labels */}
              {labels.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {labels.map((label: Label, index: number) => (
                    <Badge
                      key={label.id || index}
                      variant="secondary"
                      className={cn("text-xs px-2 py-0", getLabelColor(label))}
                    >
                      {label.name}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Card Title */}
              <h4 className="text-sm font-medium text-foreground mb-2 line-clamp-3">
                {card.title}
              </h4>

              {/* Card Description Preview */}
              {card.description && (
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                  {card.description}
                </p>
              )}

              {/* Card Footer */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {/* Due Date */}
                  {card.dueDate && (
                    <div className={cn(
                      "flex items-center space-x-1 text-xs px-2 py-1 rounded",
                      isOverdue
                        ? "bg-destructive/10 text-destructive"
                        : "bg-muted text-muted-foreground"
                    )}>
                      <Calendar className="w-3 h-3" />
                      <span>{format(new Date(card.dueDate), "MMM d", { locale: ptBR })}</span>
                    </div>
                  )}

                  {/* Comment indicator */}
                  <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                    <MessageSquare className="w-3 h-3" />
                    <span>0</span>
                  </div>

                  {/* Attachment indicator */}
                  <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                    <Paperclip className="w-3 h-3" />
                    <span>0</span>
                  </div>
                </div>

                <div className="flex items-center space-x-1">
                  {/* Assigned Users */}
                  {assignedMembers.length > 0 && (
                    <div className="flex -space-x-1">
                      {assignedMembers.slice(0, 3).map((userId: string, index: number) => {
                        const user = getUserById(userId);
                        if (!user) return null;
                        return (
                          <Avatar key={userId} className="w-6 h-6 border-2 border-background">
                            <AvatarImage src={getAvatarUrl(user)} />
                            <AvatarFallback className="text-xs">
                              {getUserInitials(user)}
                            </AvatarFallback>
                          </Avatar>
                        );
                      })}
                      {assignedMembers.length > 3 && (
                        <div className="w-6 h-6 rounded-full border-2 border-background bg-muted flex items-center justify-center">
                          <span className="text-xs text-muted-foreground">
                            +{assignedMembers.length - 3}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Card Context Menu */}
                  <CardContextMenu
                    card={card}
                    onOpenCard={handleOpenCard}
                    onEditLabels={handleEditLabels}
                    onChangeMembers={handleChangeMembers}
                    onChangeCover={handleChangeCover}
                    onEditDates={handleEditDates}
                    onMoveCard={handleMoveCard}
                    onCopyCard={handleCopyCard}
                    onCopyLink={handleCopyLink}
                    onMirror={handleMirror}
                    onScheduleFocus={handleScheduleFocus}
                    onArchiveCard={handleArchiveCard}
                    onDeleteCard={handleDeleteCard}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </Draggable>

      {/* Card Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              {isEditingTitle ? (
                <div className="flex items-center space-x-2 flex-1">
                  <Input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => handleKeyPress(e, handleSaveTitle)}
                    className="text-lg font-semibold"
                    autoFocus
                  />
                  <Button size="sm" onClick={handleSaveTitle}>
                    <Save className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setIsEditingTitle(false)}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div
                  className="text-lg font-semibold cursor-pointer hover:bg-muted px-2 py-1 rounded flex items-center space-x-2 flex-1"
                  onClick={() => setIsEditingTitle(true)}
                >
                  <Edit3 className="w-4 h-4 opacity-50" />
                  <span>{card.title}</span>
                </div>
              )}
            </DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="col-span-2 space-y-6">
              {/* Labels */}
              {labels.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium mb-2">Etiquetas</h4>
                  <div className="flex flex-wrap gap-1">
                    {labels.map((label: Label, index: number) => (
                      <Badge
                        key={label.id || index}
                        variant="secondary"
                        className={getLabelColor(label)}
                      >
                        {label.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Description */}
              <div>
                <h4 className="text-sm font-medium mb-2">Descrição</h4>
                {isEditingDescription ? (
                  <div className="space-y-2">
                    <Textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      onKeyDown={(e) => handleKeyPress(e, handleSaveDescription)}
                      placeholder="Adicione uma descrição mais detalhada..."
                      className="min-h-32"
                      autoFocus
                    />
                    <div className="flex space-x-2">
                      <Button size="sm" onClick={handleSaveDescription}>
                        Salvar
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setIsEditingDescription(false)}>
                        Cancelar
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div
                    className="min-h-20 p-3 bg-muted rounded-lg cursor-pointer hover:bg-muted/80 transition-colors"
                    onClick={() => setIsEditingDescription(true)}
                  >
                    {card.description ? (
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {card.description}
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Adicione uma descrição mais detalhada...
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Activity & Comments */}
              <div>
                <h4 className="text-sm font-medium mb-2">Comentários e atividade</h4>
                <div className="text-center py-8 text-muted-foreground">
                  <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Nenhum comentário ainda</p>
                </div>
              </div>
            </div>

            {/* Sidebar Actions */}
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium mb-2">Adicionar ao cartão</h4>
                <div className="space-y-2">
                  <Button variant="outline" size="sm" className="w-full justify-start" onClick={handleChangeMembers}>
                    <Users className="w-4 h-4 mr-2" />
                    Membros
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start" onClick={handleEditLabels}>
                    <Tag className="w-4 h-4 mr-2" />
                    Etiquetas
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start" onClick={handleEditDates}>
                    <Calendar className="w-4 h-4 mr-2" />
                    Datas
                  </Button>
                </div>
              </div>

              {/* Due Date Display */}
              {card.dueDate && (
                <div>
                  <h4 className="text-sm font-medium mb-2">Data de vencimento</h4>
                  <div className={cn(
                    "flex items-center space-x-2 text-sm px-3 py-2 rounded-lg cursor-pointer hover:bg-muted/80",
                    isOverdue
                      ? "bg-destructive/10 text-destructive"
                      : "bg-muted"
                  )} onClick={handleEditDates}>
                    <Calendar className="w-4 h-4" />
                    <span>{format(new Date(card.dueDate), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</span>
                    {isOverdue && <span className="font-medium">(Vencido)</span>}
                  </div>
                </div>
              )}

              {/* Assigned Members Display */}
              {assignedMembers.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium mb-2">Membros</h4>
                  <div className="space-y-2">
                    {assignedMembers.map((userId: string) => {
                      const user = getUserById(userId);
                      if (!user) return null;
                      return (
                        <div key={userId} className="flex items-center space-x-2 p-2 bg-muted rounded-lg">
                          <Avatar className="w-6 h-6">
                            <AvatarImage src={getAvatarUrl(user)} />
                            <AvatarFallback className="text-xs">
                              {getUserInitials(user)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm">{user.firstName} {user.lastName}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <Separator />

              <div>
                <h4 className="text-sm font-medium mb-2">Ações</h4>
                <div className="space-y-2">
                  <Button variant="outline" size="sm" className="w-full justify-start" onClick={handleMoveCard}>
                    <Move className="w-4 h-4 mr-2" />
                    Mover
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start" onClick={handleCopyCard}>
                    <Copy className="w-4 h-4 mr-2" />
                    Copiar
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start" onClick={handleArchiveCard}>
                    <Archive className="w-4 h-4 mr-2" />
                    Arquivar
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full justify-start text-destructive hover:text-destructive" 
                    onClick={handleDeleteCard}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Excluir
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modals for editing */}
      <LabelEditor
        isOpen={isLabelEditorOpen}
        onClose={() => setIsLabelEditorOpen(false)}
        currentLabels={labels}
        onUpdateLabels={handleUpdateLabels}
      />

      <MemberSelector
        isOpen={isMemberSelectorOpen}
        onClose={() => setIsMemberSelectorOpen(false)}
        currentMembers={assignedMembers}
        onUpdateMembers={handleUpdateMembers}
        boardId={boardId}
      />

      <DatePicker
        isOpen={isDatePickerOpen}
        onClose={() => setIsDatePickerOpen(false)}
        currentDate={card.dueDate ? new Date(card.dueDate) : undefined}
        onUpdateDate={handleUpdateDate}
      />
    </>
  );
}