import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  MoreHorizontal,
  Edit3,
  Tag,
  Users,
  Image,
  Calendar,
  Move,
  Copy,
  Link,
  Layers,
  Clock,
  Archive,
  Trash2,
} from "lucide-react";
import type { BoardCard } from "@shared/schema";

interface CardContextMenuProps {
  card: BoardCard;
  onOpenCard: () => void;
  onEditLabels: () => void;
  onChangeMembers: () => void;
  onChangeCover: () => void;
  onEditDates: () => void;
  onMoveCard: () => void;
  onCopyCard: () => void;
  onCopyLink: () => void;
  onMirror: () => void;
  onScheduleFocus: () => void;
  onArchiveCard: () => void;
  onDeleteCard: () => void;
}

export default function CardContextMenu({
  card,
  onOpenCard,
  onEditLabels,
  onChangeMembers,
  onChangeCover,
  onEditDates,
  onMoveCard,
  onCopyCard,
  onCopyLink,
  onMirror,
  onScheduleFocus,
  onArchiveCard,
  onDeleteCard,
}: CardContextMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleItemClick = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
        <Button
          variant="ghost"
          size="sm"
          className="w-6 h-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
          data-testid={`button-card-menu-${card.id}`}
        >
          <MoreHorizontal className="w-3 h-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" side="right" align="start">
        {/* Abrir cartão */}
        <DropdownMenuItem
          onClick={(e) => {
            e.stopPropagation();
            handleItemClick(onOpenCard);
          }}
        >
          <Edit3 className="w-4 h-4 mr-2" />
          Abrir cartão
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Editar seção */}
        <DropdownMenuItem
          onClick={(e) => {
            e.stopPropagation();
            handleItemClick(onEditLabels);
          }}
        >
          <Tag className="w-4 h-4 mr-2" />
          Editar etiquetas
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={(e) => {
            e.stopPropagation();
            handleItemClick(onChangeMembers);
          }}
        >
          <Users className="w-4 h-4 mr-2" />
          Alterar membros
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={(e) => {
            e.stopPropagation();
            handleItemClick(onChangeCover);
          }}
        >
          <Image className="w-4 h-4 mr-2" />
          Alterar capa
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={(e) => {
            e.stopPropagation();
            handleItemClick(onEditDates);
          }}
        >
          <Calendar className="w-4 h-4 mr-2" />
          Editar datas
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Ações seção */}
        <DropdownMenuItem
          onClick={(e) => {
            e.stopPropagation();
            handleItemClick(onMoveCard);
          }}
        >
          <Move className="w-4 h-4 mr-2" />
          Mover
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={(e) => {
            e.stopPropagation();
            handleItemClick(onCopyCard);
          }}
        >
          <Copy className="w-4 h-4 mr-2" />
          Copiar cartão
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={(e) => {
            e.stopPropagation();
            handleItemClick(onCopyLink);
          }}
        >
          <Link className="w-4 h-4 mr-2" />
          Copiar link
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Funcionalidades premium */}
        <DropdownMenuItem
          onClick={(e) => {
            e.stopPropagation();
            handleItemClick(onMirror);
          }}
        >
          <Layers className="w-4 h-4 mr-2" />
          Espelho
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={(e) => {
            e.stopPropagation();
            handleItemClick(onScheduleFocus);
          }}
        >
          <Clock className="w-4 h-4 mr-2" />
          Agendar horário de foco
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Ações destrutivas */}
        <DropdownMenuItem
          onClick={(e) => {
            e.stopPropagation();
            handleItemClick(onArchiveCard);
          }}
        >
          <Archive className="w-4 h-4 mr-2" />
          Arquivar
        </DropdownMenuItem>

        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onClick={(e) => {
            e.stopPropagation();
            handleItemClick(onDeleteCard);
          }}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Excluir
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}