import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { NativeSelect } from '@/components/common/NativeSelect'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useCategories, useCreateTicket } from '@/hooks/useTickets'
import { PRIORITY_LABELS, PRIORITY_OPTIONS } from '@/utils/ticketMeta'
import { createTicketSchema } from '@/utils/ticketSchemas'
import type { CreateTicketFormValues } from '@/utils/ticketSchemas'

export default function CreateTicketPage() {
  const navigate = useNavigate()
  const categoriesQuery = useCategories()
  const createTicket = useCreateTicket()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateTicketFormValues>({
    resolver: zodResolver(createTicketSchema),
    defaultValues: {
      title: '',
      categoryId: '',
      priority: 'MEDIUM',
      description: '',
    },
  })

  const onSubmit = (values: CreateTicketFormValues) => {
    createTicket.mutate(values, {
      onSuccess: (ticket) => {
        toast.success(`Ticket ${ticket.id} created`)
        navigate(`/customer/tickets/${ticket.id}`)
      },
    })
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Create a ticket"
        description="Tell us what is wrong and our team will help."
      />

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            {createTicket.isError && (
              <div
                role="alert"
                className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {createTicket.error.message}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="Short summary of the problem"
                aria-invalid={!!errors.title}
                {...register('title')}
              />
              {errors.title && (
                <p className="text-sm text-destructive">{errors.title.message}</p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="categoryId">Category</Label>
                <NativeSelect
                  id="categoryId"
                  className="w-full"
                  disabled={categoriesQuery.isPending}
                  aria-invalid={!!errors.categoryId}
                  {...register('categoryId')}
                >
                  <option value="">
                    {categoriesQuery.isPending
                      ? 'Loading categories...'
                      : 'Select a category'}
                  </option>
                  {(categoriesQuery.data ?? []).map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </NativeSelect>
                {categoriesQuery.isError && (
                  <p className="text-sm text-destructive">
                    Could not load categories.{' '}
                    <button
                      type="button"
                      onClick={() => categoriesQuery.refetch()}
                      className="underline"
                    >
                      Retry
                    </button>
                  </p>
                )}
                {errors.categoryId && (
                  <p className="text-sm text-destructive">
                    {errors.categoryId.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <NativeSelect
                  id="priority"
                  className="w-full"
                  {...register('priority')}
                >
                  {PRIORITY_OPTIONS.map((priority) => (
                    <option key={priority} value={priority}>
                      {PRIORITY_LABELS[priority]}
                    </option>
                  ))}
                </NativeSelect>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                rows={6}
                placeholder="Describe what happened, what you expected, and anything you already tried."
                aria-invalid={!!errors.description}
                {...register('description')}
              />
              {errors.description && (
                <p className="text-sm text-destructive">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                render={<Link to="/customer/tickets" />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createTicket.isPending}>
                {createTicket.isPending && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                {createTicket.isPending ? 'Creating...' : 'Create ticket'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}