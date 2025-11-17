'use client'

import { useState, useRef } from 'react'
import { ScheduledItem } from '@/app/page'

interface CalendarProps {
  scheduledItems: ScheduledItem[]
  onScheduleTodo: (todoId: string, date: string) => void
  onRemoveScheduledItem: (id: string) => void
  onMoveToTodos: (id: string) => void
}

type ViewMode = 'month' | 'week'

export default function Calendar({ 
  scheduledItems, 
  onScheduleTodo, 
  onRemoveScheduledItem,
  onMoveToTodos 
}: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<ViewMode>('week')
  const liveRegionRef = useRef<HTMLDivElement>(null)

  // Get the first day of the month and the number of days
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
  const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
  const daysInMonth = lastDayOfMonth.getDate()
  const startingDayOfWeek = firstDayOfMonth.getDay()

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const previousMonth = () => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
    setCurrentDate(newDate)
    announceDateChange(newDate, 'month')
  }

  const nextMonth = () => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    setCurrentDate(newDate)
    announceDateChange(newDate, 'month')
  }

  const previousWeek = () => {
    const newDate = new Date(currentDate)
    newDate.setDate(newDate.getDate() - 7)
    setCurrentDate(newDate)
    announceDateChange(newDate, 'week')
  }

  const nextWeek = () => {
    const newDate = new Date(currentDate)
    newDate.setDate(newDate.getDate() + 7)
    setCurrentDate(newDate)
    announceDateChange(newDate, 'week')
  }

  const announceDateChange = (date: Date, view: 'month' | 'week') => {
    if (liveRegionRef.current) {
      const monthName = monthNames[date.getMonth()]
      const year = date.getFullYear()
      liveRegionRef.current.textContent = `Viewing ${view === 'month' ? `${monthName} ${year}` : `week starting ${monthName} ${date.getDate()}, ${year}`}`
    }
  }

  // Get the start of the week (Sunday) for the current date
  const getWeekStart = (date: Date) => {
    const start = new Date(date)
    start.setDate(start.getDate() - start.getDay())
    return start
  }

  // Get array of 7 days for the current week
  const getWeekDays = () => {
    const weekStart = getWeekStart(currentDate)
    const days = []
    for (let i = 0; i < 7; i++) {
      const day = new Date(weekStart)
      day.setDate(day.getDate() + i)
      days.push(day)
    }
    return days
  }

  const handleDrop = (e: React.DragEvent, day: number | Date) => {
    e.preventDefault()
    const todoId = e.dataTransfer.getData('todoId')
    if (todoId) {
      let dateString: string
      if (day instanceof Date) {
        // Validate date is valid
        if (isNaN(day.getTime())) {
          console.error('Invalid date in handleDrop')
          return
        }
        dateString = day.toISOString().split('T')[0]
      } else {
        // Validate day is within valid range
        if (day < 1 || day > 31) {
          console.error('Invalid day number:', day)
          return
        }
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
        // Validate constructed date is valid
        if (isNaN(date.getTime())) {
          console.error('Invalid date constructed from day:', day)
          return
        }
        dateString = date.toISOString().split('T')[0]
      }
      
      // Validate dateString format before passing
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        onScheduleTodo(todoId, dateString)
      } else {
        console.error('Invalid dateString format:', dateString)
      }
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const getItemsForDate = (day: number | Date) => {
    let dateString: string
    if (day instanceof Date) {
      dateString = day.toISOString().split('T')[0]
    } else {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
      dateString = date.toISOString().split('T')[0]
    }
    return scheduledItems.filter(item => item.date === dateString)
  }

  const isToday = (day: number | Date) => {
    const today = new Date()
    if (day instanceof Date) {
      return (
        day.getDate() === today.getDate() &&
        day.getMonth() === today.getMonth() &&
        day.getFullYear() === today.getFullYear()
      )
    } else {
      return (
        day === today.getDate() &&
        currentDate.getMonth() === today.getMonth() &&
        currentDate.getFullYear() === today.getFullYear()
      )
    }
  }

  // Create array of day cells including empty cells for alignment
  const dayCells = []
  for (let i = 0; i < startingDayOfWeek; i++) {
    dayCells.push(
      <div 
        key={`empty-${i}`} 
        className="min-h-24 p-2 bg-gray-50 dark:bg-gray-700"
        role="presentation"
        aria-hidden="true"
      ></div>
    )
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const items = getItemsForDate(day)
    const today = isToday(day)
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
    const dateString = date.toISOString().split('T')[0]
    const dateLabel = date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })

    dayCells.push(
      <div
        key={day}
        role="gridcell"
        tabIndex={0}
        onDrop={(e) => handleDrop(e, day)}
        onDragOver={handleDragOver}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            // Allow keyboard users to focus on drop zone
            e.currentTarget.focus()
          }
        }}
        aria-label={`${dateLabel}. ${items.length} scheduled ${items.length === 1 ? 'item' : 'items'}. Drop tasks here to schedule them.`}
        className={`min-h-24 p-2 border border-gray-200 dark:border-gray-600 hover:bg-green-50 dark:hover:bg-green-900/30 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors ${
          today ? 'bg-green-100 dark:bg-green-900/50 ring-2 ring-green-500' : 'bg-white dark:bg-gray-800'
        }`}
      >
        <div className={`text-sm font-medium mb-2 ${today ? 'text-green-700 dark:text-green-400' : 'text-gray-700 dark:text-gray-300'}`}>
          {day}
        </div>
        <div className="space-y-1" role="list">
          {items.map((item) => (
            <div
              key={item.id}
              role="listitem"
              className="group relative text-xs bg-green-500 text-white p-2 rounded cursor-pointer hover:bg-green-600 focus-within:bg-green-600 transition-colors"
              onClick={() => onMoveToTodos(item.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onMoveToTodos(item.id)
                }
              }}
              tabIndex={0}
              aria-label={`Scheduled task: ${item.text}. Press Enter or Space to move back to todo list.`}
            >
              <div className="pr-5 break-words">{item.text}</div>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onRemoveScheduledItem(item.id)
                }}
                onKeyDown={(e) => {
                  e.stopPropagation()
                }}
                className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus:opacity-100 text-white hover:text-red-200 focus:text-red-200 focus:outline-none focus:ring-2 focus:ring-white rounded font-bold"
                aria-label={`Remove "${item.text}"`}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Render weekly view
  const renderWeekView = () => {
    const weekDays = getWeekDays()
    const weekStart = weekDays[0]
    const weekEnd = weekDays[6]
    
    return (
      <>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">
            {monthNames[weekStart.getMonth()]} {weekStart.getDate()} - {monthNames[weekEnd.getMonth()]} {weekEnd.getDate()}, {weekEnd.getFullYear()}
          </h2>
          <div className="flex gap-2">
            <button
              onClick={previousWeek}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
              aria-label="Previous week"
            >
              ←
            </button>
            <button
              onClick={nextWeek}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
              aria-label="Next week"
            >
              →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-0 border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden" role="grid" aria-label="Weekly calendar view">
          {weekDays.map((date, index) => {
            const items = getItemsForDate(date)
            const today = isToday(date)
            const dateString = date.toISOString().split('T')[0]
            const dateLabel = date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
            
            return (
              <div key={index} className="flex flex-col border-r border-gray-200 dark:border-gray-600 last:border-r-0" role="columnheader">
                <div className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-semibold text-center py-2 text-sm border-b border-gray-200 dark:border-gray-600">
                  <div>{dayNames[date.getDay()]}</div>
                  <div className={`text-lg ${today ? 'text-green-600 dark:text-green-400 font-bold' : ''}`}>
                    {date.getDate()}
                  </div>
                </div>
                <div
                  role="gridcell"
                  tabIndex={0}
                  onDrop={(e) => handleDrop(e, date)}
                  onDragOver={handleDragOver}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      e.currentTarget.focus()
                    }
                  }}
                  aria-label={`${dateLabel}. ${items.length} scheduled ${items.length === 1 ? 'item' : 'items'}. Drop tasks here to schedule them.`}
                  className={`min-h-96 p-3 hover:bg-green-50 dark:hover:bg-green-900/30 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors ${
                    today ? 'bg-green-100 dark:bg-green-900/50' : 'bg-white dark:bg-gray-800'
                  }`}
                >
                  <div className="space-y-2" role="list">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        role="listitem"
                        className="group relative text-xs bg-green-500 text-white p-2 rounded cursor-pointer hover:bg-green-600 focus-within:bg-green-600 transition-colors"
                        onClick={() => onMoveToTodos(item.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            onMoveToTodos(item.id)
                          }
                        }}
                        tabIndex={0}
                        aria-label={`Scheduled task: ${item.text}. Press Enter or Space to move back to todo list.`}
                      >
                        <div className="pr-5 break-words">{item.text}</div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            onRemoveScheduledItem(item.id)
                          }}
                          onKeyDown={(e) => {
                            e.stopPropagation()
                          }}
                          className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus:opacity-100 text-white hover:text-red-200 focus:text-red-200 focus:outline-none focus:ring-2 focus:ring-white rounded font-bold"
                          aria-label={`Remove "${item.text}"`}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </>
    )
  }

  // Render monthly view
  const renderMonthView = () => {
    return (
      <>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          <div className="flex gap-2">
            <button
              onClick={previousMonth}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
              aria-label="Previous month"
            >
              ←
            </button>
            <button
              onClick={nextMonth}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
              aria-label="Next month"
            >
              →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-0 border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden" role="grid" aria-label={`${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()} calendar`}>
          {dayNames.map((day) => (
            <div
              key={day}
              role="columnheader"
              className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-semibold text-center py-2 text-sm border-b border-gray-200 dark:border-gray-600"
            >
              {day}
            </div>
          ))}
          {dayCells}
        </div>
      </>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h2 id="calendar-heading" className="sr-only">Calendar</h2>
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
          <button
            onClick={() => setViewMode('week')}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              viewMode === 'week'
                ? 'bg-white dark:bg-gray-600 text-gray-800 dark:text-gray-100 shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100'
            }`}
            aria-label="Week view"
          >
            Week
          </button>
          <button
            onClick={() => setViewMode('month')}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              viewMode === 'month'
                ? 'bg-white dark:bg-gray-600 text-gray-800 dark:text-gray-100 shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100'
            }`}
            aria-label="Month view"
          >
            Month
          </button>
        </div>
      </div>

      {viewMode === 'week' ? renderWeekView() : renderMonthView()}

      <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-md border border-gray-200 dark:border-gray-600">
        <p className="text-sm text-gray-600 dark:text-gray-300">
          <span aria-hidden="true">📅</span> <strong>Tip:</strong> Drop tasks here to schedule them. Click scheduled tasks to move them back. Keyboard users can use Tab to navigate and Enter or Space to interact.
        </p>
      </div>

      {/* Live region for screen reader announcements */}
      <div
        ref={liveRegionRef}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      />
    </div>
  )
}

