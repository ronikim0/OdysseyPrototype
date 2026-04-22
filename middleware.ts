import { NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  const auth = request.headers.get('authorization')

  if (auth) {
    const spaceIdx = auth.indexOf(' ')
    const type = auth.slice(0, spaceIdx)
    const credentials = auth.slice(spaceIdx + 1)
    if (type === 'Basic' && credentials) {
      const decoded = atob(credentials)
      const colonIdx = decoded.indexOf(':')
      const user = decoded.slice(0, colonIdx)
      const pass = decoded.slice(colonIdx + 1)
      const adminUser = process.env.ADMIN_USER ?? 'admin'
      const adminPass = process.env.ADMIN_PASS ?? 'odyssey2025'
      if (user === adminUser && pass === adminPass) {
        return NextResponse.next()
      }
    }
  }

  return new NextResponse('Unauthorized', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Odyssey Admin"' },
  })
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
}
