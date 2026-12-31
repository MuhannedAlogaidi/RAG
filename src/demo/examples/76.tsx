export const title = 'Internationalization'
export const note =
  'Switch languages to compare navigation labels, text direction, dates and numbers.'
import { useState } from 'react'
import { Select, Stack } from '../../ui'
import { languages, formatTime } from '../account/model'
import { localize } from '../account/locale'
import { Globe2 } from 'lucide-react'
export default function Languages() {
  const [language, change] = useState('en-US')
  const { lang, dir, t, number } = localize(language)
  return (
    <Stack gap={24}>
      <Select
        label="Display language"
        options={languages}
        value={language}
        onChange={(e) => change(e.target.value)}
      />
      <div className="ex-box" lang={lang} dir={dir} aria-live="polite">
        <div className="ex-row">
          <Globe2 aria-hidden="true" size={20} />
          <strong>{t('preferences')}</strong>
        </div>
        <div className="ex-line">
          <span>{t('records')}</span>
          <strong>{number(1234567)}</strong>
        </div>
        <div className="ex-line">
          <span>{t('updated')}</span>
          <time dateTime="2026-12-15T10:25:00Z">
            {formatTime('2026-12-15T10:25:00Z', lang, 'UTC')}
          </time>
        </div>
      </div>
      <small>
        UTC · {dir === 'rtl' ? 'Right to left' : 'Left to right'} · {lang}
      </small>
    </Stack>
  )
}
