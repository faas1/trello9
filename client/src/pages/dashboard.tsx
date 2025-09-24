import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/top-bar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import NewItemModal from "@/components/modals/new-item-modal";
import { 
  CheckCircle, 
  Users, 
  AlertTriangle, 
  TrendingUp,
  TrendingDown,
  Minus,
  Plus,
  FileText,
  Database,
  Trello
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Workspace, Activity } from "@/types";
import KanbanBoard from "@/components/kanban/kanban-board";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [, setLocation] = useLocation();
  const [isNewItemModalOpen, setIsNewItemModalOpen] = useState(false);
  const [selectedItemType, setSelectedItemType] = useState<"page" | "database" | "board" | null>(null);


  // Fetch workspaces
  const { data: workspaces, isLoading: workspacesLoading } = useQuery<Workspace[]>({
    queryKey: ["/api/workspaces"],
    retry: false,
  });

  // Use first workspace for demo data
  const currentWorkspace = workspaces?.[0];

  // Fetch activities for current workspace
  const { data: activities } = useQuery<Activity[]>({
    queryKey: ["/api/workspaces", currentWorkspace?.id, "activities"],
    enabled: !!currentWorkspace?.id,
    retry: false,
  });

  // Mock stats - in real app, these would come from API
  const stats = [
    {
      id: "active-tasks",
      title: "Tarefas Ativas",
      value: 47,
      change: 12,
      trend: "up",
      icon: FileText,
      color: "text-primary"
    },
    {
      id: "completed",
      title: "Concluídas",
      value: 128,
      change: 8,
      trend: "up",
      icon: CheckCircle,
      color: "text-green-600"
    },
    {
      id: "team-members",
      title: "Membros da Equipe",
      value: 12,
      change: 0,
      trend: "neutral",
      icon: Users,
      color: "text-accent"
    },
    {
      id: "due-today",
      title: "Vence Hoje",
      value: 8,
      change: -3,
      trend: "down",
      icon: AlertTriangle,
      color: "text-orange-600"
    }
  ];

  if (isLoading || workspacesLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar />
        
        <main className="flex-1 overflow-y-auto">
          {/* Welcome Section */}
          <div className="p-6 border-b border-border bg-card">
            <div className="max-w-7xl mx-auto">
              <h1 className="text-2xl font-bold text-foreground mb-2">
                Bem-vindo de volta, {user?.firstName || "Usuário"}!
              </h1>
              <p className="text-muted-foreground">
                Aqui está o que está acontecendo em sua área de trabalho hoje.
              </p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="p-6">
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {stats.map((stat, index) => {
                  const Icon = stat.icon;
                  const TrendIcon = stat.trend === "up" ? TrendingUp : 
                                   stat.trend === "down" ? TrendingDown : Minus;
                  
                  return (
                    <Card key={index} className="border-border" data-testid={`card-stat-${stat.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">{stat.title}</p>
                            <p className="text-2xl font-bold text-foreground" data-testid={`text-${stat.id}`}>
                              {stat.value}
                            </p>
                          </div>
                          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                            stat.color === "text-primary" ? "bg-primary/10" :
                            stat.color === "text-green-600" ? "bg-green-100" :
                            stat.color === "text-accent" ? "bg-accent/10" :
                            "bg-orange-100"
                          }`}>
                            <Icon className={`w-6 h-6 ${stat.color}`} />
                          </div>
                        </div>
                        <div className="flex items-center mt-4 text-sm">
                          <TrendIcon className={`mr-1 w-4 h-4 ${
                            stat.trend === "up" ? "text-green-500" :
                            stat.trend === "down" ? "text-destructive" :
                            "text-muted-foreground"
                          }`} />
                          <span className={
                            stat.trend === "up" ? "text-green-500" :
                            stat.trend === "down" ? "text-destructive" :
                            "text-muted-foreground"
                          }>
                            {stat.change === 0 ? "Sem alteração" : `${Math.abs(stat.change)}%`}
                          </span>
                          <span className="text-muted-foreground ml-1">
                            {stat.change === 0 ? "" : "da semana passada"}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Quick Actions */}
                <div className="lg:col-span-1">
                  <Card className="border-border">
                    <CardHeader>
                      <CardTitle className="text-lg font-semibold">Ações Rápidas</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Button 
                        variant="outline" 
                        className="w-full justify-start"
                        data-testid="button-create-page"
                        onClick={() => {
                          setSelectedItemType("page");
                          setIsNewItemModalOpen(true);
                        }}
                      >
                        <FileText className="w-4 h-4 mr-2 text-primary" />
                        Criar Nova Página
                      </Button>
                      
                      <Button 
                        variant="outline" 
                        className="w-full justify-start"
                        data-testid="button-create-database"
                        onClick={() => {
                          setSelectedItemType("database");
                          setIsNewItemModalOpen(true);
                        }}
                      >
                        <Database className="w-4 h-4 mr-2 text-accent" />
                        Nova Base de Dados
                      </Button>
                      
                      <Button 
                        variant="outline" 
                        className="w-full justify-start"
                        data-testid="button-create-board"
                        onClick={() => {
                          setSelectedItemType("board");
                          setIsNewItemModalOpen(true);
                        }}
                      >
                        <Trello className="w-4 h-4 mr-2 text-green-600" />
                        Quadro Kanban
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Recent Activity */}
                  <Card className="border-border mt-6">
                    <CardHeader>
                      <CardTitle className="text-lg font-semibold">Atividade Recente</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {activities && activities.length > 0 ? (
                          activities.slice(0, 5).map((activity: any, index: number) => (
                            <div key={activity.id} className="flex space-x-3" data-testid={`activity-${index}`}>
                              <img 
                                src={activity.user.profileImageUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${activity.user.id}`}
                                alt={`${activity.user.firstName} ${activity.user.lastName}`} 
                                className="w-6 h-6 rounded-full"
                              />
                              <div className="flex-1">
                                <p className="text-sm text-foreground">
                                  <span className="font-medium">{activity.user.firstName} {activity.user.lastName}</span>{" "}
                                  {activity.description}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(activity.createdAt).toLocaleString('pt-BR')}
                                </p>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-muted-foreground">Nenhuma atividade recente</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Mini Kanban Preview */}
                <div className="lg:col-span-2">
                  <Card className="border-border">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg font-semibold">Visualização do Quadro</CardTitle>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          data-testid="button-view-full-board"
                          onClick={() => {
                            // TODO: Navigate to boards list when boards exist
                            setSelectedItemType("board");
                            setIsNewItemModalOpen(true);
                          }}
                        >
                          Criar Quadro
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center py-8 text-muted-foreground">
                        <Trello className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>Nenhum quadro ativo encontrado</p>
                        <Button 
                          className="mt-3" 
                          size="sm" 
                          data-testid="button-create-first-board"
                          onClick={() => {
                            setSelectedItemType("board");
                            setIsNewItemModalOpen(true);
                          }}
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Criar Seu Primeiro Quadro
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </main>
        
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
    </div>
  );
}
