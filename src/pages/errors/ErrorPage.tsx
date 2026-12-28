import { ErrorScreen } from '../../ui'
export default function ErrorPage() {
  return (
    <ErrorScreen title="Error" testId="page-error">
      <p>An unexpected error has occurred.</p>
    </ErrorScreen>
  )
}
