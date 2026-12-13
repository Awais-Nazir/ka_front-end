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
import { paidPlanNames, planAuthHref, type PaidPlan } from '@/lib/paid-plan-flow'

const registerSchema = z
  .object({
    email: z.string().email('Invalid email address'),
    fullName: z.string().min(2, 'Name must be at least 2 characters').max(255, 'Name must be less than 255 characters'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password must be less than 72 characters')
      .refine((pwd) => /[A-Z]/.test(pwd), 'Password must contain at least one uppercase letter')
      .refine((pwd) => /[0-9]/.test(pwd), 'Password must contain at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

type RegisterFormData = z.infer<typeof registerSchema>

export function RegisterForm({ selectedPlan = null }: { selectedPlan?: PaidPlan | null }) {
  const router = useRouter()
  const { register: authRegister } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    mode: 'onTouched',
    resolver: zodResolver(registerSchema),
  })

  async function onSubmit(data: RegisterFormData) {
    setIsLoading(true)
    try {
      await authRegister(data.email, data.fullName, data.password)
      toast.success('Account created! Please log in.')
      router.push(planAuthHref('login', selectedPlan))
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed'
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle><h1>Create your workspace.</h1></CardTitle>
        <CardDescription>{selectedPlan ? `Create your account to continue with ${paidPlanNames[selectedPlan]}. Sign in afterward to view your plan and payment instructions.` : 'Create an account to upload documents and start a chat.'}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full name</Label>
            <Input
              id="fullName" aria-invalid={!!errors.fullName} aria-describedby={errors.fullName ? "fullName-error" : undefined} autoComplete="name"
              type="text"
              placeholder="Your name"
              {...register('fullName')}
              disabled={isLoading}
            />
            {errors.fullName && <p id="fullName-error" role="alert" className="text-sm text-destructive">{errors.fullName.message}</p>}
          </div>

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
              id="password" aria-invalid={!!errors.password} aria-describedby={errors.password ? "password-error" : undefined} autoComplete="new-password"
              type="password"
              placeholder="••••••••"
              {...register('password')}
              disabled={isLoading}
            />
            <p className="text-xs text-muted-foreground">Use at least 8 characters, one uppercase letter, and one number.</p>
            {errors.password && (
              <p id="password-error" role="alert" className="text-sm text-destructive">{errors.password.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm password</Label>
            <Input
              id="confirmPassword" aria-invalid={!!errors.confirmPassword} aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined} autoComplete="new-password"
              type="password"
              placeholder="••••••••"
              {...register('confirmPassword')}
              disabled={isLoading}
            />
            {errors.confirmPassword && (
              <p id="confirmPassword-error" role="alert" className="text-sm text-destructive">{errors.confirmPassword.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Creating account...' : 'Create account'}
          </Button>
        </form>

        <p className="text-sm text-center text-muted-foreground mt-4">
          Already have an account?{' '}
          <Link href={planAuthHref('login', selectedPlan)} className="text-primary underline decoration-from-font underline-offset-4 hover:decoration-2">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}
