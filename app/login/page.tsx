'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { GraduationCap, ChevronDown, ChevronUp, UserPlus, Loader2 } from 'lucide-react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { signIn } from '@/lib/auth'
import { loginSchema } from '@/lib/validations'
import { useAuthStore } from '@/store/authStore'
import { createClient } from '@/lib/supabase/client'

type LoginFormValues = z.infer<typeof loginSchema>

const demoCredentials = [
  {
    role: 'Super Admin',
    email: 'superadmin@school.com',
    password: 'Super@123',
    color: 'bg-purple-500',
  },
  {
    role: 'Admin',
    email: 'admin@school.com',
    password: 'Admin@123',
    color: 'bg-blue-500',
  },
  {
    role: 'Teacher',
    email: 'teacher@school.com',
    password: 'Teacher@123',
    color: 'bg-green-500',
  },
  {
    role: 'Student',
    email: 'student@school.com',
    password: 'Student@123',
    color: 'bg-yellow-500',
  },
  {
    role: 'Parent',
    email: 'parent@school.com',
    password: 'Parent@123',
    color: 'bg-orange-500',
  },
  {
    role: 'Accountant',
    email: 'accountant@school.com',
    password: 'Account@123',
    color: 'bg-red-500',
  },
]

function LoginPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isLoading, setIsLoading] = useState(false)
  const [showDemoCredentials, setShowDemoCredentials] = useState(false)
  const setUser = useAuthStore((state) => state.setUser)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  // Check for password reset success
  useEffect(() => {
    if (searchParams.get('reset') === 'success') {
      toast.success('Password reset successful! Please login with your new password.')
    }
  }, [searchParams])

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true)

    try {
      // Sign in with Supabase
      await signIn(data.email, data.password)

      // Get user profile
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        // Get profile with role
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()

        if (error) {
          throw new Error('Failed to fetch user profile')
        }

        if (!profile) {
          throw new Error('User profile not found')
        }

        // Set user in store
        setUser(profile)

        toast.success('Login successful!')

        // Redirect based on role
        switch (profile.role) {
          case 'super_admin':
            router.push('/dashboard/super-admin')
            break
          case 'admin':
            router.push('/dashboard/admin')
            break
          case 'teacher':
            router.push('/dashboard/teacher')
            break
          case 'student':
            router.push('/dashboard/student')
            break
          case 'parent':
            router.push('/dashboard/parent')
            break
          case 'accountant':
            router.push('/dashboard/accountant')
            break
          default:
            router.push('/dashboard')
        }
      }
    } catch (error: any) {
      console.error('Login error:', error)
      toast.error(error.message || 'Invalid email or password')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary">
              <GraduationCap className="h-10 w-10 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">
            School Management System
          </CardTitle>
          <CardDescription>Sign in to your account to continue</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                {...register('email')}
                disabled={isLoading}
              />
              {errors.email && (
                <p className="text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                {...register('password')}
                disabled={isLoading}
              />
              {errors.password && (
                <p className="text-sm text-red-600">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="rememberMe"
                  {...register('rememberMe')}
                  disabled={isLoading}
                />
                <Label
                  htmlFor="rememberMe"
                  className="text-sm font-normal cursor-pointer"
                >
                  Remember me
                </Label>
              </div>
              <a
                href="/forgot-password"
                className="text-sm font-medium text-primary hover:underline"
              >
                Forgot password?
              </a>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          {/* Create Account Button */}
          <div className="mt-4">
            <Link href="/register" className="block">
              <Button type="button" variant="outline" className="w-full">
                <UserPlus className="mr-2 h-4 w-4" />
                Create New Account
              </Button>
            </Link>
          </div>

          {/* Demo Credentials Section */}
          <div className="mt-6">
            <button
              type="button"
              onClick={() => setShowDemoCredentials(!showDemoCredentials)}
              className="flex w-full items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <span>🎭 Demo Credentials (Testing)</span>
              {showDemoCredentials ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>

            {showDemoCredentials && (
              <div className="mt-3 space-y-2 rounded-lg border border-gray-200 bg-white p-4">
                {demoCredentials.map((cred, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 rounded-md border border-gray-100 p-3 hover:bg-gray-50 transition-colors"
                  >
                    <div
                      className={`mt-0.5 h-2 w-2 rounded-full ${cred.color}`}
                    />
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-gray-900">
                          {cred.role}
                        </p>
                        <Badge variant="outline" className="text-xs">
                          Demo
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600">
                        <span className="font-medium">Email:</span> {cred.email}
                      </p>
                      <p className="text-xs text-gray-600">
                        <span className="font-medium">Password:</span>{' '}
                        {cred.password}
                      </p>
                    </div>
                  </div>
                ))}
                <p className="mt-3 text-xs text-center text-gray-500">
                  ⚠️ These are demo accounts for testing purposes only
                </p>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="mt-6 text-center text-xs text-gray-500">
            By signing in, you agree to our Terms of Service and Privacy Policy
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    }>
      <LoginPageContent />
    </Suspense>
  )
}
