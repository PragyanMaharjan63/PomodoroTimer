import { useEffect, useMemo, useState } from 'react'
import { readTodos, writeTodos } from '../lib/storage'
import type { TodoItem } from '../types'

export const useTodos = () => {
  const [todos, setTodos] = useState<TodoItem[]>(() => readTodos())

  useEffect(() => {
    writeTodos(todos)
  }, [todos])

  const addTodo = (text: string, subject: string) => {
    const cleanText = text.trim()
    const cleanSubject = subject.trim()
    if (!cleanText || !cleanSubject) return

    setTodos((current) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        text: cleanText,
        subject: cleanSubject,
        completed: false,
        createdAt: Date.now(),
      },
      ...current,
    ])
  }

  const toggleTodo = (id: string) => {
    setTodos((current) =>
      current.map((todo) =>
        todo.id === id
          ? {
              ...todo,
              completed: !todo.completed,
            }
          : todo,
      ),
    )
  }

  const deleteTodo = (id: string) => {
    setTodos((current) => current.filter((todo) => todo.id !== id))
  }

  const counts = useMemo(() => {
    const total = todos.length
    const completed = todos.filter((todo) => todo.completed).length
    return { total, completed, active: total - completed }
  }, [todos])

  return {
    todos,
    counts,
    addTodo,
    toggleTodo,
    deleteTodo,
  }
}

