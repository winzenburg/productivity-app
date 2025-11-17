'use client'

import { useState } from 'react'
import { TodoItem } from '@/app/page'

interface TodoListProps {
  todos: TodoItem[]
  onAddTodo: (text: string) => void
  onDeleteTodo: (id: string) => void
  onToggleTodo: (id: string) => void
}

export default function TodoList({ todos, onAddTodo, onDeleteTodo, onToggleTodo }: TodoListProps) {
  const [inputValue, setInputValue] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedValue = inputValue.trim()
    
    // Input validation
    if (trimmedValue.length === 0) {
      return // Empty input, ignore
    }
    
    if (trimmedValue.length > 500) {
      // Prevent overly long input (DoS protection)
      // Use a more accessible method than alert
      const errorMsg = document.createElement('div')
      errorMsg.setAttribute('role', 'alert')
      errorMsg.setAttribute('aria-live', 'assertive')
      errorMsg.className = 'sr-only'
      errorMsg.textContent = 'Task text cannot exceed 500 characters'
      document.body.appendChild(errorMsg)
      setTimeout(() => document.body.removeChild(errorMsg), 1000)
      return
    }
    
    onAddTodo(trimmedValue)
    setInputValue('')
  }

  const handleDragStart = (e: React.DragEvent, todoId: string) => {
    e.dataTransfer.setData('todoId', todoId)
    e.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 h-fit">
      <h2 id="todo-list-heading" className="text-2xl font-semibold mb-4 text-gray-800 dark:text-gray-100">To-Do List</h2>
      
      <form onSubmit={handleSubmit} className="mb-6">
        <div className="flex gap-2">
          <label htmlFor="new-task-input" className="sr-only">
            New task input
          </label>
          <input
            id="new-task-input"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Add a new task..."
            maxLength={500}
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            aria-describedby="task-input-help"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors font-medium"
            aria-label="Add task"
          >
            Add
          </button>
        </div>
        <div id="task-input-help" className="sr-only">
          Enter a task description. Maximum 500 characters.
        </div>
      </form>

      <div className="space-y-2" role="list" aria-label="Todo list">
        {todos.length === 0 ? (
          <p className="text-gray-400 dark:text-gray-500 text-center py-8" role="status" aria-live="polite">
            No tasks yet. Add one above!
          </p>
        ) : (
          todos.map((todo) => (
            <div
              key={todo.id}
              role="listitem"
              draggable
              onDragStart={(e) => handleDragStart(e, todo.id)}
              className="group flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-md hover:bg-gray-100 dark:hover:bg-gray-600 focus-within:bg-gray-100 dark:focus-within:bg-gray-600 transition-colors cursor-move border border-gray-200 dark:border-gray-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-green-500 focus-within:ring-offset-2"
              tabIndex={0}
              aria-label={`Task: ${todo.text}. ${todo.completed ? 'Completed' : 'Not completed'}. Drag to calendar or use keyboard to manage.`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  // Allow keyboard users to focus on the item
                  e.currentTarget.focus()
                }
              }}
            >
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => onToggleTodo(todo.id)}
                className="w-5 h-5 text-green-600 rounded focus:ring-2 focus:ring-green-500 cursor-pointer"
                aria-label={`Mark "${todo.text}" as ${todo.completed ? 'incomplete' : 'complete'}`}
              />
              <span className={`flex-1 ${todo.completed ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-700 dark:text-gray-200'}`}>
                {todo.text}
              </span>
              <button
                onClick={() => onDeleteTodo(todo.id)}
                className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus:opacity-100 text-red-500 hover:text-red-700 focus:text-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 rounded transition-opacity font-medium"
                aria-label={`Delete "${todo.text}"`}
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>

      <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-md border border-gray-200 dark:border-gray-600">
        <p className="text-sm text-gray-600 dark:text-gray-300">
          <span aria-hidden="true">💡</span> <strong>Tip:</strong> Drag tasks to the calendar to schedule them. Keyboard users can navigate with Tab and interact with Enter or Space.
        </p>
      </div>
    </div>
  )
}

