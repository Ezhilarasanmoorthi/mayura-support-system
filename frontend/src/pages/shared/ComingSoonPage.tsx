import { Hammer } from 'lucide-react'
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface ComingSoonPageProps {
  title: string
}

// TEMPORARY: each route using this is replaced by a real page in a later module.
export default function ComingSoonPage({ title }: ComingSoonPageProps) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <Card>
        <CardHeader className="items-center py-10 text-center">
          <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <Hammer className="size-6" />
          </div>
          <CardTitle>{title} is coming soon</CardTitle>
          <CardDescription>
            This page is built in a later module.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  )
}