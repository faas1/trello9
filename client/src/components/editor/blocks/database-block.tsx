import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Database, Table, Calendar, LayoutGrid, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Block, DatabaseBlockContent } from "@/types";

interface DatabaseBlockProps {
  block: Block;
  isEditing: boolean;
  onUpdate: (content: any) => void;
  onDelete: () => void;
}

export default function DatabaseBlock({ 
  block, 
  isEditing, 
  onUpdate, 
  onDelete 
}: DatabaseBlockProps) {
  const content = block.content as DatabaseBlockContent;
  const [view, setView] = useState(content?.view || "table");
  const [properties, setProperties] = useState(content?.properties || {});

  useEffect(() => {
    const content = block.content as DatabaseBlockContent;
    setView(content?.view || "table");
    setProperties(content?.properties || {});
  }, [block.content]);

  const handleViewChange = (newView: string) => {
    setView(newView);
    onUpdate({ view: newView, properties });
  };

  const viewOptions = [
    { id: "table", name: "Table", icon: Table },
    { id: "kanban", name: "Board", icon: Database },
    { id: "calendar", name: "Calendar", icon: Calendar },
    { id: "gallery", name: "Gallery", icon: LayoutGrid },
  ];

  const mockData = [
    { id: 1, title: "Task 1", status: "In Progress", assignee: "John Doe", dueDate: "2024-01-15" },
    { id: 2, title: "Task 2", status: "Todo", assignee: "Jane Smith", dueDate: "2024-01-20" },
    { id: 3, title: "Task 3", status: "Done", assignee: "Bob Johnson", dueDate: "2024-01-10" },
  ];

  if (!isEditing && Object.keys(properties).length === 0) {
    return null;
  }

  return (
    <Card className="my-4" data-testid={`database-block-${block.id}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Database className="w-5 h-5" />
            <span>Database</span>
          </CardTitle>
          
          {isEditing && (
            <div className="flex items-center bg-muted rounded-lg p-1">
              {viewOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <Button
                    key={option.id}
                    variant={view === option.id ? "default" : "ghost"}
                    size="sm"
                    className={cn(
                      "px-3 py-1 text-xs font-medium",
                      view === option.id
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                    onClick={() => handleViewChange(option.id)}
                    data-testid={`button-db-view-${option.id}`}
                  >
                    <Icon className="w-3 h-3 mr-1" />
                    {option.name}
                  </Button>
                );
              })}
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent>
        {Object.keys(properties).length === 0 ? (
          <div className="text-center py-8">
            <Database className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
            <p className="text-muted-foreground mb-4">No database configured yet</p>
            {isEditing && (
              <Button 
                size="sm"
                onClick={() => onUpdate({ 
                  properties: {
                    title: { type: "title", name: "Title" },
                    status: { type: "select", name: "Status" },
                    assignee: { type: "person", name: "Assignee" },
                    dueDate: { type: "date", name: "Due Date" }
                  }, 
                  view 
                })}
                data-testid={`button-setup-database-${block.id}`}
              >
                <Plus className="w-4 h-4 mr-2" />
                Set up database
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {view === "table" && (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-border">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Title</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Status</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Assignee</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Due Date</th>
                    </tr>
                  </thead>
                  <tbody className="bg-card divide-y divide-border">
                    {mockData.map((row) => (
                      <tr key={row.id}>
                        <td className="px-4 py-3 text-sm text-foreground">{row.title}</td>
                        <td className="px-4 py-3">
                          <span className={cn(
                            "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                            row.status === "Done" ? "bg-green-100 text-green-800" :
                            row.status === "In Progress" ? "bg-yellow-100 text-yellow-800" :
                            "bg-gray-100 text-gray-800"
                          )}>
                            {row.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-foreground">{row.assignee}</td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">{row.dueDate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            
            {view !== "table" && (
              <div className="text-center py-8 text-muted-foreground">
                <p>{view.charAt(0).toUpperCase() + view.slice(1)} view not implemented yet</p>
              </div>
            )}
            
            {isEditing && (
              <Button 
                variant="outline" 
                size="sm"
                data-testid={`button-add-row-${block.id}`}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add row
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
