import { Link } from 'react-router-dom'
import { SchoolMark } from '@/components/layout/DashboardLayout'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-navy-900 px-6 text-center">
      <SchoolMark />
      <div>
        <p className="text-6xl font-extrabold text-white">404</p>
        <p className="mt-2 text-navy-200">
          The page you are looking for does not exist.
        </p>
      </div>
      <Link to="/" className="btn-primary">
        Back to home
      </Link>
    </div>
  )
}
