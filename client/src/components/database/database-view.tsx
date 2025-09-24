import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Calendar, Database, LayoutGrid, Plus, Filter, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import type { Page } from "@shared/schema";

interface DatabaseViewProps {
  page: Page;
}

const viewOptions = [
  { id: "table", name: "Table", icon: Table },
  { id: "kanban", name: "Board", icon: Database },
  { id: "calendar", name: "Calendar", icon: Calendar },
  { id: "gallery", name: "Gallery", icon: LayoutGrid },
];

// Mock database data - in real app this would come from API
const mockProperties = {
  title: { type: "title", name: "Name" },
  status: { type: "select", name: "Status", options: ["Not started", "In progress", "Complete"] },
  assignee: { type: "person", name: "Assignee" },
  priority: { type: "select", name: "Priority", options: ["Low", "Medium", "High"] },
  dueDate: { type: "date", name: "Due Date" },
  tags: { type: "multi_select", name: "Tags", options: ["Design", "Development", "Marketing", "Research"] },
};

const mockEntries = [
  {
    id: "1",
    title: "Design user interface mockups",
    status: "In progress",
    assignee: "Sarah Chen",
    priority: "High",
    dueDate: "2024-01-15",
    tags: ["Design", "Research"],
  },
  {
    id: "2",
    title: "Implement authentication system",
    status: "Not started",
    assignee: "Alex Johnson",
    priority: "Medium",
    dueDate: "2024-01-20",
    tags: ["Development"],
  },
  {
    id: "3",
    title: "Create marketing materials",
    status: "Complete",
    assignee: "Mike Rodriguez",
    priority: "Low",
    dueDate: "2024-01-10",
    tags: ["Marketing", "Design"],
  },
  {
    id: "4",
    title: "User research interviews",
    status: "In progress",
    assignee: "Sarah Chen",
    priority: "High",
    dueDate: "2024-01-18",
    tags: ["Research"],
  },
];

export default function DatabaseView({ page }: DatabaseViewProps) {
  const [currentView, setCurrentView] = useState("table");
  const [searchQuery, setSearchQuery] = useState("");

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Complete":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "In progress":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      case "Not started":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      case "Medium":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300";
      case "Low":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
    }
  };

  const getTagColor = (tag: string) => {
    const colors = {
      Design: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
      Development: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      Marketing: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      Research: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
    };
    return colors[tag as keyof typeof colors] || "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
  };

  const filteredEntries = mockEntries.filter(entry =>
    entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.assignee.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.status.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-full p-6">
      {/* Database Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            {page.icon && (
              <span className="text-2xl" data-testid="text-database-icon">{page.icon}</span>
            )}
            <h1 className="text-2xl font-bold text-foreground" data-testid="text-database-title">
              {page.title}
            </h1>
          </div>

          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" data-testid="button-filter">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
            <Button size="sm" data-testid="button-add-entry">
              <Plus className="w-4 h-4 mr-2" />
              New
            </Button>
          </div>
        </div>

        {/* View Switcher */}
        <div className="flex items-center justify-between">
          <div className="flex items-center bg-muted rounded-lg p-1">
            {viewOptions.map((option) => {
              const Icon = option.icon;
              return (
                <Button
                  key={option.id}
                  variant={currentView === option.id ? "default" : "ghost"}
                  size="sm"
                  className={cn(
                    "px-3 py-1 text-xs font-medium",
                    currentView === option.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  onClick={() => setCurrentView(option.id)}
                  data-testid={`button-view-${option.id}`}
                >
                  <Icon className="w-3 h-3 mr-1" />
                  {option.name}
                </Button>
              );
            })}
          </div>

          <div className="flex items-center space-x-2">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 text-sm bg-muted rounded-lg border border-input focus:outline-none focus:ring-2 focus:ring-ring w-64"
                data-testid="input-database-search"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Database Content */}
      <Card className="border-border">
        <CardContent className="p-0">
          {currentView === "table" && (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[300px]">Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Assignee</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Tags</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEntries.map((entry) => (
                    <TableRow key={entry.id} data-testid={`table-row-${entry.id}`}>
                      <TableCell className="font-medium">
                        {entry.title}
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(entry.status)}>
                          {entry.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <img
                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${entry.assignee}`}
                            alt={entry.assignee}
                            className="w-6 h-6 rounded-full"
                          />
                          <span>{entry.assignee}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getPriorityColor(entry.priority)}>
                          {entry.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {entry.dueDate ? format(new Date(entry.dueDate), "MMM d, yyyy") : "-"}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {entry.tags.map((tag) => (
                            <Badge key={tag} variant="outline" className={getTagColor(tag)}>
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {currentView === "kanban" && (
            <div className="p-6">
              <div className="text-center py-12">
                <Database className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-medium text-foreground mb-2">Board View</h3>
                <p className="text-muted-foreground">Board view is coming soon. Switch to table view to see your data.</p>
              </div>
            </div>
          )}

          {currentView === "calendar" && (
            <div className="p-6">
              <div className="text-center py-12">
                <Calendar className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-medium text-foreground mb-2">Calendar View</h3>
                <p className="text-muted-foreground">Calendar view is coming soon. Switch to table view to see your data.</p>
              </div>
            </div>
          )}

          {currentView === "gallery" && (
            <div className="p-6">
              <div className="text-center py-12">
                <LayoutGrid className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-medium text-foreground mb-2">Gallery View</h3>
                <p className="text-muted-foreground">Gallery view is coming soon. Switch to table view to see your data.</p>
              </div>
            </div>
          )}

          {filteredEntries.length === 0 && currentView === "table" && (
            <div className="text-center py-12">
              <Database className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-medium text-foreground mb-2">No entries found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery ? "Try adjusting your search terms" : "Get started by adding your first entry"}
              </p>
              <Button data-testid="button-add-first-entry">
                <Plus className="w-4 h-4 mr-2" />
                Add Entry
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
