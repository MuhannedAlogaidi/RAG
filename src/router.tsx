import { Deleted } from './demo/account/Deleted'
import { SystemPreview } from './demo/system/SystemPreview'
import { scenarios } from './demo/system/SystemDemo'
import { ErrorPreview } from './demo/errors/ErrorPreview'
import { codes } from './pages/errors/status'
import { Legal, documents } from './demo/legal/Legal'
import { Landing } from './demo/hub/Landing'
import Workspace from './records/Workspace'
import LibraryPage from './pages/LibraryPage'
import { simulated } from './demo/store'
import { createBrowserRouter, createHashRouter } from 'react-router-dom'

import PublicLayout from './layouts/PublicLayout'
import AppLayout from './layouts/AppLayout'
import AdminLayout from './layouts/AdminLayout'
import RootLayout from './pages/RootLayout'
import RouteErrorPage from './pages/RouteErrorPage'

import HomePage from './pages/HomePage'
import AboutPage from './pages/AboutPage'
import ApplicantPage from './pages/ApplicantPage'

// auth pages
import LoginPage from './pages/auth/LoginPage'
import { RequestReset, ResetPassword } from './demo/auth/Recovery'
import RegisterPage from './pages/auth/RegisterPage'

// app pages
import { Support } from './demo/support/Support'
import DashboardPage from './pages/app/DashboardPage'
import ProfilePage from './pages/app/ProfilePage'
import SettingsPage from './pages/app/SettingsPage'

// admin pages
import { pages as adminPages } from './demo/admin/policy'
import AdminUsersPage from './pages/admin/AdminUsersPage'

// error fallback page
import ErrorPage from './pages/errors/ErrorPage'

import { requireAppSession } from './router/appSession'
import { ROUTE_SEGMENTS } from './router/paths'

const createRouter = location.protocol === 'file:' ? createHashRouter : createBrowserRouter
export const router = createRouter([
  ...(simulated
    ? [
        {
          errorElement: <RouteErrorPage />,
          children: [
            { path: '/records/:id?/:action?', element: <Workspace /> },
            { path: '/workflow', element: <Workspace section="Workflow" /> },
            { path: '/notifications', element: <Workspace section="Notifications" /> },
            { path: '/transfer', element: <Workspace section="Import & export" /> },
            { path: '/forms', element: <Workspace section="Forms" /> },
            { path: '/files', element: <Workspace section="Files" /> },
            { path: '/home', element: <Workspace section="Home" /> },
            { path: '/dashboard', element: <Workspace section="Dashboard" /> },
          ],
        },
      ]
    : []),
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: <output>Checking session…</output>,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { index: true, element: simulated ? <Landing /> : <HomePage /> },
          ...(simulated
            ? documents.map((page) => ({ path: 'legal/' + page, element: <Legal page={page} /> }))
            : []),
          ...(simulated ? [{ path: 'opportunities', element: <HomePage /> }] : []),
          ...(simulated ? [{ path: 'account-deleted', element: <Deleted /> }] : []),
          ...(simulated
            ? codes.map((code) => ({
                path: 'errors/' + code,
                element: <ErrorPreview key={code} code={code} />,
              }))
            : []),
          ...(simulated
            ? scenarios.map((mode) => ({
                path: 'system/' + mode,
                element: <SystemPreview key={mode} mode={mode} />,
              }))
            : []),
          ...(simulated ? [{ path: 'ui', element: <LibraryPage /> }] : []),
          { path: ROUTE_SEGMENTS.about, element: <AboutPage /> },
          { path: ROUTE_SEGMENTS.applicant, element: <ApplicantPage /> },
          {
            path: ROUTE_SEGMENTS.auth.root,
            children: [
              { path: ROUTE_SEGMENTS.auth.login, element: <LoginPage /> },
              { path: ROUTE_SEGMENTS.auth.register, element: <RegisterPage /> },
              ...(simulated
                ? [
                    { path: 'recover', element: <RequestReset /> },
                    { path: 'reset/:ticket?', element: <ResetPassword /> },
                  ]
                : []),
            ],
          },
        ],
      },

      // APP ROUTES
      {
        path: ROUTE_SEGMENTS.app.root,
        loader: requireAppSession,
        shouldRevalidate: () => true,
        element: <AppLayout />,
        children: [
          { path: ROUTE_SEGMENTS.app.dashboard, element: <DashboardPage /> },
          { path: ROUTE_SEGMENTS.app.profile, element: <ProfilePage /> },
          { path: ROUTE_SEGMENTS.app.settings, element: <SettingsPage /> },
          ...(simulated
            ? [
                { path: 'support', element: <Support /> },
                { path: 'settings/account', element: <SettingsPage section="account" /> },
                { path: 'settings/security', element: <SettingsPage section="security" /> },
              ]
            : []),
        ],
      },

      {
        path: ROUTE_SEGMENTS.admin.root,
        loader: requireAppSession,
        shouldRevalidate: () => true,
        element: <AdminLayout />,
        children: [
          { path: ROUTE_SEGMENTS.admin.users, element: <AdminUsersPage /> },
          ...(simulated
            ? adminPages.map((page) => ({ path: page, element: <AdminUsersPage page={page} /> }))
            : []),
        ],
      },

      { path: ROUTE_SEGMENTS.error, element: <ErrorPage /> },
    ],
  },
])
