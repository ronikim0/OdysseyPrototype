import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { writeFile } from 'fs/promises'
import { join } from 'path'
import { randomUUID } from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') || ''

    if (contentType.includes('application/json')) {
      // Mock/placeholder upload
      const body = await request.json()
      const { type, applicationId } = body

      const doc = await prisma.document.create({
        data: {
          applicationId,
          type,
          filename: `placeholder-${type}.pdf`,
          path: '/uploads/placeholder.pdf',
          isMock: true,
          status: 'uploaded',
        },
      })

      return NextResponse.json({ document: doc }, { status: 201 })
    }

    // Real file upload
    const formData = await request.formData()
    const file = formData.get('file') as File
    const type = formData.get('type') as string
    const applicationId = formData.get('applicationId') as string

    if (!file || !type || !applicationId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const ext = file.name.split('.').pop() || 'bin'
    const filename = `${randomUUID()}.${ext}`
    const uploadDir = join(process.cwd(), 'public', 'uploads')
    const filepath = join(uploadDir, filename)

    const bytes = await file.arrayBuffer()
    await writeFile(filepath, Buffer.from(bytes))

    const doc = await prisma.document.create({
      data: {
        applicationId,
        type,
        filename: file.name,
        path: `/uploads/${filename}`,
        isMock: false,
        status: 'uploaded',
      },
    })

    return NextResponse.json({ document: doc }, { status: 201 })
  } catch (error) {
    console.error('Upload failed:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Document ID required' }, { status: 400 })
    }

    await prisma.document.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete failed:', error)
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 })
  }
}
