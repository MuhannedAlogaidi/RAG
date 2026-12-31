export const title = 'Task management'
export const note =
  'Assign a task with a priority and due date. Move the progress slider to 100% to complete it.'
import { useState } from 'react'
import { Input, Select, Button, Progress } from '../../ui'
type Task = { name: string; assignee: string; due: string; priority: string; progress: number }
export default function Tasks() {
  const [tasks, set] = useState<Task[]>([])
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget),
            get = (id: string) => String(data.get(id)).trim()
          if (!get('name')) return
          set([
            ...tasks,
            {
              name: get('name'),
              assignee: get('assignee'),
              priority: get('priority'),
              due: get('due'),
              progress: 0,
            },
          ])
          e.currentTarget.reset()
        }}
      >
        <div className="ex-grid">
          <Input label="Task title" name="name" required pattern={'.*\\S.*'} maxLength={80} />
          <Select label="Assigned to" name="assignee" options={['Maya', 'Sam', 'Lee']} />
          <Select label="Priority" name="priority" options={['Normal', 'Low', 'High']} />
          <Input label="Due date" type="date" name="due" required />
        </div>
        <Button type="submit">Create task</Button>
      </form>
      <output className="ex-result">
        {tasks.filter((t) => t.progress === 100).length} of {tasks.length} completed
      </output>
      {tasks.map((t, i) => (
        <div key={i} className="ex-box">
          <strong>{t.name}</strong>
          <p>
            {t.assignee} · {t.priority} · Due {t.due}
          </p>
          <Progress label="Completion" value={t.progress} />
          <Input
            type="range"
            label={'Progress for ' + t.name}
            min={0}
            max={100}
            step={5}
            value={t.progress}
            onChange={(e) =>
              set(tasks.map((v, j) => (j === i ? { ...v, progress: Number(e.target.value) } : v)))
            }
          />
        </div>
      ))}
    </>
  )
}
