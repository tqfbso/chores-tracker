import { LoginForm } from '@/components/auth/LoginForm'

export const metadata = {
  title: 'Sign In - Family Chores',
  description: 'Sign in to the Family Chores tracker',
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <LoginForm />
    </div>
  )
}
