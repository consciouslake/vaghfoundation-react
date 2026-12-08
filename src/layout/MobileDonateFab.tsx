import { Link, useLocation } from 'react-router-dom'
import { Doodle } from '../components/Doodle'

export function MobileDonateFab() {
  const { pathname } = useLocation()
  if (pathname === '/volunteer') return null
  return (
    <Link to="/volunteer" className="mobile-donate-fab" aria-label="Volunteer">
      Volunteer
      <Doodle name="heart" />
    </Link>
  )
}
