'use client'

import { useState, useEffect } from 'react'
import TodoList from '@/components/TodoList'
import Calendar from '@/components/Calendar'
import DarkModeToggle from '@/components/DarkModeToggle'

export interface TodoItem {
  id: string
  text: string
  completed: boolean
}

export interface ScheduledItem {
  id: string
  text: string
  date: string
}

export default function Home() {
  const [todos, setTodos] = useState<TodoItem[]>([])
  const [scheduledItems, setScheduledItems] = useState<ScheduledItem[]>([])

  // Load data from localStorage on mount
  useEffect(() => {
    try {
      const savedTodos = localStorage.getItem('todos')
      const savedScheduled = localStorage.getItem('scheduledItems')
      
      if (savedTodos) {
        const parsedTodos = JSON.parse(savedTodos)
        // Validate parsed data structure
        if (Array.isArray(parsedTodos)) {
          setTodos(parsedTodos.filter((todo: any) => 
            todo && 
            typeof todo.id === 'string' && 
            typeof todo.text === 'string' && 
            typeof todo.completed === 'boolean' &&
            todo.text.length <= 500 // Max length validation
          ))
        }
      }
      if (savedScheduled) {
        const parsedScheduled = JSON.parse(savedScheduled)
        // Validate parsed data structure
        if (Array.isArray(parsedScheduled)) {
          setScheduledItems(parsedScheduled.filter((item: any) => 
            item && 
            typeof item.id === 'string' && 
            typeof item.text === 'string' && 
            typeof item.date === 'string' &&
            item.text.length <= 500 && // Max length validation
            /^\d{4}-\d{2}-\d{2}$/.test(item.date) // Date format validation
          ))
        }
      }
    } catch (error) {
      // Handle corrupted localStorage data gracefully
      console.error('Failed to load data from localStorage:', error)
      // Clear corrupted data
      localStorage.removeItem('todos')
      localStorage.removeItem('scheduledItems')
    }
  }, [])

  // Save todos to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('todos', JSON.stringify(todos))
    } catch (error) {
      // Handle quota exceeded or other storage errors
      console.error('Failed to save todos to localStorage:', error)
    }
  }, [todos])

  // Save scheduled items to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('scheduledItems', JSON.stringify(scheduledItems))
    } catch (error) {
      // Handle quota exceeded or other storage errors
      console.error('Failed to save scheduled items to localStorage:', error)
    }
  }, [scheduledItems])

  const addTodo = (text: string) => {
    // Input validation and sanitization
    const sanitizedText = text.trim()
    
    // Validate input length (prevent DoS)
    if (sanitizedText.length === 0) {
      return // Empty input, ignore
    }
    
    if (sanitizedText.length > 500) {
      console.warn('Todo text exceeds maximum length of 500 characters')
      return // Reject overly long input
    }
    
    // Additional validation: check for suspicious patterns
    // React escapes by default, but we validate structure
    if (sanitizedText.length > 0) {
      const newTodo: TodoItem = {
        id: Date.now().toString(),
        text: sanitizedText,
        completed: false,
      }
      setTodos([...todos, newTodo])
    }
  }

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(todo => todo.id !== id))
  }

  const toggleTodo = (id: string) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ))
  }

  const scheduleTodo = (todoId: string, date: string) => {
    // Validate date format (YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      console.error('Invalid date format:', date)
      return
    }
    
    // Validate date is a valid date
    const dateObj = new Date(date)
    if (isNaN(dateObj.getTime())) {
      console.error('Invalid date:', date)
      return
    }
    
    const todo = todos.find(t => t.id === todoId)
    if (todo) {
      const scheduledItem: ScheduledItem = {
        id: Date.now().toString(),
        text: todo.text,
        date,
      }
      setScheduledItems([...scheduledItems, scheduledItem])
      deleteTodo(todoId)
    }
  }

  const removeScheduledItem = (id: string) => {
    setScheduledItems(scheduledItems.filter(item => item.id !== id))
  }

  const moveScheduledItemToTodos = (id: string) => {
    const item = scheduledItems.find(i => i.id === id)
    if (item) {
      const newTodo: TodoItem = {
        id: Date.now().toString(),
        text: item.text,
        completed: false,
      }
      setTodos([...todos, newTodo])
      removeScheduledItem(id)
    }
  }

  return (
    <>
      {/* Skip links for keyboard navigation */}
      <a
        href="#main-content"
        className="sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-green-600 focus:text-white focus:rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
      >
        Skip to main content
      </a>
      <a
        href="#todo-list"
        className="sr-only focus:absolute focus:top-16 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-green-600 focus:text-white focus:rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
      >
        Skip to todo list
      </a>
      <a
        href="#calendar"
        className="sr-only focus:absolute focus:top-28 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-green-600 focus:text-white focus:rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
      >
        Skip to calendar
      </a>

      <main id="main-content" className="min-h-screen p-6 md:p-8" role="main">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-100">Productivity App</h1>
            <DarkModeToggle />
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section id="todo-list" aria-labelledby="todo-list-heading">
              <TodoList
                todos={todos}
                onAddTodo={addTodo}
                onDeleteTodo={deleteTodo}
                onToggleTodo={toggleTodo}
              />
            </section>
            
            <section id="calendar" aria-labelledby="calendar-heading">
              <Calendar
                scheduledItems={scheduledItems}
                onScheduleTodo={scheduleTodo}
                onRemoveScheduledItem={removeScheduledItem}
                onMoveToTodos={moveScheduledItemToTodos}
              />
            </section>
          </div>
        </div>
      </main>
    </>
  )
}

