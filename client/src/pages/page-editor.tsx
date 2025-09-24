import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/top-bar";
import BlockEditor from "@/components/editor/block-editor";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Page, Block } from "@shared/schema";

export default function PageEditor() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [, params] = useRoute("/page/:id");
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Não Autorizado",
        description: "Você foi desconectado. Fazendo login novamente...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Fetch page data
  const { data: page, isLoading: pageLoading, error: pageError } = useQuery({
    queryKey: ["/api/pages", params?.id],
    enabled: !!params?.id,
    retry: false,
  });

  // Fetch page blocks
  const { data: blocks, isLoading: blocksLoading } = useQuery({
    queryKey: ["/api/pages", params?.id, "blocks"],
    enabled: !!params?.id,
    retry: false,
  });

  // Update page mutation
  const updatePageMutation = useMutation({
    mutationFn: async (data: { title?: string; icon?: string; cover?: string }) => {
      return await apiRequest("PUT", `/api/pages/${params?.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pages", params?.id] });
      toast({
        title: "Sucesso",
        description: "Página atualizada com sucesso",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Não Autorizado",
          description: "Você foi desconectado. Fazendo login novamente...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erro",
        description: "Falha ao atualizar página",
        variant: "destructive",
      });
    },
  });

  // Create block mutation
  const createBlockMutation = useMutation({
    mutationFn: async (blockData: {
      type: string;
      content: any;
      position: number;
      parentBlockId?: string;
    }) => {
      return await apiRequest("POST", "/api/blocks", {
        ...blockData,
        pageId: params?.id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pages", params?.id, "blocks"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Não Autorizado",
          description: "Você foi desconectado. Fazendo login novamente...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erro",
        description: "Falha ao criar bloco",
        variant: "destructive",
      });
    },
  });

  // Update block mutation
  const updateBlockMutation = useMutation({
    mutationFn: async ({ id, ...data }: { id: string; type?: string; content?: any; position?: number }) => {
      return await apiRequest("PUT", `/api/blocks/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pages", params?.id, "blocks"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Não Autorizado",
          description: "Você foi desconectado. Fazendo login novamente...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erro",
        description: "Falha ao atualizar bloco",
        variant: "destructive",
      });
    },
  });

  // Delete block mutation
  const deleteBlockMutation = useMutation({
    mutationFn: async (blockId: string) => {
      return await apiRequest("DELETE", `/api/blocks/${blockId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pages", params?.id, "blocks"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Não Autorizado",
          description: "Você foi desconectado. Fazendo login novamente...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erro",
        description: "Falha ao excluir bloco",
        variant: "destructive",
      });
    },
  });

  const handleUpdatePage = (data: { title?: string; icon?: string; cover?: string }) => {
    updatePageMutation.mutate(data);
  };

  const handleCreateBlock = (blockData: {
    type: string;
    content: any;
    position: number;
    parentBlockId?: string;
  }) => {
    createBlockMutation.mutate(blockData);
  };

  const handleUpdateBlock = (id: string, data: { type?: string; content?: any; position?: number }) => {
    updateBlockMutation.mutate({ id, ...data });
  };

  const handleDeleteBlock = (blockId: string) => {
    deleteBlockMutation.mutate(blockId);
  };

  if (isLoading || pageLoading || blocksLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando página...</p>
        </div>
      </div>
    );
  }

  if (pageError || !page) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Página Não Encontrada</h1>
          <p className="text-muted-foreground">A página que você está procurando não existe.</p>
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
          <div className="max-w-4xl mx-auto p-6">
            <BlockEditor
              page={page as any}
              blocks={Array.isArray(blocks) ? blocks : []}
              isEditing={isEditing}
              onUpdatePage={handleUpdatePage}
              onCreateBlock={handleCreateBlock}
              onUpdateBlock={handleUpdateBlock}
              onDeleteBlock={handleDeleteBlock}
              onToggleEdit={() => setIsEditing(!isEditing)}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
