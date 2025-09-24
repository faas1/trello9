import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Check, Plus, X, Pencil } from "lucide-react";

interface Label {
  id: string;
  name: string;
  color: string;
}

interface LabelEditorProps {
  isOpen: boolean;
  onClose: () => void;
  currentLabels: Label[];
  onUpdateLabels: (labels: Label[]) => void;
}

const DEFAULT_COLORS = [
  { name: "Verde", value: "green" },
  { name: "Amarelo", value: "yellow" },
  { name: "Laranja", value: "orange" },
  { name: "Vermelho", value: "red" },
  { name: "Roxo", value: "purple" },
  { name: "Azul", value: "blue" },
];

const getColorClasses = (color: string) => {
  const colorMap = {
    green: "bg-green-500 hover:bg-green-600",
    yellow: "bg-yellow-500 hover:bg-yellow-600",
    orange: "bg-orange-500 hover:bg-orange-600",
    red: "bg-red-500 hover:bg-red-600",
    purple: "bg-purple-500 hover:bg-purple-600",
    blue: "bg-blue-500 hover:bg-blue-600",
  };
  return colorMap[color as keyof typeof colorMap] || colorMap.blue;
};

const getBadgeColorClasses = (color: string) => {
  const colorMap = {
    green: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
    yellow: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
    orange: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
    red: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    purple: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
    blue: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  };
  return colorMap[color as keyof typeof colorMap] || colorMap.blue;
};

export default function LabelEditor({
  isOpen,
  onClose,
  currentLabels,
  onUpdateLabels,
}: LabelEditorProps) {
  const [labels, setLabels] = useState<Label[]>(currentLabels);
  const [isCreating, setIsCreating] = useState(false);
  const [newLabelName, setNewLabelName] = useState("");
  const [newLabelColor, setNewLabelColor] = useState("blue");
  const [editingLabel, setEditingLabel] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  const handleAddLabel = () => {
    if (newLabelName.trim()) {
      const newLabel: Label = {
        id: Date.now().toString(),
        name: newLabelName.trim(),
        color: newLabelColor,
      };
      setLabels([...labels, newLabel]);
      setNewLabelName("");
      setIsCreating(false);
    }
  };

  const handleRemoveLabel = (labelId: string) => {
    setLabels(labels.filter(label => label.id !== labelId));
  };

  const handleEditLabel = (label: Label) => {
    setEditingLabel(label.id);
    setEditingName(label.name);
  };

  const handleSaveEdit = (labelId: string) => {
    setLabels(labels.map(label => 
      label.id === labelId 
        ? { ...label, name: editingName.trim() || label.name }
        : label
    ));
    setEditingLabel(null);
    setEditingName("");
  };

  const handleSave = () => {
    onUpdateLabels(labels);
    onClose();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (editingLabel) {
        handleSaveEdit(editingLabel);
      } else if (isCreating) {
        handleAddLabel();
      }
    } else if (e.key === "Escape") {
      setEditingLabel(null);
      setIsCreating(false);
      setEditingName("");
      setNewLabelName("");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Etiquetas</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Current Labels */}
          <div className="space-y-2">
            {labels.map((label) => (
              <div key={label.id} className="flex items-center space-x-2 group">
                <div
                  className={cn(
                    "w-8 h-6 rounded",
                    getColorClasses(label.color)
                  )}
                />
                {editingLabel === label.id ? (
                  <Input
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onKeyDown={handleKeyPress}
                    className="flex-1 h-8"
                    autoFocus
                  />
                ) : (
                  <Badge 
                    variant="secondary"
                    className={cn("flex-1 justify-start cursor-pointer", getBadgeColorClasses(label.color))}
                    onClick={() => handleEditLabel(label)}
                  >
                    {label.name}
                  </Badge>
                )}
                <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {editingLabel === label.id ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="w-6 h-6 p-0"
                      onClick={() => handleSaveEdit(label.id)}
                    >
                      <Check className="w-3 h-3" />
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="w-6 h-6 p-0"
                      onClick={() => handleEditLabel(label)}
                    >
                      <Pencil className="w-3 h-3" />
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="w-6 h-6 p-0 text-destructive hover:text-destructive"
                    onClick={() => handleRemoveLabel(label.id)}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Create New Label */}
          {isCreating ? (
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <div
                  className={cn(
                    "w-8 h-6 rounded",
                    getColorClasses(newLabelColor)
                  )}
                />
                <Input
                  value={newLabelName}
                  onChange={(e) => setNewLabelName(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Nome da etiqueta"
                  className="flex-1"
                  autoFocus
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {DEFAULT_COLORS.map((color) => (
                  <Button
                    key={color.value}
                    variant={newLabelColor === color.value ? "default" : "outline"}
                    size="sm"
                    className={cn(
                      "w-8 h-8 p-0 rounded",
                      getColorClasses(color.value),
                      newLabelColor === color.value && "ring-2 ring-foreground"
                    )}
                    onClick={() => setNewLabelColor(color.value)}
                  />
                ))}
              </div>
              <div className="flex space-x-2">
                <Button size="sm" onClick={handleAddLabel} disabled={!newLabelName.trim()}>
                  Criar
                </Button>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  onClick={() => {
                    setIsCreating(false);
                    setNewLabelName("");
                  }}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={() => setIsCreating(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Criar nova etiqueta
            </Button>
          )}

          {/* Save Button */}
          <div className="flex justify-end space-x-2 pt-4">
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