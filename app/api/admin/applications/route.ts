import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const search = searchParams.get('search')?.trim()

    const applications = await prisma.application.findMany({
      where: {
        ...(status && status !== 'all' ? { status } : {}),
        ...(search
          ? {
              OR: [
                { email: { contains: search } },
                { parent: { fullName: { contains: search } } },
                { student: { fullName: { contains: search } } },
              ],
            }
          : {}),
      },
      include: {
        parent: true,
        student: true,
        eligibility: true,
        documents: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ applications })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Failed to fetch applications' }, { status: 500 })
  }
}
