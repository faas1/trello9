import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { FileText, Database, Trello } from "lucide-react";

interface NewItemModalProps {
  onClose: () => void;
  defaultType?: "page" | "database" | "board" | null;
}

export default function NewItemModal({ onClose, defaultType }: NewItemModalProps) {
  const [selectedType, setSelectedType] = useState<"page" | "database" | "board" | null>(defaultType || null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch workspaces to get the current workspace
  const { data: workspaces } = useQuery({
    queryKey: ["/api/workspaces"],
    retry: false,
  });

  const currentWorkspace = Array.isArray(workspaces) ? workspaces[0] : null;

  // Create page mutation
  const createPageMutation = useMutation({
    mutationFn: async (data: { title: string; workspaceId: string }) => {
      return await apiRequest("POST", "/api/pages", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workspaces", currentWorkspace?.id, "pages"] });
      toast({
        title: "Sucesso",
        description: "Página criada com sucesso",
      });
      onClose();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Não autorizado",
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
        description: "Falha ao criar página",
        variant: "destructive",
      });
    },
  });

  // Create board mutation
  const createBoardMutation = useMutation({
    mutationFn: async (data: { title: string; description?: string; workspaceId: string }) => {
      return await apiRequest("POST", "/api/boards", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workspaces", currentWorkspace?.id, "boards"] });
      toast({
        title: "Sucesso",
        description: "Quadro criado com sucesso",
      });
      onClose();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Não autorizado",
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
        description: "Falha ao criar quadro",
        variant: "destructive",
      });
    },
  });

  const handleCreate = () => {
    if (!title.trim() || !currentWorkspace || !selectedType) return;

    const data = {
      title: title.trim(),
      workspaceId: currentWorkspace.id,
      ...(description.trim() && { description: description.trim() }),
    };

    if (selectedType === "page") {
      createPageMutation.mutate(data);
    } else if (selectedType === "board") {
      createBoardMutation.mutate(data);
    } else if (selectedType === "database") {
      // Create a page first, then convert it to a database
      createPageMutation.mutate(data);
    }
  };

  const isLoading = createPageMutation.isPending || createBoardMutation.isPending;

  if (!selectedType) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3">
          <Button
            variant="outline"
            className="h-auto p-4 justify-start space-x-3"
            onClick={() => setSelectedType("page")}
            data-testid="button-select-page"
          >
            <FileText className="w-6 h-6 text-primary" />
            <div className="text-left">
              <div className="font-medium">Página</div>
              <div className="text-sm text-muted-foreground">Criar uma nova página com blocos</div>
            </div>
          </Button>

          <Button
            variant="outline"
            className="h-auto p-4 justify-start space-x-3"
            onClick={() => setSelectedType("database")}
            data-testid="button-select-database"
          >
            <Database className="w-6 h-6 text-accent" />
            <div className="text-left">
              <div className="font-medium">Base de Dados</div>
              <div className="text-sm text-muted-foreground">Criar uma base de dados estruturada</div>
            </div>
          </Button>

          <Button
            variant="outline"
            className="h-auto p-4 justify-start space-x-3"
            onClick={() => setSelectedType("board")}
            data-testid="button-select-board"
          >
            <Trello className="w-6 h-6 text-green-600" />
            <div className="text-left">
              <div className="font-medium">Quadro</div>
              <div className="text-sm text-muted-foreground">Criar um quadro estilo Kanban</div>
            </div>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2 mb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setSelectedType(null)}
          data-testid="button-back"
        >
          ← Voltar
        </Button>
        <h3 className="text-lg font-semibold">
          Criar {selectedType === "page" ? "Página" : selectedType === "database" ? "Base de Dados" : "Quadro"}
        </h3>
      </div>

      <div className="space-y-4">
        <div>
          <Label htmlFor="title">Título</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={selectedType === 'page' ? 'Digite o título da página...' : selectedType === 'database' ? 'Digite o título da base de dados...' : 'Digite o título do quadro...'}
            className="mt-1"
            data-testid="input-item-title"
          />
        </div>

        {selectedType === "board" && (
          <div>
            <Label htmlFor="description">Descrição (opcional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Digite a descrição do quadro..."
              className="mt-1"
              data-testid="textarea-item-description"
            />
          </div>
        )}

        <div className="flex justify-end space-x-2 pt-4">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
            data-testid="button-cancel-create"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleCreate}
            disabled={!title.trim() || isLoading}
            data-testid="button-create-item"
          >
            {isLoading ? "Criando..." : "Criar"}
          </Button>
        </div>
      </div>
    </div>
  );
}
