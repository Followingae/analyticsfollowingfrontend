import { AuthGuard } from '@/components/AuthGuard'
import { Start } from '@/components/start/Start'

export const metadata = { title: 'Start | Following' }

export default function StartPage() {
  return <AuthGuard requireAuth={true}><Start /></AuthGuard>
}
