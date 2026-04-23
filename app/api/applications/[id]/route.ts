import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        parent: true,
        student: true,
        eligibility: true,
        documents: true,
      },
    })

    if (!application) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 })
    }

    return NextResponse.json({ application })
  } catch (error) {
    console.error('Failed to fetch application:', error)
    return NextResponse.json({ error: 'Failed to fetch application' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { action, ...data } = body

    if (action === 'save-eligibility') {
      const { eligibility, result, reason } = data
      // Map specialEdStatus enum to hasIEP boolean for Prisma schema compatibility
      const { specialEdStatus, ...eligibilityRest } = eligibility
      const hasIEP = specialEdStatus === 'iep'
      await prisma.eligibility.upsert({
        where: { applicationId: id },
        create: { applicationId: id, ...eligibilityRest, hasIEP, result, reason },
        update: { ...eligibilityRest, hasIEP, result, reason },
      })
      return NextResponse.json({ success: true })
    }

    if (action === 'save-account') {
      const { email, password } = data
      const passwordHash = await bcrypt.hash(password, 10)
      await prisma.application.update({
        where: { id },
        data: { email, passwordHash },
      })
      return NextResponse.json({ success: true })
    }

    if (action === 'save-parent') {
      await prisma.parent.upsert({
        where: { applicationId: id },
        create: { applicationId: id, ...data.parent },
        update: data.parent,
      })
      return NextResponse.json({ success: true })
    }

    if (action === 'save-student') {
      await prisma.student.upsert({
        where: { applicationId: id },
        create: { applicationId: id, ...data.student },
        update: data.student,
      })
      return NextResponse.json({ success: true })
    }

    if (action === 'save-education-plan') {
      await prisma.application.update({
        where: { id },
        data: { educationPlan: JSON.stringify(data.educationPlan) },
      })
      return NextResponse.json({ success: true })
    }

    if (action === 'submit') {
      const { signature } = data
      await prisma.application.update({
        where: { id },
        data: { status: 'submitted', signature },
      })
      return NextResponse.json({ success: true })
    }

    // Generic status update
    if (data.status) {
      await prisma.application.update({
        where: { id },
        data: { status: data.status },
      })
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (error) {
    console.error('Failed to update application:', error)
    return NextResponse.json({ error: 'Failed to update application' }, { status: 500 })
  }
}
