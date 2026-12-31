import { Recovery, ReturnHome } from './Recovery'
export default function ErrorPage() {
  return (
    <Recovery
      code="500"
      title="Error"
      testId="page-error"
      message="We couldn’t complete your request. Return home to start again."
    >
      <ReturnHome />
    </Recovery>
  )
}
