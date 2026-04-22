import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const application = await prisma.application.findUnique({
      where: { id },
      include: { parent: true, student: true, eligibility: true, documents: true },
    })
    if (!application) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ application })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    if (body.action === 'update-status') {
      await prisma.application.update({
        where: { id },
        data: { status: body.status, reviewedAt: new Date() },
      })
      return NextResponse.json({ success: true })
    }

    if (body.action === 'update-notes') {
      await prisma.application.update({
        where: { id },
        data: { adminNotes: body.notes },
      })
      return NextResponse.json({ success: true })
    }

    if (body.action === 'update-document') {
      await prisma.document.update({
        where: { id: body.documentId },
        data: { status: body.status },
      })
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
  }
}
