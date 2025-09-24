import { useRoute } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/top-bar";
import KanbanBoard from "@/components/kanban/kanban-board";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function Board() {
  const { toast } = useToast();
  const { user: currentUser, isAuthenticated, isLoading } = useAuth();
  const [, params] = useRoute("/board/:id");
  const queryClient = useQueryClient();


  // Fetch board data
  const { data: board, isLoading: boardLoading, error: boardError } = useQuery({
    queryKey: ["/api/boards", params?.id],
    enabled: !!params?.id,
    retry: false,
  });

  // Fetch board lists
  const { data: lists, isLoading: listsLoading } = useQuery({
    queryKey: ["/api/boards", params?.id, "lists"],
    enabled: !!params?.id,
    retry: false,
  });

  // Fetch all cards for the board
  const { data: allCards } = useQuery({
    queryKey: ["/api/boards", params?.id, "cards"],
    enabled: !!params?.id,
    retry: false,
  });

  // Create list mutation
  const createListMutation = useMutation({
    mutationFn: async (data: { title: string; position: number }) => {
      return await apiRequest("POST", "/api/board-lists", {
        ...data,
        boardId: params?.id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", params?.id, "lists"] });
      toast({
        title: "Sucesso",
        description: "Lista criada com sucesso",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: "Falha ao criar lista",
        variant: "destructive",
      });
    },
  });

  // Create card mutation
  const createCardMutation = useMutation({
    mutationFn: async (data: {
      title: string;
      description?: string;
      position: number;
      listId: string;
    }) => {
      return await apiRequest("POST", "/api/board-cards", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", params?.id, "cards"] });
      // Also invalidate specific list cards if needed
      toast({
        title: "Sucesso",
        description: "Cartão criado com sucesso",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: "Falha ao criar cartão",
        variant: "destructive",
      });
    },
  });

  // Move card mutation
  const moveCardMutation = useMutation({
    mutationFn: async ({ cardId, newListId, newPosition }: {
      cardId: string;
      newListId: string;
      newPosition: number;
    }) => {
      return await apiRequest("PUT", `/api/board-cards/${cardId}/move`, {
        newListId,
        newPosition,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", params?.id, "cards"] });
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: "Falha ao mover cartão",
        variant: "destructive",
      });
    },
  });

  // Update card mutation
  const updateCardMutation = useMutation({
    mutationFn: async ({ id, ...data }: {
      id: string;
      title?: string;
      description?: string;
      dueDate?: Date;
      labels?: any[];
      assignedTo?: string[];
    }) => {
      return await apiRequest("PUT", `/api/board-cards/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", params?.id, "cards"] });
      toast({
        title: "Sucesso",
        description: "Cartão atualizado com sucesso",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: "Falha ao atualizar cartão",
        variant: "destructive",
      });
    },
  });

  const handleCreateList = (title: string) => {
    const position = Array.isArray(lists) ? lists.length : 0;
    createListMutation.mutate({ title, position });
  };

  const handleCreateCard = (listId: string, title: string, description?: string) => {
    const listCards = Array.isArray(allCards) ? allCards.filter((card: any) => card.listId === listId) : [];
    const position = listCards.length;
    createCardMutation.mutate({ title, description, position, listId });
  };

  const handleMoveCard = (cardId: string, newListId: string, newPosition: number) => {
    moveCardMutation.mutate({ cardId, newListId, newPosition });
  };

  const handleUpdateCard = (id: string, data: any) => {
    updateCardMutation.mutate({ id, ...data });
  };

  if (isLoading || boardLoading || listsLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando quadro...</p>
        </div>
      </div>
    );
  }

  if (boardError || !board) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Quadro Não Encontrado</h1>
          <p className="text-muted-foreground">O quadro que você está procurando não existe.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar />
        
        <main className="flex-1 overflow-hidden">
          <KanbanBoard
            board={board as any}
            lists={Array.isArray(lists) ? lists : []}
            cards={Array.isArray(allCards) ? allCards : []}
            currentUser={currentUser as any}
            onCreateList={handleCreateList}
            onCreateCard={handleCreateCard}
            onMoveCard={handleMoveCard}
            onUpdateCard={handleUpdateCard}
          />
        </main>
      </div>
    </div>
  );
}
