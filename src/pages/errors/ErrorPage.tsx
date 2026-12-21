export default function ErrorPage() {
  return (
    <section data-testid="page-error">
      <h1>Error</h1>
      <p>An unexpected error has occurred.</p>
      <a href={location.protocol === 'file:' ? '#/' : '/'}>Return home</a>
    </section>
  )
}
