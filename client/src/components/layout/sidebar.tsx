import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import NewItemModal from "@/components/modals/new-item-modal";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  FileText,
  Database,
  Trello,
  Home,
  Search,
  Star,
  Clock,
  ChevronRight,
  ChevronDown,
  Settings,
  Plus,
  MoreHorizontal
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Sidebar() {
  const { user } = useAuth();
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [isExpanded, setIsExpanded] = useState(true);
  const [isNewItemModalOpen, setIsNewItemModalOpen] = useState(false);
  const [selectedItemType, setSelectedItemType] = useState<"page" | "database" | "board" | null>(null);

  // Fetch workspaces
  const { data: workspaces } = useQuery({
    queryKey: ["/api/workspaces"],
    retry: false,
  });

  // Use first workspace for now
  const currentWorkspace = Array.isArray(workspaces) ? workspaces[0] : null;

  // Fetch pages for current workspace
  const { data: pages } = useQuery({
    queryKey: ["/api/workspaces", currentWorkspace?.id, "pages"],
    enabled: !!currentWorkspace?.id,
    retry: false,
  });

  // Fetch boards for current workspace  
  const { data: boards } = useQuery({
    queryKey: ["/api/workspaces", currentWorkspace?.id, "boards"],
    enabled: !!currentWorkspace?.id,
    retry: false,
  });

  // Mock favorites and recent items
  const favorites = [
    { id: "1", title: "Marketing Roadmap", type: "page", icon: "📋" },
    { id: "2", title: "Team Meeting Notes", type: "page", icon: "📝" },
  ];

  const recent = [
    { id: "1", title: "Product Specs", type: "page", icon: "📄" },
    { id: "2", title: "Sprint Planning", type: "board", icon: "📊" },
  ];

  const isActive = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  return (
    <div className={cn(
      "bg-card border-r border-border flex-shrink-0 transition-all duration-300",
      isExpanded ? "w-64" : "w-16"
    )}>
      {/* Sidebar Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5 text-primary-foreground" />
          </div>
          {isExpanded && (
            <div>
              <h1 className="font-semibold text-foreground" data-testid="text-app-name">
                NotionFlow
              </h1>
              <p className="text-xs text-muted-foreground">
                {currentWorkspace?.name || "Área de Trabalho"}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Search */}
      {isExpanded && (
        <div className="p-4">
          <div className="relative">
            <Input
              type="text"
              placeholder="Pesquisar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 text-sm bg-muted"
              data-testid="input-search"
            />
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
        <Link href="/">
          <div
            className={cn(
              "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors cursor-pointer",
              isActive("/")
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted text-muted-foreground"
            )}
            data-testid="link-dashboard"
          >
            <Home className="w-4 h-4" />
            {isExpanded && <span className="text-sm font-medium">Painel</span>}
          </div>
        </Link>

        {/* Pages Section */}
        <Collapsible defaultOpen>
          <CollapsibleTrigger className="flex items-center justify-between w-full px-3 py-2 text-left hover:bg-muted rounded-lg transition-colors">
            <div className="flex items-center space-x-3">
              <FileText className="w-4 h-4 text-muted-foreground" />
              {isExpanded && <span className="text-sm">Páginas</span>}
            </div>
            {isExpanded && <ChevronDown className="w-4 h-4 text-muted-foreground" />}
          </CollapsibleTrigger>
          {isExpanded && (
            <CollapsibleContent className="ml-6 space-y-1">
              {pages && Array.isArray(pages) && pages.length > 0 ? (
                pages.slice(0, 5).map((page: any) => (
                  <Link key={page.id} href={`/page/${page.id}`}>
                    <div
                      className={cn(
                        "flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors text-sm cursor-pointer",
                        isActive(`/page/${page.id}`)
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-muted text-muted-foreground"
                      )}
                      data-testid={`link-page-${page.id}`}
                    >
                      <span className="text-xs">{page.icon || "📄"}</span>
                      <span className="truncate">{page.title}</span>
                    </div>
                  </Link>
                ))
              ) : (
                <p className="px-3 py-2 text-xs text-muted-foreground">Nenhuma página ainda</p>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start text-muted-foreground"
                data-testid="button-add-page"
                onClick={() => {
                  setSelectedItemType("page");
                  setIsNewItemModalOpen(true);
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Página
              </Button>
            </CollapsibleContent>
          )}
        </Collapsible>

        {/* Databases Section */}
        <Collapsible>
          <CollapsibleTrigger className="flex items-center justify-between w-full px-3 py-2 text-left hover:bg-muted rounded-lg transition-colors">
            <div className="flex items-center space-x-3">
              <Database className="w-4 h-4 text-muted-foreground" />
              {isExpanded && <span className="text-sm">Bases de Dados</span>}
            </div>
            {isExpanded && <ChevronDown className="w-4 h-4 text-muted-foreground" />}
          </CollapsibleTrigger>
          {isExpanded && (
            <CollapsibleContent className="ml-6 space-y-1">
              <p className="px-3 py-2 text-xs text-muted-foreground">Nenhuma base de dados ainda</p>
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start text-muted-foreground"
                data-testid="button-add-database"
                onClick={() => {
                  setSelectedItemType("database");
                  setIsNewItemModalOpen(true);
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Base de Dados
              </Button>
            </CollapsibleContent>
          )}
        </Collapsible>

        {/* Boards Section */}
        <Collapsible>
          <CollapsibleTrigger className="flex items-center justify-between w-full px-3 py-2 text-left hover:bg-muted rounded-lg transition-colors">
            <div className="flex items-center space-x-3">
              <Trello className="w-4 h-4 text-muted-foreground" />
              {isExpanded && <span className="text-sm">Quadros</span>}
            </div>
            {isExpanded && <ChevronDown className="w-4 h-4 text-muted-foreground" />}
          </CollapsibleTrigger>
          {isExpanded && (
            <CollapsibleContent className="ml-6 space-y-1">
              {boards && Array.isArray(boards) && boards.length > 0 ? (
                boards.slice(0, 5).map((board: any) => (
                  <Link key={board.id} href={`/board/${board.id}`}>
                    <div
                      className={cn(
                        "flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors text-sm cursor-pointer",
                        isActive(`/board/${board.id}`)
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-muted text-muted-foreground"
                      )}
                      data-testid={`link-board-${board.id}`}
                    >
                      <span className="text-xs">📋</span>
                      <span className="truncate">{board.title}</span>
                    </div>
                  </Link>
                ))
              ) : (
                <p className="px-3 py-2 text-xs text-muted-foreground">Nenhum quadro ainda</p>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start text-muted-foreground"
                data-testid="button-add-board"
                onClick={() => {
                  setSelectedItemType("board");
                  setIsNewItemModalOpen(true);
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Quadro
              </Button>
            </CollapsibleContent>
          )}
        </Collapsible>

        {/* Favorites Section */}
        {isExpanded && (
          <div className="pt-4">
            <h3 className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Favoritos
            </h3>
            <div className="space-y-1">
              {favorites.map((item) => (
                <a
                  key={item.id}
                  href="#"
                  className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-muted transition-colors"
                  data-testid={`link-favorite-${item.id}`}
                >
                  <Star className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm text-foreground truncate">{item.title}</span>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Recent Section */}
        {isExpanded && (
          <div className="pt-4">
            <h3 className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Recentes
            </h3>
            <div className="space-y-1">
              {recent.map((item) => (
                <a
                  key={item.id}
                  href="#"
                  className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-muted transition-colors"
                  data-testid={`link-recent-${item.id}`}
                >
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-foreground truncate">{item.title}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3">
          <img
            src={user?.profileImageUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.id}`}
            alt="User avatar"
            className="w-8 h-8 rounded-full"
            data-testid="img-user-avatar"
          />
          {isExpanded && (
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground" data-testid="text-user-name">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-muted-foreground truncate" data-testid="text-user-email">
                {user?.email}
              </p>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground"
            data-testid="button-user-settings"
          >
            {isExpanded ? <Settings className="w-4 h-4" /> : <MoreHorizontal className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Collapse Toggle */}
      <Button
        variant="ghost"
        size="sm"
        className="absolute -right-3 top-6 w-6 h-6 rounded-full bg-background border border-border shadow-sm"
        onClick={() => setIsExpanded(!isExpanded)}
        data-testid="button-toggle-sidebar"
      >
        {isExpanded ? (
          <ChevronRight className="w-3 h-3" />
        ) : (
          <ChevronDown className="w-3 h-3" />
        )}
      </Button>
      
      {/* New Item Modal */}
      <Dialog open={isNewItemModalOpen} onOpenChange={setIsNewItemModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Criar Novo Item</DialogTitle>
          </DialogHeader>
          <NewItemModal 
            onClose={() => {
              setIsNewItemModalOpen(false);
              setSelectedItemType(null);
            }}
            defaultType={selectedItemType}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
