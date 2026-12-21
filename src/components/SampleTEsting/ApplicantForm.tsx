import { ChoiceGroup, Choice, Button, Input, Select, TextArea } from '../../ui'
import { useState } from 'react'

type FormState = {
  firstName: string
  middleName: string
  lastName: string
  dob: string
  email: string
  country: string
  gender: string
  skills: string[]
  about: string
}

const initialState: FormState = {
  firstName: '',
  middleName: '',
  lastName: '',
  dob: '',
  email: '',
  country: '',
  gender: '',
  skills: [],
  about: '',
}

type Props = {
  initial?: Partial<FormState>
  pending?: boolean
  onSave?: (values: FormState) => void
}
export function ApplicantForm({ initial, pending, onSave }: Readonly<Props> = {}) {
  const [form, setForm] = useState<FormState>({ ...initialState, ...initial })

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function toggleSkill(skill: string) {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((s) => s !== skill)
        : [...prev.skills, skill],
    }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSave?.(form)
  }

  return (
    <form className="applicant-form" onSubmit={handleSubmit}>
      <h2>Applicant Information</h2>

      <div className="row">
        <Input
          label="First Name"
          type="text"
          required
          value={form.firstName}
          onChange={(e) => updateField('firstName', e.target.value)}
        />

        <Input
          label="Middle Name"
          type="text"
          value={form.middleName}
          onChange={(e) => updateField('middleName', e.target.value)}
        />

        <Input
          label="Last Name"
          type="text"
          required
          value={form.lastName}
          onChange={(e) => updateField('lastName', e.target.value)}
        />
      </div>

      <div className="row">
        {!initial && (
          <Input
            label="Date of Birth"
            type="date"
            value={form.dob}
            onChange={(e) => updateField('dob', e.target.value)}
          />
        )}

        <Input
          label="Email"
          type="email"
          required
          value={form.email}
          onChange={(e) => updateField('email', e.target.value)}
        />
      </div>

      {!initial && (
        <Select
          label="Country"
          value={form.country}
          options={[
            { value: '', label: 'Select country' },
            { value: 'us', label: 'United States' },
            { value: 'uk', label: 'United Kingdom' },
            { value: 'ca', label: 'Canada' },
          ]}
          onChange={(e) => updateField('country', e.target.value)}
        />
      )}

      {!initial && (
        <ChoiceGroup legend="Gender">
          {['Male', 'Female'].map((label) => (
            <Choice
              key={label}
              kind="radio"
              name="gender"
              label={label}
              value={label.toLowerCase()}
              checked={form.gender === label.toLowerCase()}
              onChange={(e) => updateField('gender', e.target.value)}
            />
          ))}
        </ChoiceGroup>
      )}

      <ChoiceGroup legend="Skills">
        {['JavaScript', 'React', 'Node.js'].map((skill) => (
          <Choice
            key={skill}
            label={skill}
            checked={form.skills.includes(skill)}
            onChange={() => toggleSkill(skill)}
          />
        ))}
      </ChoiceGroup>

      <TextArea
        label="About You"
        rows={4}
        value={form.about}
        onChange={(e) => updateField('about', e.target.value)}
      />

      <Button busy={pending} type="submit">
        Submit Application
      </Button>
    </form>
  )
}
export default ApplicantForm
