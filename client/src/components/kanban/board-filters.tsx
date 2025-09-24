import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  Search,
  Filter,
  Users,
  Calendar,
  Tag,
  CheckSquare,
  X,
  ChevronDown,
  UserX,
  Clock,
  AlertCircle,
  Activity,
  Eye,
  EyeOff
} from "lucide-react";
import { cn } from "@/lib/utils";
import { apiRequest } from "@/lib/api";
import type { BoardCard } from "@shared/schema";

interface BoardFiltersProps {
  boardId: string;
  onFiltersChange: (filters: FilterState) => void;
  cardCount?: number;
  filteredCardCount?: number;
  currentUser?: { id: string; firstName?: string; lastName?: string };
}

export interface FilterState {
  keyword: string;
  members: string[]; // 'no-members', 'assigned-to-me', or user IDs
  completed?: boolean; // true for completed, false for incomplete, undefined for all
  dueDateFilter?: 'no-dates' | 'overdue' | 'due-day' | 'due-week' | 'due-month';
  labels: string[];
  showEmptyLists: boolean;
}

const dueDateOptions = [
  { value: 'no-dates', label: 'Sem prazo', icon: Calendar },
  { value: 'overdue', label: 'Vencidos', icon: AlertCircle },
  { value: 'due-day', label: 'Vence hoje', icon: Clock },
  { value: 'due-week', label: 'Vence esta semana', icon: Clock },
  { value: 'due-month', label: 'Vence este mês', icon: Clock },
];

const statusOptions = [
  { value: 'incomplete', label: 'Incompletos', icon: CheckSquare },
  { value: 'complete', label: 'Completos', icon: CheckSquare },
];

const memberOptions = [
  { value: 'no-members', label: 'Sem membros', icon: UserX },
  { value: 'assigned-to-me', label: 'Atribuídos a mim', icon: Users },
];


export default function BoardFilters({ 
  boardId, 
  onFiltersChange, 
  cardCount = 0, 
  filteredCardCount = 0,
  currentUser 
}: BoardFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    keyword: '',
    members: [],
    completed: undefined,
    dueDateFilter: undefined,
    labels: [],
    showEmptyLists: true,
  });

  // Fetch board members and labels for filters
  const { data: boardMembers = [] } = useQuery({
    queryKey: [`/api/boards/${boardId}/members`],
    queryFn: () => apiRequest("GET", `/api/boards/${boardId}/members`),
    retry: false,
  });

  const { data: availableLabels = [] } = useQuery({
    queryKey: [`/api/boards/${boardId}/labels`],
    queryFn: () => apiRequest("GET", `/api/boards/${boardId}/labels`).catch(() => [
      { id: 'high-priority', name: 'Alta Prioridade', color: '#ef4444' },
      { id: 'medium-priority', name: 'Média Prioridade', color: '#f59e0b' },
      { id: 'low-priority', name: 'Baixa Prioridade', color: '#10b981' },
      { id: 'bug', name: 'Bug', color: '#dc2626' },
      { id: 'feature', name: 'Funcionalidade', color: '#2563eb' },
      { id: 'improvement', name: 'Melhoria', color: '#7c3aed' },
    ]),
    retry: false,
  });

  // Update parent when filters change
  useEffect(() => {
    onFiltersChange(filters);
  }, [filters, onFiltersChange]);

  const updateFilter = (key: keyof FilterState, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const addMemberFilter = (memberId: string) => {
    if (!filters.members.includes(memberId)) {
      updateFilter('members', [...filters.members, memberId]);
    }
  };

  const removeMemberFilter = (memberId: string) => {
    updateFilter('members', filters.members.filter(id => id !== memberId));
  };

  const addLabelFilter = (labelId: string) => {
    if (!filters.labels.includes(labelId)) {
      updateFilter('labels', [...filters.labels, labelId]);
    }
  };

  const removeLabelFilter = (labelId: string) => {
    updateFilter('labels', filters.labels.filter(id => id !== labelId));
  };

  const clearAllFilters = () => {
    setFilters({
      keyword: '',
      members: [],
      completed: undefined,
      dueDateFilter: undefined,
      labels: [],
      showEmptyLists: true,
    });
  };

  const hasActiveFilters = () => {
    return !!(
      filters.keyword ||
      filters.members.length > 0 ||
      filters.completed !== undefined ||
      filters.dueDateFilter ||
      filters.labels.length > 0
    );
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.keyword) count++;
    if (filters.members.length > 0) count += filters.members.length;
    if (filters.completed !== undefined) count++;
    if (filters.dueDateFilter) count++;
    if (filters.labels.length > 0) count += filters.labels.length;
    return count;
  };

  const getMemberName = (memberId: string) => {
    if (memberId === 'no-members') return 'Sem membros';
    if (memberId === 'assigned-to-me') return 'Atribuídos a mim';
    const member = boardMembers.find((m: any) => m.userId === memberId);
    return member ? `${member.user.firstName} ${member.user.lastName}` : 'Membro desconhecido';
  };

  const getLabelName = (labelId: string) => {
    const label = availableLabels.find((l: any) => l.id === labelId);
    return label?.name || labelId;
  };

  const getLabelColor = (labelId: string) => {
    const label = availableLabels.find((l: any) => l.id === labelId);
    return label?.color || '#6b7280';
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Pesquisar cartões..."
            value={filters.keyword}
            onChange={(e) => updateFilter('keyword', e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Button
          variant={hasActiveFilters() ? "default" : "outline"}
          size="sm"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2"
        >
          <Filter className="w-4 h-4" />
          Filtros
          {hasActiveFilters() && (
            <Badge variant="secondary" className="ml-1 px-1.5 py-0.5 text-xs">
              {getActiveFilterCount()}
            </Badge>
          )}
          <ChevronDown className={cn(
            "w-4 h-4 transition-transform",
            isExpanded && "transform rotate-180"
          )} />
        </Button>

        {hasActiveFilters() && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Expanded Filters */}
      {isExpanded && (
        <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Members Filter */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Membros</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    <Users className="w-4 h-4 mr-2" />
                    Selecionar membros
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-0">
                  <Command>
                    <CommandInput placeholder="Buscar membros..." />
                    <CommandEmpty>Nenhum membro encontrado.</CommandEmpty>
                    <CommandGroup>
                      {memberOptions.map(option => {
                        const Icon = option.icon;
                        const isSelected = filters.members.includes(option.value);
                        return (
                          <CommandItem
                            key={option.value}
                            onSelect={() => {
                              if (isSelected) {
                                removeMemberFilter(option.value);
                              } else {
                                addMemberFilter(option.value);
                              }
                            }}
                            className="flex items-center justify-between"
                          >
                            <div className="flex items-center">
                              <Icon className="w-4 h-4 mr-2" />
                              {option.label}
                            </div>
                            {isSelected && <CheckSquare className="w-4 h-4" />}
                          </CommandItem>
                        );
                      })}
                      <Separator className="my-2" />
                      {boardMembers.map((member: any) => {
                        const isSelected = filters.members.includes(member.userId);
                        return (
                          <CommandItem
                            key={member.userId}
                            onSelect={() => {
                              if (isSelected) {
                                removeMemberFilter(member.userId);
                              } else {
                                addMemberFilter(member.userId);
                              }
                            }}
                            className="flex items-center justify-between"
                          >
                            <div className="flex items-center">
                              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center mr-2">
                                <span className="text-xs font-medium">
                                  {member.user.firstName?.[0]}{member.user.lastName?.[0]}
                                </span>
                              </div>
                              {member.user.firstName} {member.user.lastName}
                            </div>
                            {isSelected && <CheckSquare className="w-4 h-4" />}
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            {/* Status Filter */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Status</Label>
              <Select 
                value={filters.completed === undefined ? '' : (filters.completed ? 'complete' : 'incomplete')} 
                onValueChange={(value) => {
                  if (value === '') {
                    updateFilter('completed', undefined);
                  } else {
                    updateFilter('completed', value === 'complete');
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Todos os status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos os status</SelectItem>
                  {statusOptions.map(option => {
                    const Icon = option.icon;
                    return (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex items-center">
                          <Icon className="w-4 h-4 mr-2" />
                          {option.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            {/* Due Date Filter */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Data de Entrega</Label>
              <Select 
                value={filters.dueDateFilter || ''} 
                onValueChange={(value) => updateFilter('dueDateFilter', value || undefined)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Todas as datas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todas as datas</SelectItem>
                  {dueDateOptions.map(option => {
                    const Icon = option.icon;
                    return (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex items-center">
                          <Icon className="w-4 h-4 mr-2" />
                          {option.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            {/* Labels Filter */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Etiquetas</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    <Tag className="w-4 h-4 mr-2" />
                    Selecionar etiquetas
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-0">
                  <Command>
                    <CommandInput placeholder="Buscar etiquetas..." />
                    <CommandEmpty>Nenhuma etiqueta encontrada.</CommandEmpty>
                    <CommandGroup>
                      {availableLabels.map((label: any) => {
                        const isSelected = filters.labels.includes(label.id);
                        return (
                          <CommandItem
                            key={label.id}
                            onSelect={() => {
                              if (isSelected) {
                                removeLabelFilter(label.id);
                              } else {
                                addLabelFilter(label.id);
                              }
                            }}
                            className="flex items-center justify-between"
                          >
                            <div className="flex items-center">
                              <div 
                                className="w-4 h-4 rounded mr-2"
                                style={{ backgroundColor: label.color }}
                              />
                              {label.name}
                            </div>
                            {isSelected && <CheckSquare className="w-4 h-4" />}
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Additional Options */}
          <Separator />
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Switch
                id="show-empty-lists"
                checked={filters.showEmptyLists}
                onCheckedChange={(checked) => updateFilter('showEmptyLists', checked)}
              />
              <Label htmlFor="show-empty-lists" className="text-sm">
                Mostrar listas vazias
              </Label>
            </div>
            
            {cardCount > 0 && (
              <div className="text-sm text-muted-foreground">
                Mostrando {filteredCardCount} de {cardCount} cartões
              </div>
            )}
          </div>
        </div>
      )}

      {/* Active Filter Pills */}
      {hasActiveFilters() && (
        <div className="flex flex-wrap gap-2">
          {filters.keyword && (
            <Badge variant="secondary" className="flex items-center gap-1">
              <Search className="w-3 h-3" />
              "{filters.keyword}"
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 w-4 h-4 ml-1"
                onClick={() => updateFilter('keyword', '')}
              >
                <X className="w-3 h-3" />
              </Button>
            </Badge>
          )}
          
          {filters.members.map(memberId => (
            <Badge key={memberId} variant="secondary" className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              {getMemberName(memberId)}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 w-4 h-4 ml-1"
                onClick={() => removeMemberFilter(memberId)}
              >
                <X className="w-3 h-3" />
              </Button>
            </Badge>
          ))}
          
          {filters.completed !== undefined && (
            <Badge variant="secondary" className="flex items-center gap-1">
              <CheckSquare className="w-3 h-3" />
              {filters.completed ? 'Completos' : 'Incompletos'}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 w-4 h-4 ml-1"
                onClick={() => updateFilter('completed', undefined)}
              >
                <X className="w-3 h-3" />
              </Button>
            </Badge>
          )}
          
          {filters.dueDateFilter && (
            <Badge variant="secondary" className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {dueDateOptions.find(opt => opt.value === filters.dueDateFilter)?.label}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 w-4 h-4 ml-1"
                onClick={() => updateFilter('dueDateFilter', undefined)}
              >
                <X className="w-3 h-3" />
              </Button>
            </Badge>
          )}
          
          {filters.labels.map(labelId => (
            <Badge key={labelId} variant="secondary" className="flex items-center gap-1">
              <div 
                className="w-3 h-3 rounded"
                style={{ backgroundColor: getLabelColor(labelId) }}
              />
              {getLabelName(labelId)}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 w-4 h-4 ml-1"
                onClick={() => removeLabelFilter(labelId)}
              >
                <X className="w-3 h-3" />
              </Button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}