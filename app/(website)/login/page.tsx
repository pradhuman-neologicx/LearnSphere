import { AuthForm } from '@/features/website/components/auth-form'

export default async function WebsiteLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ portal?: string }>
}) {
  const { portal } = await searchParams
  const initialRole = portal === 'instructor' ? 'instructor' : 'student'
  return <AuthForm mode="login" initialRole={initialRole} />
}
