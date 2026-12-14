import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { ArrowRight, Loader2, Lock, Mail } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { PasswordInput } from '@/components/common/PasswordInput'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { login } from '@/services/authService'
import { useAuthStore } from '@/store/authStore'
import { loginSchema } from '@/utils/authSchemas'
import type { LoginFormValues } from '@/utils/authSchemas'
import { getHomePath } from '@/utils/roleRoutes'

const FIELD_ICON_CLASS =
  'pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground'

const FIELD_CLASS =
  'h-11 pl-10 transition-shadow focus-visible:border-(--brand-green) focus-visible:ring-(--brand-green)/30'

export default function LoginPage() {
  const navigate = useNavigate()
  const setSession = useAuthStore((state) => state.setSession)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: ({ user, token }) => {
      setSession(user, token)
      toast.success(`Welcome back, ${user.name}`)
      navigate(getHomePath(user.role), { replace: true })
    },
  })

  const onSubmit = (values: LoginFormValues) => {
    mutation.mutate(values)
  }

  return (
    <div className="space-y-6 rounded-2xl border bg-card p-6 shadow-xl shadow-black/5 sm:p-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Welcome Back!</h1>
        <p className="text-sm text-muted-foreground">
          Sign in to continue to your Mayura Support dashboard.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {mutation.isError && (
          <div
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {mutation.error.message}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className={FIELD_ICON_CLASS} aria-hidden="true" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              aria-invalid={!!errors.email}
              className={FIELD_CLASS}
              {...register('email')}
            />
          </div>
          {errors.email && (
            <p className="text-sm text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              to="/forgot-password"
              className="text-sm font-medium text-(color:--brand-green-dark) hover:underline dark:text-(color:--brand-green-light)"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className={FIELD_ICON_CLASS} aria-hidden="true" />
            <PasswordInput
              id="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              aria-invalid={!!errors.password}
              className={FIELD_CLASS}
              {...register('password')}
            />
          </div>
          {errors.password && (
            <p className="text-sm text-destructive">
              {errors.password.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          disabled={mutation.isPending}
          className="h-11 w-full bg-(--brand-green-dark) text-base font-semibold text-white shadow-md transition-all hover:bg-(--brand-green-deep) active:scale-[0.99]"
        >
          {mutation.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : null}
          {mutation.isPending ? 'Signing in...' : 'Sign in'}
          {!mutation.isPending && <ArrowRight className="size-4" />}
        </Button>
      </form>
    </div>
  )
}