import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Calendar as CalendarIcon, Clock, X } from "lucide-react";

interface DatePickerProps {
  isOpen: boolean;
  onClose: () => void;
  currentDate?: Date;
  onUpdateDate: (date: Date | null) => void;
}

export default function DatePicker({
  isOpen,
  onClose,
  currentDate,
  onUpdateDate,
}: DatePickerProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    currentDate ? new Date(currentDate) : undefined
  );
  const [selectedTime, setSelectedTime] = useState<string>(
    currentDate ? format(new Date(currentDate), "HH:mm") : "12:00"
  );
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    setIsCalendarOpen(false);
  };

  const handleTimeChange = (time: string) => {
    setSelectedTime(time);
  };

  const handleSave = () => {
    if (selectedDate) {
      const [hours, minutes] = selectedTime.split(':').map(Number);
      const finalDate = new Date(selectedDate);
      finalDate.setHours(hours, minutes, 0, 0);
      onUpdateDate(finalDate);
    }
    onClose();
  };

  const handleRemoveDate = () => {
    onUpdateDate(null);
    onClose();
  };

  const handleQuickDate = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    setSelectedDate(date);
  };

  const isOverdue = selectedDate && selectedDate < new Date();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Editar data</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Quick Date Options */}
          <div>
            <Label className="text-sm font-medium">Opções rápidas</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickDate(0)}
              >
                Hoje
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickDate(1)}
              >
                Amanhã
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickDate(7)}
              >
                Próxima semana
              </Button>
            </div>
          </div>

          {/* Date Picker */}
          <div>
            <Label className="text-sm font-medium">Data</Label>
            <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal mt-2",
                    !selectedDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate ? (
                    format(selectedDate, "dd/MM/yyyy", { locale: ptBR })
                  ) : (
                    "Selecionar data"
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleDateSelect}
                  initialFocus
                  locale={ptBR}
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Time Picker */}
          {selectedDate && (
            <div>
              <Label className="text-sm font-medium">Hora</Label>
              <div className="flex items-center space-x-2 mt-2">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <Input
                  type="time"
                  value={selectedTime}
                  onChange={(e) => handleTimeChange(e.target.value)}
                  className="w-32"
                />
              </div>
            </div>
          )}

          {/* Preview */}
          {selectedDate && (
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">Data de vencimento</div>
                  <div className={cn(
                    "text-sm",
                    isOverdue ? "text-destructive" : "text-muted-foreground"
                  )}>
                    {format(
                      new Date(`${format(selectedDate, "yyyy-MM-dd")}T${selectedTime}`),
                      "dd 'de' MMMM 'de' yyyy 'às' HH:mm",
                      { locale: ptBR }
                    )}
                    {isOverdue && " (Vencido)"}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between pt-4 border-t">
            <div>
              {currentDate && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRemoveDate}
                  className="text-destructive hover:text-destructive"
                >
                  <X className="w-4 h-4 mr-1" />
                  Remover data
                </Button>
              )}
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button onClick={handleSave} disabled={!selectedDate}>
                Salvar
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}