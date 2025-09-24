import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  FileText,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  MessageSquare,
  Code,
  Minus,
  Plus,
  GripVertical,
  MoreHorizontal,
  Trash2,
  Edit3
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Page, Block } from "@shared/schema";
import TextBlock from "./blocks/text-block";
import HeadingBlock from "./blocks/heading-block";
import ListBlock from "./blocks/list-block";
import CalloutBlock from "./blocks/callout-block";
import CodeBlock from "./blocks/code-block";
import TodoBlock from "./blocks/todo-block";
import DatabaseBlock from "./blocks/database-block";

interface BlockEditorProps {
  page: Page;
  blocks: Block[];
  isEditing: boolean;
  onUpdatePage: (data: { title?: string; icon?: string; cover?: string }) => void;
  onCreateBlock: (block: {
    type: string;
    content: any;
    position: number;
    parentBlockId?: string;
  }) => void;
  onUpdateBlock: (id: string, data: { type?: string; content?: any; position?: number }) => void;
  onDeleteBlock: (id: string) => void;
  onToggleEdit: () => void;
}

const blockTypes = [
  { type: "text", label: "Text", icon: FileText },
  { type: "heading", label: "Heading 1", icon: Heading1 },
  { type: "bulleted_list", label: "Bulleted List", icon: List },
  { type: "numbered_list", label: "Numbered List", icon: ListOrdered },
  { type: "todo", label: "To-do List", icon: CheckSquare },
  { type: "quote", label: "Quote", icon: Quote },
  { type: "callout", label: "Callout", icon: MessageSquare },
  { type: "code", label: "Code", icon: Code },
  { type: "divider", label: "Divider", icon: Minus },
  { type: "database", label: "Database", icon: FileText },
];

export default function BlockEditor({
  page,
  blocks,
  isEditing,
  onUpdatePage,
  onCreateBlock,
  onUpdateBlock,
  onDeleteBlock,
  onToggleEdit,
}: BlockEditorProps) {
  const [title, setTitle] = useState(page.title);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [draggedBlockId, setDraggedBlockId] = useState<string | null>(null);

  useEffect(() => {
    setTitle(page.title);
  }, [page.title]);

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    onUpdatePage({ title: newTitle });
  };

  const handleAddBlock = (type: string, position?: number) => {
    const newPosition = position !== undefined ? position : blocks.length;
    const defaultContent = getDefaultContent(type);
    
    onCreateBlock({
      type,
      content: defaultContent,
      position: newPosition,
    });
  };

  const getDefaultContent = (type: string) => {
    switch (type) {
      case "heading":
        return { text: "", level: 1 };
      case "bulleted_list":
      case "numbered_list":
        return { items: [""] };
      case "todo":
        return { items: [{ text: "", checked: false }] };
      case "quote":
        return { text: "" };
      case "callout":
        return { text: "", emoji: "💡", background: "blue" };
      case "code":
        return { text: "", language: "javascript" };
      case "divider":
        return {};
      case "database":
        return { properties: {}, view: "table" };
      default:
        return { text: "" };
    }
  };

  const renderBlock = (block: Block) => {
    const commonProps = {
      block,
      isEditing,
      onUpdate: (content: any) => onUpdateBlock(block.id, { content }),
      onDelete: () => onDeleteBlock(block.id),
    };

    switch (block.type) {
      case "heading":
        return <HeadingBlock key={block.id} {...commonProps} />;
      case "bulleted_list":
      case "numbered_list":
        return <ListBlock key={block.id} {...commonProps} />;
      case "todo":
        return <TodoBlock key={block.id} {...commonProps} />;
      case "quote":
        return <TextBlock key={block.id} {...commonProps} variant="quote" />;
      case "callout":
        return <CalloutBlock key={block.id} {...commonProps} />;
      case "code":
        return <CodeBlock key={block.id} {...commonProps} />;
      case "divider":
        return (
          <div key={block.id} className="my-4">
            <hr className="border-border" />
          </div>
        );
      case "database":
        return <DatabaseBlock key={block.id} {...commonProps} />;
      default:
        return <TextBlock key={block.id} {...commonProps} />;
    }
  };

  const handleDragStart = (e: React.DragEvent, blockId: string) => {
    setDraggedBlockId(blockId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, targetPosition: number) => {
    e.preventDefault();
    if (!draggedBlockId) return;

    const draggedBlock = blocks.find(b => b.id === draggedBlockId);
    if (!draggedBlock) return;

    onUpdateBlock(draggedBlockId, { position: targetPosition });
    setDraggedBlockId(null);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            {page.icon && (
              <span className="text-2xl" data-testid="text-page-icon">{page.icon}</span>
            )}
            <div className="flex-1">
              {isEditing ? (
                <Input
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  className="text-3xl font-bold border-none p-0 h-auto bg-transparent focus-visible:ring-0"
                  placeholder="Untitled"
                  data-testid="input-page-title"
                />
              ) : (
                <h1 
                  className="text-3xl font-bold text-foreground cursor-pointer hover:bg-muted rounded px-2 py-1"
                  onClick={() => onToggleEdit()}
                  data-testid="text-page-title"
                >
                  {title || "Untitled"}
                </h1>
              )}
            </div>
          </div>
          
          <Button
            variant={isEditing ? "default" : "outline"}
            size="sm"
            onClick={onToggleEdit}
            data-testid="button-toggle-edit"
          >
            <Edit3 className="w-4 h-4 mr-2" />
            {isEditing ? "Done" : "Edit"}
          </Button>
        </div>

        {page.cover && (
          <div 
            className="w-full h-32 bg-cover bg-center rounded-lg mb-4"
            style={{ backgroundImage: `url(${page.cover})` }}
            data-testid="img-page-cover"
          />
        )}
      </div>

      {/* Blocks */}
      <div className="space-y-2">
        {blocks
          .sort((a, b) => a.position - b.position)
          .map((block, index) => (
            <div
              key={block.id}
              className={cn(
                "group relative rounded-lg transition-all",
                isEditing && "hover:bg-muted/50 border-l-2 border-l-transparent hover:border-l-primary",
                selectedBlockId === block.id && "bg-muted border-l-primary"
              )}
              onClick={() => setSelectedBlockId(block.id)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, index)}
              data-testid={`block-${block.id}`}
            >
              {isEditing && (
                <div className="absolute left-0 top-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="flex items-center space-x-1 p-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-6 h-6 p-0 cursor-grab"
                      draggable
                      onDragStart={(e) => handleDragStart(e, block.id)}
                      data-testid={`button-drag-${block.id}`}
                    >
                      <GripVertical className="w-3 h-3" />
                    </Button>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-6 h-6 p-0"
                          data-testid={`button-block-menu-${block.id}`}
                        >
                          <MoreHorizontal className="w-3 h-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem
                          onClick={() => onDeleteBlock(block.id)}
                          className="text-destructive"
                          data-testid={`button-delete-${block.id}`}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              )}
              
              <div className={cn("pl-8", !isEditing && "pl-3")}>
                {renderBlock(block)}
              </div>

              {/* Add block button */}
              {isEditing && selectedBlockId === block.id && (
                <div className="mt-2 ml-8">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground hover:text-foreground"
                        data-testid={`button-add-block-${block.id}`}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add block
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56">
                      {blockTypes.map((blockType) => {
                        const Icon = blockType.icon;
                        return (
                          <DropdownMenuItem
                            key={blockType.type}
                            onClick={() => handleAddBlock(blockType.type, index + 1)}
                            data-testid={`button-add-${blockType.type}`}
                          >
                            <Icon className="w-4 h-4 mr-2" />
                            {blockType.label}
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
            </div>
          ))}

        {/* Add first block */}
        {blocks.length === 0 && (
          <div className="flex items-center justify-center py-8">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="text-muted-foreground"
                  data-testid="button-add-first-block"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add your first block
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                {blockTypes.map((blockType) => {
                  const Icon = blockType.icon;
                  return (
                    <DropdownMenuItem
                      key={blockType.type}
                      onClick={() => handleAddBlock(blockType.type)}
                      data-testid={`button-add-${blockType.type}`}
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {blockType.label}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}

        {/* Add block at end */}
        {isEditing && blocks.length > 0 && (
          <div className="flex items-center justify-center py-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-foreground"
                  data-testid="button-add-block-end"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add a block
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                {blockTypes.map((blockType) => {
                  const Icon = blockType.icon;
                  return (
                    <DropdownMenuItem
                      key={blockType.type}
                      onClick={() => handleAddBlock(blockType.type)}
                      data-testid={`button-add-${blockType.type}`}
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {blockType.label}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
    </div>
  );
}
