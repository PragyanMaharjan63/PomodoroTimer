import { type FormEvent, useState } from 'react'
import type { TodoItem } from '../types'

interface TodoPanelProps {
  todos: TodoItem[]
  focusMode: boolean
  completed: number
  active: number
  onAdd: (text: string, subject: string) => void
  onToggle: (id: string) => void
  onDelete: (id: string) => void
}

export const TodoPanel = ({
  todos,
  focusMode,
  completed,
  active,
  onAdd,
  onToggle,
  onDelete,
}: TodoPanelProps) => {
  const [text, setText] = useState('')
  const [subject, setSubject] = useState('')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    onAdd(text, subject)
    setText('')
    setSubject('')
  }

  return (
    <aside
      aria-label="Todo list"
      className={`side-rail h-fit p-4 sm:p-5 transition-all duration-300 lg:ml-auto lg:w-full lg:max-w-[420px] lg:sticky lg:top-8 ${
        focusMode ? 'opacity-55 saturate-75' : 'opacity-100'
      }`}
    >
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-300">Tasks</h2>
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
          {active} active | {completed} done
        </p>
      </div>

      <form onSubmit={submit} className="space-y-2.5">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Task"
          aria-label="Task text"
          className="soft-input"
          required
        />
        <input
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          placeholder="Subject"
          aria-label="Subject name"
          className="soft-input"
          required
        />
        <button
          type="submit"
          className="control-button w-full border-sky-500/45 bg-sky-500/16 text-sky-100 hover:bg-sky-500/24 active:bg-sky-500/30"
        >
          Add Task
        </button>
      </form>

      <div className="my-5 hairline-divider" aria-hidden="true" />

      <ul className="max-h-[52vh] divide-y divide-slate-800/60 overflow-auto pr-1">
        {todos.length === 0 ? (
          <li className="py-8 text-center text-sm text-slate-500">
            No tasks yet. Add one to keep this session clear.
          </li>
        ) : (
          todos.map((todo) => (
            <li
              key={todo.id}
              className="group py-3"
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  onClick={() => onToggle(todo.id)}
                  className="flex-1 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
                  aria-label={`Mark ${todo.text} as ${todo.completed ? 'incomplete' : 'complete'}`}
                >
                  <p
                    className={`text-sm leading-5 transition ${
                      todo.completed ? 'text-slate-500 line-through' : 'text-slate-100 group-hover:text-slate-50'
                    }`}
                  >
                    {todo.text}
                  </p>
                  <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500">{todo.subject}</p>
                </button>
                <button
                  onClick={() => onDelete(todo.id)}
                  className="rounded-md px-2 py-1 text-xs text-slate-500 transition hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
                  aria-label={`Delete ${todo.text}`}
                >
                  Delete
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
    </aside>
  )
}
