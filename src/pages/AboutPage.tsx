export default function AboutPage() {
  return (
    <section data-testid="page-about">
      <h1>About</h1>
      <p className="lead">
        Orbit is a sample careers portal. Explore both sides of the hiring process with fictional
        data.
      </p>
      <div className="grid">
        {[
          [
            '01',
            'Explore',
            'Search six open positions by team or location. Choose a role to see the application form.',
          ],
          [
            '02',
            'Apply',
            'In demo mode, sign in as Maya or register with fictional information. Track your submissions on the dashboard.',
          ],
          [
            '03',
            'Review',
            'Sign out and choose Sam to review applications and manage roles. Switch back to see the updated status.',
          ],
        ].map(([n, title, text]) => (
          <article key={n}>
            <strong className="eyebrow">{n}</strong>
            <h2>{title}</h2>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <p>Demo changes live in this tab until reload. Use sample details only.</p>
    </section>
  )
}
