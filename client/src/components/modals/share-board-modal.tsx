import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  Users,
  Link as LinkIcon,
  Mail,
  Globe,
  Lock,
  Building,
  Copy,
  Trash2,
  UserCheck,
  Eye,
  X,
  Plus
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, isUnauthorizedError } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ShareBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  boardId: string;
  boardTitle: string;
}

interface BoardMember {
  id: string;
  userId: string;
  boardId: string;
  role: 'admin' | 'normal' | 'observer';
  addedBy: string;
  createdAt: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
  };
}

interface BoardInvite {
  id: string;
  boardId: string;
  email: string;
  role: 'admin' | 'normal' | 'observer';
  token: string;
  invitedBy: string;
  createdAt: string;
  expiresAt: string;
  invitedByUser: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}

interface SharedLink {
  id: string;
  boardId: string;
  token: string;
  role: 'admin' | 'normal' | 'observer';
  createdBy: string;
  expiresAt?: string;
  isActive: boolean;
  createdAt: string;
}

const roleLabels = {
  admin: 'Administrador',
  normal: 'Membro',
  observer: 'Observador'
};

const roleDescriptions = {
  admin: 'Pode editar o quadro e gerenciar membros',
  normal: 'Pode editar cartões e listas',
  observer: 'Pode apenas visualizar o quadro'
};

const visibilityOptions = [
  {
    value: 'private',
    label: 'Particular',
    description: 'Apenas membros convidados podem ver este quadro',
    icon: Lock
  },
  {
    value: 'workspace',
    label: 'Área de trabalho',
    description: 'Todos os membros da área de trabalho podem ver',
    icon: Building
  },
  {
    value: 'organization',
    label: 'Organização',
    description: 'Todos os membros da organização podem ver',
    icon: Building
  },
  {
    value: 'public',
    label: 'Público',
    description: 'Qualquer pessoa na internet pode ver',
    icon: Globe
  }
];

export default function ShareBoardModal({ 
  isOpen, 
  onClose, 
  boardId, 
  boardTitle 
}: ShareBoardModalProps) {
  const [activeTab, setActiveTab] = useState<'invite' | 'members' | 'links' | 'visibility'>('invite');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'normal' | 'observer'>('normal');
  const [boardVisibility, setBoardVisibility] = useState<'private' | 'workspace' | 'organization' | 'public'>('private');
  const [newLinkRole, setNewLinkRole] = useState<'admin' | 'normal' | 'observer'>('observer');
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch board members
  const { data: members = [], isLoading: membersLoading } = useQuery({
    queryKey: [`/api/boards/${boardId}/members`],
    queryFn: () => apiRequest("GET", `/api/boards/${boardId}/members`),
    enabled: isOpen,
    retry: false,
  });

  // Fetch board invites
  const { data: invites = [], isLoading: invitesLoading } = useQuery({
    queryKey: [`/api/boards/${boardId}/invites`],
    queryFn: () => apiRequest("GET", `/api/boards/${boardId}/invites`),
    enabled: isOpen,
    retry: false,
  });

  // Fetch shared links
  const { data: sharedLinks = [], isLoading: linksLoading } = useQuery({
    queryKey: [`/api/boards/${boardId}/shared-links`],
    queryFn: () => apiRequest("GET", `/api/boards/${boardId}/shared-links`),
    enabled: isOpen,
    retry: false,
  });

  // Fetch board details for visibility
  const { data: board } = useQuery({
    queryKey: [`/api/boards/${boardId}`],
    queryFn: () => apiRequest("GET", `/api/boards/${boardId}`),
    enabled: isOpen,
    retry: false,
  });

  useEffect(() => {
    if (board?.visibility) {
      setBoardVisibility(board.visibility);
    }
  }, [board]);

  // Create invite mutation
  const createInviteMutation = useMutation({
    mutationFn: (data: { email: string; role: string }) =>
      apiRequest("POST", `/api/boards/${boardId}/invites`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/boards/${boardId}/invites`] });
      setInviteEmail('');
      setInviteRole('normal');
      toast({
        title: "Convite enviado",
        description: `Convite enviado para ${inviteEmail}`,
      });
    },
    onError: (error) => {
      handleError(error, "Erro ao enviar convite");
    },
  });

  // Create shared link mutation
  const createSharedLinkMutation = useMutation({
    mutationFn: (data: { role: string }) =>
      apiRequest("POST", `/api/boards/${boardId}/shared-links`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/boards/${boardId}/shared-links`] });
      toast({
        title: "Link criado",
        description: "Link compartilhável criado com sucesso",
      });
    },
    onError: (error) => {
      handleError(error, "Erro ao criar link");
    },
  });

  // Update board visibility mutation
  const updateVisibilityMutation = useMutation({
    mutationFn: (visibility: string) =>
      apiRequest("PUT", `/api/boards/${boardId}/visibility`, { visibility }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/boards/${boardId}`] });
      toast({
        title: "Visibilidade atualizada",
        description: "A visibilidade do quadro foi atualizada",
      });
    },
    onError: (error) => {
      handleError(error, "Erro ao atualizar visibilidade");
    },
  });

  // Delete shared link mutation
  const deleteSharedLinkMutation = useMutation({
    mutationFn: (linkId: string) =>
      apiRequest("DELETE", `/api/boards/${boardId}/shared-links/${linkId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/boards/${boardId}/shared-links`] });
      toast({
        title: "Link removido",
        description: "Link compartilhável removido",
      });
    },
    onError: (error) => {
      handleError(error, "Erro ao remover link");
    },
  });

  const handleError = (error: any, defaultMessage: string) => {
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
      description: defaultMessage,
      variant: "destructive",
    });
  };

  const handleSendInvite = () => {
    if (!inviteEmail.trim()) {
      toast({
        title: "Email obrigatório",
        description: "Por favor, insira um email válido",
        variant: "destructive",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(inviteEmail)) {
      toast({
        title: "Email inválido",
        description: "Por favor, insira um email válido",
        variant: "destructive",
      });
      return;
    }

    createInviteMutation.mutate({ email: inviteEmail, role: inviteRole });
  };

  const handleCreateSharedLink = () => {
    createSharedLinkMutation.mutate({ role: newLinkRole });
  };

  const handleCopyLink = async (token: string) => {
    const link = `${window.location.origin}/shared-board/${token}`;
    try {
      await navigator.clipboard.writeText(link);
      toast({
        title: "Link copiado",
        description: "Link copiado para a área de transferência",
      });
    } catch (err) {
      toast({
        title: "Erro",
        description: "Não foi possível copiar o link",
        variant: "destructive",
      });
    }
  };

  const handleVisibilityChange = (visibility: string) => {
    setBoardVisibility(visibility as 'private' | 'workspace' | 'organization' | 'public');
    updateVisibilityMutation.mutate(visibility);
  };

  const tabs = [
    { id: 'invite', label: 'Convidar', icon: Mail },
    { id: 'members', label: 'Membros', icon: Users },
    { id: 'links', label: 'Links', icon: LinkIcon },
    { id: 'visibility', label: 'Visibilidade', icon: Eye },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Compartilhar "{boardTitle}"
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 flex flex-col min-h-0">
          {/* Tab Navigation */}
          <div className="flex border-b">
            {tabs.map(tab => {
              const IconComponent = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors",
                    activeTab === tab.id
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  )}
                >
                  <IconComponent className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Invite Tab */}
            {activeTab === 'invite' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Convidar por email</CardTitle>
                    <CardDescription>
                      Envie um convite por email para colaborar neste quadro
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="invite-email">Email</Label>
                      <Input
                        id="invite-email"
                        type="email"
                        placeholder="exemplo@email.com"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendInvite()}
                      />
                    </div>

                    <div>
                      <Label htmlFor="invite-role">Função</Label>
                      <Select value={inviteRole} onValueChange={(value: any) => setInviteRole(value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(roleLabels).map(([value, label]) => (
                            <SelectItem key={value} value={value}>
                              <div>
                                <div className="font-medium">{label}</div>
                                <div className="text-sm text-muted-foreground">
                                  {roleDescriptions[value as keyof typeof roleDescriptions]}
                                </div>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <Button 
                      onClick={handleSendInvite}
                      disabled={createInviteMutation.isPending}
                      className="w-full"
                    >
                      {createInviteMutation.isPending ? "Enviando..." : "Enviar convite"}
                    </Button>
                  </CardContent>
                </Card>

                {/* Pending Invites */}
                {invites.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Convites pendentes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {invites.map((invite: BoardInvite) => (
                          <div key={invite.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                                <Mail className="w-4 h-4" />
                              </div>
                              <div>
                                <div className="font-medium">{invite.email}</div>
                                <div className="text-sm text-muted-foreground">
                                  Convidado como {roleLabels[invite.role]}
                                </div>
                              </div>
                            </div>
                            <Badge variant="outline">Pendente</Badge>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* Members Tab */}
            {activeTab === 'members' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">Membros do quadro</h3>
                  <Badge variant="outline">{members.length} membros</Badge>
                </div>

                <div className="space-y-3">
                  {members.map((member: BoardMember) => (
                    <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-sm font-medium">
                            {member.user.firstName?.[0]}{member.user.lastName?.[0]}
                          </span>
                        </div>
                        <div>
                          <div className="font-medium">
                            {member.user.firstName} {member.user.lastName}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {member.user.email}
                          </div>
                        </div>
                      </div>
                      <Badge>{roleLabels[member.role]}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Links Tab */}
            {activeTab === 'links' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Criar link compartilhável</CardTitle>
                    <CardDescription>
                      Crie um link que pode ser compartilhado com qualquer pessoa
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label>Permissão do link</Label>
                      <Select value={newLinkRole} onValueChange={(value: any) => setNewLinkRole(value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(roleLabels).map(([value, label]) => (
                            <SelectItem key={value} value={value}>
                              <div>
                                <div className="font-medium">{label}</div>
                                <div className="text-sm text-muted-foreground">
                                  {roleDescriptions[value as keyof typeof roleDescriptions]}
                                </div>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <Button 
                      onClick={handleCreateSharedLink}
                      disabled={createSharedLinkMutation.isPending}
                      className="w-full"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      {createSharedLinkMutation.isPending ? "Criando..." : "Criar link"}
                    </Button>
                  </CardContent>
                </Card>

                {/* Existing Links */}
                {sharedLinks.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Links ativos</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {sharedLinks.map((link: SharedLink) => (
                          <div key={link.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center gap-3">
                              <LinkIcon className="w-5 h-5 text-muted-foreground" />
                              <div>
                                <div className="font-medium">Link compartilhável</div>
                                <div className="text-sm text-muted-foreground">
                                  Permissão: {roleLabels[link.role]}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleCopyLink(link.token)}
                              >
                                <Copy className="w-4 h-4 mr-1" />
                                Copiar
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => deleteSharedLinkMutation.mutate(link.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* Visibility Tab */}
            {activeTab === 'visibility' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium mb-2">Visibilidade do quadro</h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    Escolha quem pode ver este quadro
                  </p>
                </div>

                <div className="space-y-3">
                  {visibilityOptions.map(option => {
                    const IconComponent = option.icon;
                    return (
                      <div
                        key={option.value}
                        className={cn(
                          "p-4 border rounded-lg cursor-pointer transition-colors",
                          boardVisibility === option.value
                            ? "border-primary bg-primary/5"
                            : "hover:bg-muted/50"
                        )}
                        onClick={() => handleVisibilityChange(option.value)}
                      >
                        <div className="flex items-start gap-3">
                          <IconComponent className="w-5 h-5 mt-0.5" />
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{option.label}</span>
                              {boardVisibility === option.value && (
                                <UserCheck className="w-4 h-4 text-primary" />
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              {option.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}