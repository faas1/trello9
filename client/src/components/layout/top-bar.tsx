import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Menu,
  Search,
  Plus,
  Bell,
  Table,
  Calendar,
  LayoutGrid,
  Kanban,
  ChevronRight,
  FileText,
  Database,
  Trello
} from "lucide-react";
import { cn } from "@/lib/utils";
import NewItemModal from "@/components/modals/new-item-modal";

interface TopBarProps {
  onToggleSidebar?: () => void;
  currentView?: string;
  onViewChange?: (view: string) => void;
  showViewSwitcher?: boolean;
}

export default function TopBar({ 
  onToggleSidebar, 
  currentView = "kanban", 
  onViewChange,
  showViewSwitcher = false 
}: TopBarProps) {
  const [location] = useLocation();
  const [isNewItemModalOpen, setIsNewItemModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Generate breadcrumb based on current route
  const generateBreadcrumb = () => {
    const paths = location.split('/').filter(Boolean);
    const breadcrumbs = [{ name: "Área de Trabalho", href: "/" }];

    if (paths.length > 0) {
      if (paths[0] === "page") {
        breadcrumbs.push({ name: "Página", href: `/page/${paths[1]}` });
      } else if (paths[0] === "board") {
        breadcrumbs.push({ name: "Quadro", href: `/board/${paths[1]}` });
      } else if (paths[0] === "database") {
        breadcrumbs.push({ name: "Base de Dados", href: `/database/${paths[1]}` });
      } else {
        breadcrumbs.push({ name: "Painel", href: "/" });
      }
    }

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumb();

  const viewOptions = [
    { id: "kanban", name: "Quadro", icon: Kanban },
    { id: "table", name: "Tabela", icon: Table },
    { id: "calendar", name: "Calendário", icon: Calendar },
    { id: "gallery", name: "Galeria", icon: LayoutGrid },
  ];

  return (
    <header className="h-14 bg-card border-b border-border flex items-center justify-between px-6">
      <div className="flex items-center space-x-4">
        {/* Mobile menu toggle */}
        <Button
          variant="ghost"
          size="sm"
          className="lg:hidden text-muted-foreground hover:text-foreground"
          onClick={onToggleSidebar}
          data-testid="button-toggle-menu"
        >
          <Menu className="w-4 h-4" />
        </Button>

        {/* Breadcrumb Navigation */}
        <nav className="flex items-center space-x-2 text-sm">
          {breadcrumbs.map((crumb, index) => (
            <div key={crumb.href} className="flex items-center space-x-2">
              {index > 0 && (
                <ChevronRight className="w-3 h-3 text-muted-foreground" />
              )}
              <a
                href={crumb.href}
                className={cn(
                  "transition-colors",
                  index === breadcrumbs.length - 1
                    ? "text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground"
                )}
                data-testid={`link-breadcrumb-${index}`}
              >
                {crumb.name}
              </a>
            </div>
          ))}
        </nav>
      </div>

      <div className="flex items-center space-x-4">
        {/* Search */}
        <div className="relative hidden md:block">
          <Input
            type="text"
            placeholder="Pesquisar..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-64 pl-10 pr-4 py-1 text-sm bg-muted border-input"
            data-testid="input-global-search"
          />
          <Search className="absolute left-3 top-2 w-4 h-4 text-muted-foreground" />
        </div>

        {/* View Switcher */}
        {showViewSwitcher && (
          <div className="flex items-center bg-muted rounded-lg p-1">
            {viewOptions.map((option) => {
              const Icon = option.icon;
              return (
                <Button
                  key={option.id}
                  variant={currentView === option.id ? "default" : "ghost"}
                  size="sm"
                  className={cn(
                    "px-3 py-1 text-xs font-medium",
                    currentView === option.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  onClick={() => onViewChange?.(option.id)}
                  data-testid={`button-view-${option.id}`}
                >
                  <Icon className="w-3 h-3 mr-1" />
                  {option.name}
                </Button>
              );
            })}
          </div>
        )}

        {/* Actions */}
        <Dialog open={isNewItemModalOpen} onOpenChange={setIsNewItemModalOpen}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90"
              data-testid="button-new-item"
            >
              <Plus className="w-4 h-4 mr-2" />
              Novo
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar Novo Item</DialogTitle>
            </DialogHeader>
            <NewItemModal onClose={() => setIsNewItemModalOpen(false)} />
          </DialogContent>
        </Dialog>

        {/* Notifications */}
        <Button
          variant="ghost"
          size="sm"
          className="relative text-muted-foreground hover:text-foreground"
          data-testid="button-notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-destructive rounded-full"></span>
        </Button>
      </div>
    </header>
  );
}
