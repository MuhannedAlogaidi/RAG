import { Grid, Card, Screen } from '../ui'
export default function AboutPage() {
  return (
    <Screen data-testid="page-about" title="About">
      <p className="lead">
        Orbit is a practice app for learning web UI patterns. Use sample accounts to explore forms,
        tables, filters and permission-based navigation.
      </p>
      <Grid>
        {[
          [
            '01',
            'Explore',
            'Search six open opportunities by category or location. Choose an opportunity to see the application form.',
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
          <Card key={n}>
            <strong className="eyebrow">{n}</strong>
            <h2>{title}</h2>
            <p>{text}</p>
          </Card>
        ))}
      </Grid>
      <p>Demo changes live in this tab until reload. Use sample details only.</p>
    </Screen>
  )
}
