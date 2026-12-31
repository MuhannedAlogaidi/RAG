# Orbit UI library

Run `npm run demo` with the session, login and logout endpoints unset. Open **UI library** in the footer or visit `/ui`. Choose **Sections → Explore screens** for the router examples. Dashboard and admin links still require the appropriate demo account. Reload to reset. The gallery is unavailable in normal builds.

## Where to make a change

| Layer    | Source                                                                           | Responsibility                                                                                                                            |
| -------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Theme    | [Globals](../../src/styles/globals.css) and [UI styles](../../src/styles/ui.css) | Color roles, spacing, radius, shadow, focus, responsive layout and dark mode                                                              |
| Controls | [Controls](../../src/ui/Controls.tsx)                                            | Button, IconButton, Input, TextArea, SearchInput, Select, Choice and ChoiceGroup                                                          |
| Layout   | [Layout](../../src/ui/Layout.tsx)                                                | Screen, SectionHeader, FormSection, Grid, Card, Metric, Badge, Avatar, Disclosure, Notice, EmptyState, ErrorScreen and ConfirmAction      |
| Data     | [DataTable](../../src/ui/DataTable.tsx)                                          | Typed columns, stable row keys, client-side sort and Pagination                                                                           |
| Overlays | [Overlays](../../src/ui/Overlays.tsx)                                            | Dialog, slide-out drawer and Dropdown actions                                                                                             |
| Patterns | [Patterns](../../src/ui/Patterns.tsx)                                            | ButtonGroup, Stepper, Progress, Skeleton, Chip and Toast                                                                                  |
| Portal   | [Sections](../../src/sections)                                                   | SiteHeader, SiteFooter, SearchHero, OpportunityFilters, OpportunityCard, ApplicationStats, StageBadge, ApplicationDetails and PeopleTable |
| Routes   | [Pages](../../src/pages)                                                         | Session and role checks, request state, persistence callbacks and section composition                                                     |

## Compose a screen

Import the shared exports from [ui](../../src/ui/index.ts). Pass business operations into sections as callbacks. Keep reusable controls independent of the router and the demo store.

```tsx
import { FormSection, Input, Screen, Select } from '../ui'

export function OpportunityEditor({ save }: { save: (fields: FormData) => void }) {
  return (
    <Screen title="Edit opportunity" panel>
      <FormSection submitLabel="Save opportunity" onSave={save}>
        <Input label="Title" name="title" required />
        <Select label="Category" name="category" options={['Events', 'Resources']} />
      </FormSection>
    </Screen>
  )
}
```

- Use `Button` for actions. Its default type is `button`. Set `type="submit"` for form submission and `busy` while a request runs.
- Use `Select` for a value and `Dropdown` for commands. Use `Choice` for checkboxes, radios and switches. Provide a shared name for each radio group.
- Set `hint` or `error` to associate instructions with a field. Inline selectors use an accessible name. Give icon-only buttons a label.
- Pass filtered rows to `DataTable`. Each column supplies a render function and optionally a sortable string or number. Use a stable ID for `rowKey`. See [PeopleTable](../../src/sections/PeopleTable.tsx).
- Run `npm run test:coverage` for component and route tests. Verify native dialogs, popovers, keyboard focus and narrow layouts in a browser.

## Searchable practice catalog

Open [the 80-feature guide](catalog.md) or run the demo and visit `/ui?example=80`. Each full screen has a route and a short exercise in [catalog.ts](../../src/demo/examples/catalog.ts). For a focused example, the catalog reads the usage note directly from its module.

| Pattern             | Implementation                                                                                            | How to reuse it                                                                                                                                                                                  |
| ------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Component practice  | [Gallery](../../src/demo/examples/Gallery.tsx)                                                            | Add a two-digit TSX module with a title, a note and a default component. Add its entry to the catalog and update the guide and checklist test.                                                   |
| Account preferences | [Theme controls](../../src/demo/account/Theme.tsx), [locale dictionary](../../src/demo/account/locale.ts) | Apply the returned theme classes to the shell. Apply lang and dir only to translated content.                                                                                                    |
| Drafts              | [Wizard](../../src/demo/forms/Wizard.tsx), [unsaved changes](../../src/demo/forms/useUnsavedWarning.ts)   | Scope tab storage to the account and form. Warn when writes fail and clear drafts after successful submission.                                                                                   |
| Requests            | [Demo store](../../src/demo/store.ts), [Feedback](../../src/demo/Feedback.tsx)                            | Run synchronous demo mutations once after a simulated delay. Offer cancellation while pending. Reserve TemporaryFailure for pre-mutation errors that can be replayed safely in the same session. |
| Records             | [Shared collection](../../src/demo/examples/records.ts)                                                   | Use the existing record changes for grid edits, Kanban moves and stars.                                                                                                                          |
| Browser checks      | [Gallery tests](../../src/demo/examples/Gallery.test.tsx)                                                 | Verify every catalog entry has a route and guidance. Check the interaction in a real browser as well.                                                                                            |
