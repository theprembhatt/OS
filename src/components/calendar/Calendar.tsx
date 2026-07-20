"use client";

import { useState, useMemo } from "react";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { EVENT_COLORS, type CalendarEvent, type EventColor, type WorkspaceId } from "@/lib/types";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Clock,
  Trash2,
} from "lucide-react";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  setHours,
  setMinutes,
  getHours,
} from "date-fns";

interface CalendarProps {
  workspaceId: WorkspaceId;
}

type CalendarView = "month" | "week" | "day";

export function Calendar({ workspaceId }: CalendarProps) {
  const { calendarEvents, createCalendarEvent, updateCalendarEvent, deleteCalendarEvent } =
    useAppStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<CalendarView>("month");
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Partial<CalendarEvent>>({});

  const events = calendarEvents.filter((e) => e.workspaceId === workspaceId);

  const monthDays = useMemo(() => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const calStart = startOfWeek(monthStart);
    const calEnd = endOfWeek(monthEnd);
    return eachDayOfInterval({ start: calStart, end: calEnd });
  }, [currentDate]);

  const weekDays = useMemo(() => {
    const weekStart = startOfWeek(currentDate);
    const weekEnd = endOfWeek(currentDate);
    return eachDayOfInterval({ start: weekStart, end: weekEnd });
  }, [currentDate]);

  const getEventsForDay = (day: Date) => {
    return events.filter((event) => {
      const eventDate = new Date(event.startDate);
      return isSameDay(eventDate, day);
    });
  };

  const handleCreateEvent = (date?: Date) => {
    const base = date || new Date();
    setEditingEvent({
      title: "",
      description: "",
      startDate: format(setMinutes(setHours(base, 9), 0), "yyyy-MM-dd'T'HH:mm"),
      endDate: format(setMinutes(setHours(base, 10), 0), "yyyy-MM-dd'T'HH:mm"),
      allDay: false,
      color: "default",
      workspaceId,
    });
    setShowEventForm(true);
  };

  const handleSaveEvent = () => {
    if (!editingEvent.title) return;

    if (editingEvent.id) {
      updateCalendarEvent(editingEvent.id, editingEvent);
    } else {
      createCalendarEvent({
        title: editingEvent.title || "Untitled Event",
        description: editingEvent.description || "",
        startDate: editingEvent.startDate || new Date().toISOString(),
        endDate: editingEvent.endDate || new Date().toISOString(),
        allDay: editingEvent.allDay || false,
        color: (editingEvent.color as EventColor) || "default",
        workspaceId,
      });
    }
    setShowEventForm(false);
    setEditingEvent({});
  };

  const handleDeleteEvent = (id: string) => {
    deleteCalendarEvent(id);
    setSelectedEvent(null);
  };

  const formatHour = (hour: number) => {
    return hour === 0 ? "12 AM" : hour < 12 ? `${hour} AM` : hour === 12 ? "12 PM" : `${hour - 12} PM`;
  };

  const hours = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold font-[var(--font-serif)] text-[var(--text-primary)]">
            {view === "month" && format(currentDate, "MMMM yyyy")}
            {view === "week" && `${format(weekDays[0], "MMM d")} — ${format(weekDays[6], "MMM d, yyyy")}`}
            {view === "day" && format(currentDate, "EEEE, MMMM d, yyyy")}
          </h2>
          <div className="flex items-center gap-1 ml-2">
            <button
              onClick={() =>
                view === "month"
                  ? setCurrentDate(subMonths(currentDate, 1))
                  : view === "week"
                  ? setCurrentDate(subWeeks(currentDate, 1))
                  : setCurrentDate(new Date(currentDate.getTime() - 86400000))
              }
              className="p-1 rounded hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="px-2 py-0.5 text-[12px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] rounded transition-colors"
            >
              Today
            </button>
            <button
              onClick={() =>
                view === "month"
                  ? setCurrentDate(addMonths(currentDate, 1))
                  : view === "week"
                  ? setCurrentDate(addWeeks(currentDate, 1))
                  : setCurrentDate(new Date(currentDate.getTime() + 86400000))
              }
              className="p-1 rounded hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-[var(--bg-secondary)] rounded-lg p-0.5">
            {(["month", "week", "day"] as CalendarView[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn(
                  "px-3 py-1 text-[12px] font-medium rounded-md transition-colors capitalize",
                  view === v
                    ? "bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                {v}
              </button>
            ))}
          </div>
          <button
            onClick={() => handleCreateEvent()}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[var(--accent-primary)] text-white text-[12px] font-medium rounded-[var(--radius-md)] shadow-[0_1px_2px_rgba(26,20,12,0.15),inset_0_1px_0_rgba(255,255,255,0.12)] hover:bg-[var(--accent-primary-hover)] active:scale-[0.98] transition-all"
          >
            <Plus size={14} />
            New Event
          </button>
        </div>
      </div>

      {/* Month View */}
      {view === "month" && (
        <div className="flex-1 flex flex-col border border-[var(--border-primary)] rounded-[var(--radius-xl)] overflow-hidden bg-[var(--bg-elevated)] shadow-[var(--shadow-sm)]">
          <div className="grid grid-cols-7 border-b border-[var(--border-primary)]">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="px-3 py-2 text-[11px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider text-center">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 flex-1">
            {monthDays.map((day, i) => {
              const dayEvents = getEventsForDay(day);
              const isCurrentMonth = isSameMonth(day, currentDate);
              const isCurrentDay = isToday(day);

              return (
                <div
                  key={i}
                  className={cn(
                    "calendar-day border-b border-r border-[var(--border-primary)]/50 p-1.5 min-h-[90px] cursor-pointer",
                    !isCurrentMonth && "other-month",
                    isCurrentDay && "today"
                  )}
                  onClick={() => {
                    setCurrentDate(day);
                    setView("day");
                  }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={cn(
                        "text-[12px] w-6 h-6 flex items-center justify-center rounded-full",
                        isCurrentDay
                          ? "bg-[var(--accent-primary)] text-white font-semibold"
                          : isCurrentMonth
                          ? "text-[var(--text-primary)]"
                          : "text-[var(--text-tertiary)]"
                      )}
                    >
                      {format(day, "d")}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    {dayEvents.slice(0, 3).map((event) => (
                      <div
                        key={event.id}
                        className="calendar-event"
                        style={{
                          background: EVENT_COLORS[event.color as EventColor] || EVENT_COLORS.default,
                          color: event.color === "default" ? "white" : EVENT_COLORS.default,
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEvent(event);
                        }}
                      >
                        {event.title}
                      </div>
                    ))}
                    {dayEvents.length > 3 && (
                      <span className="text-[10px] text-[var(--text-tertiary)] px-1">
                        +{dayEvents.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Week View */}
      {view === "week" && (
        <div className="flex-1 flex flex-col border border-[var(--border-primary)] rounded-[var(--radius-xl)] overflow-hidden bg-[var(--bg-elevated)] shadow-[var(--shadow-sm)]">
          <div className="grid grid-cols-8 border-b border-[var(--border-primary)]">
            <div className="px-2 py-2" />
            {weekDays.map((day) => (
              <div
                key={day.toString()}
                className={cn(
                  "px-2 py-2 text-center border-l border-[var(--border-primary)]/50",
                  isToday(day) && "bg-[var(--accent-primary)]/5"
                )}
              >
                <div className="text-[11px] text-[var(--text-tertiary)] uppercase">{format(day, "EEE")}</div>
                <div
                  className={cn(
                    "text-[14px] font-semibold w-8 h-8 mx-auto flex items-center justify-center rounded-full",
                    isToday(day) ? "bg-[var(--accent-primary)] text-white" : "text-[var(--text-primary)]"
                  )}
                >
                  {format(day, "d")}
                </div>
              </div>
            ))}
          </div>
          <div className="overflow-y-auto flex-1">
            <div className="grid grid-cols-8 min-h-[1200px]">
              {hours.map((hour) => (
                <div key={hour} className="contents">
                  <div className="px-2 py-0 text-right border-b border-[var(--border-primary)]/30">
                    <span className="text-[10px] text-[var(--text-tertiary)] -mt-2 relative top-0">{formatHour(hour)}</span>
                  </div>
                  {weekDays.map((day) => {
                    const dayEvents = getEventsForDay(day).filter((e) => {
                      if (e.allDay) return hour === 0;
                      const eventHour = getHours(new Date(e.startDate));
                      return eventHour === hour;
                    });

                    return (
                      <div
                        key={`${day.toString()}-${hour}`}
                        className="border-l border-b border-[var(--border-primary)]/30 p-0.5 min-h-[50px] cursor-pointer hover:bg-[var(--bg-secondary)]/30 transition-colors"
                        onClick={() => {
                          const newDate = setHours(day, hour);
                          handleCreateEvent(newDate);
                        }}
                      >
                        {dayEvents.map((event) => (
                          <div
                            key={event.id}
                            className="calendar-event mb-0.5"
                            style={{
                              background: EVENT_COLORS[event.color as EventColor] || EVENT_COLORS.default,
                              color: event.color === "default" ? "white" : EVENT_COLORS.default,
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedEvent(event);
                            }}
                          >
                            {event.title}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Day View */}
      {view === "day" && (
        <div className="flex-1 flex flex-col border border-[var(--border-primary)] rounded-[var(--radius-xl)] overflow-hidden bg-[var(--bg-elevated)] shadow-[var(--shadow-sm)]">
          <div className="overflow-y-auto flex-1">
            <div className="grid grid-cols-[60px_1fr] min-h-[1200px]">
              <div>
                {hours.map((hour) => (
                  <div key={hour} className="h-[50px] px-2 flex items-start border-b border-[var(--border-primary)]/30">
                    <span className="text-[10px] text-[var(--text-tertiary)]">{formatHour(hour)}</span>
                  </div>
                ))}
              </div>
              <div className="border-l border-[var(--border-primary)]/50">
                {hours.map((hour) => {
                  const hourEvents = getEventsForDay(currentDate).filter((e) => {
                    if (e.allDay) return hour === 0;
                    return getHours(new Date(e.startDate)) === hour;
                  });

                  return (
                    <div
                      key={hour}
                      className="h-[50px] px-2 border-b border-[var(--border-primary)]/30 cursor-pointer hover:bg-[var(--bg-secondary)]/30 transition-colors"
                      onClick={() => {
                        const newDate = setHours(currentDate, hour);
                        handleCreateEvent(newDate);
                      }}
                    >
                      {hourEvents.map((event) => (
                        <div
                          key={event.id}
                          className="calendar-event"
                          style={{
                            background: EVENT_COLORS[event.color as EventColor] || EVENT_COLORS.default,
                            color: event.color === "default" ? "white" : EVENT_COLORS.default,
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedEvent(event);
                          }}
                        >
                          <span className="font-medium">{event.title}</span>
                          {!event.allDay && (
                            <span className="ml-1 opacity-80">
                              {format(new Date(event.startDate), "h:mm a")}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[var(--bg-overlay)] backdrop-blur-[2px]" onClick={() => setSelectedEvent(null)} />
          <div className="relative bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-[var(--radius-xl)] shadow-[var(--shadow-xl)] w-full max-w-md animate-scale-in">
            <div className="p-5">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ background: EVENT_COLORS[selectedEvent.color as EventColor] }}
                  />
                  <h3 className="text-[16px] font-semibold text-[var(--text-primary)]">
                    {selectedEvent.title}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="p-1 rounded hover:bg-[var(--bg-secondary)] text-[var(--text-tertiary)]"
                >
                  <X size={16} />
                </button>
              </div>

              {selectedEvent.description && (
                <p className="text-[13px] text-[var(--text-secondary)] mb-4">
                  {selectedEvent.description}
                </p>
              )}

              <div className="space-y-2 text-[13px]">
                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <Clock size={14} className="text-[var(--text-tertiary)]" />
                  {selectedEvent.allDay ? (
                    <span>All day · {format(new Date(selectedEvent.startDate), "MMM d, yyyy")}</span>
                  ) : (
                    <span>
                      {format(new Date(selectedEvent.startDate), "MMM d, h:mm a")} —{" "}
                      {format(new Date(selectedEvent.endDate), "h:mm a")}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between px-5 py-3 border-t border-[var(--border-primary)]">
              <button
                onClick={() => handleDeleteEvent(selectedEvent.id)}
                className="flex items-center gap-1.5 text-[13px] text-red-500 hover:text-red-600 transition-colors"
              >
                <Trash2 size={14} />
                Delete
              </button>
              <button
                onClick={() => {
                  setEditingEvent(selectedEvent);
                  setSelectedEvent(null);
                  setShowEventForm(true);
                }}
                className="px-3 py-1.5 text-[13px] font-medium bg-[var(--accent-primary)] text-white rounded-md hover:bg-[var(--accent-primary-hover)] transition-colors"
              >
                Edit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Event Form Modal */}
      {showEventForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[var(--bg-overlay)] backdrop-blur-[2px]" onClick={() => setShowEventForm(false)} />
          <div className="relative bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-[var(--radius-xl)] shadow-[var(--shadow-xl)] w-full max-w-md animate-scale-in">
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
                  {editingEvent.id ? "Edit Event" : "New Event"}
                </h3>
                <button
                  onClick={() => setShowEventForm(false)}
                  className="p-1 rounded hover:bg-[var(--bg-secondary)] text-[var(--text-tertiary)]"
                >
                  <X size={16} />
                </button>
              </div>

              <input
                autoFocus
                value={editingEvent.title || ""}
                onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                placeholder="Event title"
                className="w-full text-[16px] font-semibold text-[var(--text-primary)] bg-transparent outline-none placeholder:text-[var(--text-tertiary)]"
              />

              <textarea
                value={editingEvent.description || ""}
                onChange={(e) => setEditingEvent({ ...editingEvent, description: e.target.value })}
                placeholder="Add description..."
                className="w-full text-[13px] text-[var(--text-secondary)] bg-[var(--bg-secondary)] rounded-lg p-3 outline-none resize-none h-20 placeholder:text-[var(--text-tertiary)]"
              />

              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <label className="text-[11px] font-medium text-[var(--text-tertiary)] uppercase mb-1 block">Start</label>
                  <input
                    type="datetime-local"
                    value={editingEvent.startDate || ""}
                    onChange={(e) => setEditingEvent({ ...editingEvent, startDate: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-md text-[13px] outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-[11px] font-medium text-[var(--text-tertiary)] uppercase mb-1 block">End</label>
                  <input
                    type="datetime-local"
                    value={editingEvent.endDate || ""}
                    onChange={(e) => setEditingEvent({ ...editingEvent, endDate: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-md text-[13px] outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-medium text-[var(--text-tertiary)] uppercase mb-2 block">Color</label>
                <div className="flex items-center gap-2 flex-wrap">
                  {(Object.keys(EVENT_COLORS) as EventColor[]).map((color) => (
                    <button
                      key={color}
                      onClick={() => setEditingEvent({ ...editingEvent, color })}
                      className={cn(
                        "w-7 h-7 rounded-full border-2 transition-all",
                        editingEvent.color === color
                          ? "border-[var(--text-primary)] scale-110"
                          : "border-transparent hover:scale-105"
                      )}
                      style={{ background: EVENT_COLORS[color] }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 text-[13px] text-[var(--text-secondary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingEvent.allDay || false}
                    onChange={(e) => setEditingEvent({ ...editingEvent, allDay: e.target.checked })}
                    className="accent-[var(--accent-primary)]"
                  />
                  All day
                </label>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowEventForm(false)}
                    className="px-3 py-1.5 text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEvent}
                    className="px-4 py-1.5 text-[13px] font-medium bg-[var(--accent-primary)] text-white rounded-md hover:bg-[var(--accent-primary-hover)] transition-colors"
                  >
                    {editingEvent.id ? "Update" : "Create"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
