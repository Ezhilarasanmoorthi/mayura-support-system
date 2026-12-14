import { useEffect } from 'react'
import { TriangleAlert } from 'lucide-react'
import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { Button } from '@/components/ui/button'

const LOAD_FAILURE_PATTERN =
  /dynamically imported module|importing a module script failed|failed to fetch/i

export default function RouteErrorPage() {
  const error = useRouteError()

  useEffect(() => {
    console.error(error)
  }, [error])

  let message = 'An unexpected error occurred while showing this page.'
  if (isRouteErrorResponse(error)) {
    message = `${error.status} ${error.statusText}`.trim()
  } else if (error instanceof Error && LOAD_FAILURE_PATTERN.test(error.message)) {
    message =
      'Part of the app could not be loaded. Check your connection and reload the page.'
  }

  return (
    <div
      role="alert"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-6 text-center"
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <TriangleAlert className="size-6" />
      </div>
      <div className="space-y-1">
        <h1 className="text-lg font-semibold">Something went wrong</h1>
        <p className="max-w-sm text-sm text-muted-foreground">{message}</p>
      </div>
      <div className="flex gap-2">
        <Button onClick={() => window.location.reload()}>Reload page</Button>
        <Button variant="outline" render={<Link to="/" />}>
          Go home
        </Button>
      </div>
    </div>
  )
}