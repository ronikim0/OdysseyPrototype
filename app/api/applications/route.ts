import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Create a new draft application
    const application = await prisma.application.create({
      data: {
        status: 'draft',
      },
    })

    return NextResponse.json({ applicationId: application.id }, { status: 201 })
  } catch (error) {
    console.error('Failed to create application:', error)
    return NextResponse.json({ error: 'Failed to create application' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    const application = await prisma.application.findFirst({
      where: { email },
      include: {
        parent: true,
        student: true,
        eligibility: true,
        documents: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    if (!application) {
      return NextResponse.json({ error: 'No application found' }, { status: 404 })
    }

    return NextResponse.json({ application })
  } catch (error) {
    console.error('Failed to fetch application:', error)
    return NextResponse.json({ error: 'Failed to fetch application' }, { status: 500 })
  }
}
