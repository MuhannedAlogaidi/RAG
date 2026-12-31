export const title = 'Content organization'
export const note =
  'Use Left, Right, Home and End to navigate the tabs. Expand a question to collapse its neighbor.'
import { Tabs, Accordion } from '../../ui'
export default function Organization() {
  return (
    <Tabs
      label="Help topics"
      items={['Account', 'Records']}
      panels={[
        <Accordion
          items={[
            {
              label: 'How do I sign in?',
              body: 'Choose a sample account and verify its demo code.',
            },
            { label: 'Where are preferences?', body: 'Open Settings to edit your preferences.' },
          ]}
        />,
        <Accordion
          items={[
            { label: 'How do I filter?', body: 'Use the collection and status filters together.' },
            { label: 'How do I restore a record?', body: 'Open Trash and select Restore.' },
          ]}
        />,
      ]}
    />
  )
}
