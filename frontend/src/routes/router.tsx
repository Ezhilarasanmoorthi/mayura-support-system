import type { ComponentType } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import { ProtectedRoute } from '@/components/common/ProtectedRoute'
import { PublicOnlyRoute } from '@/components/common/PublicOnlyRoute'
import RootRedirect from '@/components/common/RootRedirect'
import RouteErrorPage from '@/components/common/RouteErrorPage'
import RouteFallback from '@/components/common/RouteFallback'
import AuthLayout from '@/layouts/AuthLayout'
import DashboardLayout from '@/layouts/DashboardLayout'
import ComingSoonPage from '@/pages/shared/ComingSoonPage'
import NotFoundPage from '@/pages/shared/NotFoundPage'
import type { Role } from '@/types/common'
import { NAV_ITEMS } from '@/utils/navigation'

type PageLoader = () => Promise<{ default: ComponentType }>

function lazyComponent(loader: PageLoader) {
  return async () => {
    const page = await loader()
    return { Component: page.default }
  }
}

function pageRoute(path: string, loader: PageLoader): RouteObject {
  return {
    path,
    lazy: lazyComponent(loader),
    errorElement: <RouteErrorPage />,
  }
}

// Builds the routes for one role. Each sidebar item is looked up in `pages`.
// A sidebar item with no page registered falls back to a "Coming soon" page,
// so a new menu entry never leads to a blank screen. `extraRoutes` are routes
// that are not sidebar items (for example ticket detail pages).
function createRoleRoutes(
  role: Role,
  pages: Record<string, PageLoader>,
  extraRoutes: RouteObject[] = [],
): RouteObject {
  return {
    element: <ProtectedRoute allowedRoles={[role]} />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          ...NAV_ITEMS[role].map((item): RouteObject => {
            const loader = pages[item.path]
            if (loader) return pageRoute(item.path, loader)
            return {
              path: item.path,
              element: <ComingSoonPage title={item.label} />,
              errorElement: <RouteErrorPage />,
            }
          }),
          ...extraRoutes,
        ],
      },
    ],
  }
}

export const router = createBrowserRouter([
  {
    hydrateFallbackElement: <RouteFallback />,
    errorElement: <RouteErrorPage />,
    children: [
      { path: '/', element: <RootRedirect /> },
      {
        element: <PublicOnlyRoute />,
        errorElement: <RouteErrorPage />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              pageRoute('/login', () => import('@/pages/auth/LoginPage')),
              pageRoute(
                '/forgot-password',
                () => import('@/pages/auth/ForgotPasswordPage'),
              ),
              pageRoute(
                '/reset-password',
                () => import('@/pages/auth/ResetPasswordPage'),
              ),
            ],
          },
        ],
      },
      createRoleRoutes(
        'ADMIN',
        {
          '/admin/dashboard': () => import('@/pages/admin/AdminDashboardPage'),
          '/admin/tickets': () => import('@/pages/admin/AdminTicketsPage'),
          '/admin/customers': () => import('@/pages/admin/AdminCustomersPage'),
          '/admin/employees': () => import('@/pages/admin/AdminEmployeesPage'),
          '/admin/categories': () => import('@/pages/admin/AdminCategoriesPage'),
          '/admin/reports': () => import('@/pages/admin/AdminReportsPage'),
          '/admin/chatbot-analytics': () =>
            import('@/pages/admin/AdminChatbotAnalyticsPage'),
          '/admin/notifications': () => import('@/pages/shared/NotificationsPage'),
          '/admin/settings': () => import('@/pages/admin/AdminSettingsPage'),
          '/admin/profile': () => import('@/pages/shared/ProfilePage'),
        },
        [
          pageRoute(
            '/admin/tickets/:ticketId',
            () => import('@/pages/admin/AdminTicketDetailsPage'),
          ),
        ],
      ),
      createRoleRoutes(
        'EMPLOYEE',
        {
          '/employee/dashboard': () =>
            import('@/pages/employee/EmployeeDashboardPage'),
          '/employee/my-tickets': () =>
            import('@/pages/employee/MyAssignedTicketsPage'),
          '/employee/available-tickets': () =>
            import('@/pages/employee/AvailableTicketsPage'),
          '/employee/performance': () =>
            import('@/pages/employee/PerformancePage'),
          '/employee/notifications': () =>
            import('@/pages/shared/NotificationsPage'),
          '/employee/profile': () => import('@/pages/shared/ProfilePage'),
        },
        [
          pageRoute(
            '/employee/my-tickets/:ticketId',
            () => import('@/pages/employee/EmployeeTicketDetailsPage'),
          ),
          pageRoute(
            '/employee/available-tickets/:ticketId',
            () => import('@/pages/employee/EmployeeTicketDetailsPage'),
          ),
        ],
      ),
      createRoleRoutes(
        'CUSTOMER',
        {
          '/customer/dashboard': () =>
            import('@/pages/customer/CustomerDashboardPage'),
          '/customer/tickets': () => import('@/pages/customer/MyTicketsPage'),
          '/customer/tickets/new': () =>
            import('@/pages/customer/CreateTicketPage'),
          '/customer/assistant': () => import('@/pages/customer/AssistantPage'),
          '/customer/notifications': () =>
            import('@/pages/shared/NotificationsPage'),
          '/customer/profile': () => import('@/pages/shared/ProfilePage'),
        },
        [
          pageRoute(
            '/customer/tickets/:ticketId',
            () => import('@/pages/customer/TicketDetailsPage'),
          ),
        ],
      ),
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])