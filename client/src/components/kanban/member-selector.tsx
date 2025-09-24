import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Search, X, Check } from "lucide-react";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  profileImageUrl?: string;
}

interface MemberSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  currentMembers: string[];
  onUpdateMembers: (memberIds: string[]) => void;
  boardId?: string;
}


export default function MemberSelector({
  isOpen,
  onClose,
  currentMembers,
  onUpdateMembers,
  boardId,
}: MemberSelectorProps) {
  const [selectedMembers, setSelectedMembers] = useState<string[]>(currentMembers);
  const [searchQuery, setSearchQuery] = useState("");
  // Fetch board members
  const { data: boardMembers = [] } = useQuery({
    queryKey: [`/api/boards/${boardId}/members`],
    queryFn: () => apiRequest("GET", `/api/boards/${boardId}/members`),
    enabled: !!boardId,
    retry: false,
  });

  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);

  useEffect(() => {
    const allUsers = boardMembers.map((m: any) => m.user || m);
    if (searchQuery.trim()) {
      const filtered = allUsers.filter((user: User) =>
        user.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else {
      setFilteredUsers(allUsers);
    }
  }, [searchQuery, boardMembers]);

  useEffect(() => {
    setSelectedMembers(currentMembers);
  }, [currentMembers]);

  const handleToggleMember = (userId: string) => {
    if (selectedMembers.includes(userId)) {
      setSelectedMembers(selectedMembers.filter(id => id !== userId));
    } else {
      setSelectedMembers([...selectedMembers, userId]);
    }
  };

  const handleSave = () => {
    onUpdateMembers(selectedMembers);
    onClose();
  };

  const getUserById = (id: string) => {
    const member = boardMembers.find((m: any) => m.userId === id || m.user?.id === id);
    return member?.user || member;
  };

  const getUserInitials = (user: User) => {
    return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
  };

  const getAvatarUrl = (user: User) => {
    return user.profileImageUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[70vh]">
        <DialogHeader>
          <DialogTitle>Membros do cartão</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Selected Members */}
          {selectedMembers.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-2">Membros selecionados</h4>
              <div className="flex flex-wrap gap-2">
                {selectedMembers.map((memberId) => {
                  const user = getUserById(memberId);
                  if (!user) return null;
                  return (
                    <Badge
                      key={memberId}
                      variant="secondary"
                      className="flex items-center space-x-1 pl-1 pr-2"
                    >
                      <Avatar className="w-5 h-5">
                        <AvatarImage src={getAvatarUrl(user)} />
                        <AvatarFallback className="text-xs">
                          {getUserInitials(user)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs">{user.firstName}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="w-3 h-3 p-0 ml-1 hover:bg-destructive hover:text-destructive-foreground"
                        onClick={() => handleToggleMember(memberId)}
                      >
                        <X className="w-2 h-2" />
                      </Button>
                    </Badge>
                  );
                })}
              </div>
            </div>
          )}

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar membros..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Available Members */}
          <div className="space-y-2 max-h-64 overflow-y-auto">
            <h4 className="text-sm font-medium">Membros disponíveis</h4>
            {filteredUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-2 hover:bg-muted rounded-lg cursor-pointer"
                onClick={() => handleToggleMember(user.id)}
              >
                <div className="flex items-center space-x-3">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={getAvatarUrl(user)} />
                    <AvatarFallback className="text-sm">
                      {getUserInitials(user)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="text-sm font-medium">
                      {user.firstName} {user.lastName}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {user.email}
                    </div>
                  </div>
                </div>
                {selectedMembers.includes(user.id) && (
                  <Check className="w-4 h-4 text-primary" />
                )}
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-2 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button onClick={handleSave}>
              Salvar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}