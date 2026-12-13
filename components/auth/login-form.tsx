'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import Link from 'next/link'
import { paidPlanNames, planAuthHref, planPaymentHref, type PaidPlan } from '@/lib/paid-plan-flow'

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

type LoginFormData = z.infer<typeof loginSchema>

export function LoginForm({ selectedPlan = null }: { selectedPlan?: PaidPlan | null }) {
  const router = useRouter()
  const { login } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    mode: 'onTouched',
    resolver: zodResolver(loginSchema),
  })

  async function onSubmit(data: LoginFormData) {
    setIsLoading(true)
    try {
      await login(data.email, data.password)
      router.push(selectedPlan ? planPaymentHref(selectedPlan) : '/dashboard')
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed'
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle><h1>Welcome back.</h1></CardTitle>
        <CardDescription>{selectedPlan ? `Sign in to continue with ${paidPlanNames[selectedPlan]} and view payment instructions.` : 'Sign in to your document library and conversations.'}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} autoComplete="email"
              type="email"
              placeholder="you@example.com"
              {...register('email')}
              disabled={isLoading}
            />
            {errors.email && <p id="email-error" role="alert" className="text-sm text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password" aria-invalid={!!errors.password} aria-describedby={errors.password ? "password-error" : undefined} autoComplete="current-password"
              type="password"
              placeholder="••••••••"
              {...register('password')}
              disabled={isLoading}
            />
            {errors.password && (
              <p id="password-error" role="alert" className="text-sm text-destructive">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <Link href="/auth/forgot-password" className="mt-4 block text-sm text-primary underline">Forgot your password?</Link>
        <p className="text-sm text-center text-muted-foreground mt-4">
          Don&apos;t have an account?{' '}
          <Link href={planAuthHref('register', selectedPlan)} className="text-primary underline decoration-from-font underline-offset-4 hover:decoration-2">
            Sign up
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}
