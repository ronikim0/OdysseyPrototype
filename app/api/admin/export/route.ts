import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

function esc(v: string | null | undefined): string {
  if (!v) return ''
  return `"${v.replace(/"/g, '""')}"`
}

export async function GET() {
  try {
    const apps = await prisma.application.findMany({
      where: { status: { not: 'draft' } },
      include: { parent: true, student: true, eligibility: true, documents: true },
      orderBy: { createdAt: 'desc' },
    })

    const headers = [
      'Application ID',
      'Status',
      'Priority',
      'Created At',
      'Reviewed At',
      // Parent
      'Parent Name',
      'Parent DOB',
      'Parent Email',
      'Parent Phone',
      'Parent Address',
      'Parent City',
      'Parent ZIP',
      'Parent Relationship',
      // Student
      'Student Name',
      'Student DOB',
      'Student Grade',
      'Student District',
      'Student Campus',
      'Student ID',
      'Student Has IEP',
      // Eligibility
      'Is TX Resident',
      'In Public School',
      'Medicaid Eligible',
      'Eligibility Result',
      // Documents
      'Doc: Residency',
      'Doc: Birth Cert',
      'Doc: Enrollment',
      'Doc: IEP',
      'Doc: Income',
      // Education plan
      'Education Plan',
      // Notes
      'Admin Notes',
    ]

    const docStatus = (docs: typeof apps[0]['documents'], type: string) => {
      const d = docs.find((doc) => doc.type === type)
      if (!d) return 'missing'
      return d.isMock ? 'placeholder' : d.status
    }

    const rows = apps.map((a) => {
      const isPriority = a.eligibility?.hasIEP || a.eligibility?.isMedicaid ? 'Yes' : 'No'
      let plan = ''
      try { plan = a.educationPlan ? JSON.parse(a.educationPlan).selections?.join('; ') : '' } catch {}
      return [
        esc(a.id),
        esc(a.status),
        esc(isPriority),
        esc(a.createdAt.toISOString()),
        esc(a.reviewedAt?.toISOString()),
        esc(a.parent?.fullName),
        esc(a.parent?.dob),
        esc(a.parent?.email),
        esc(a.parent?.phone),
        esc(a.parent?.address),
        esc(a.parent?.city),
        esc(a.parent?.zip),
        esc(a.parent?.relationship),
        esc(a.student?.fullName),
        esc(a.student?.dob),
        esc(a.student?.grade),
        esc(a.student?.district),
        esc(a.student?.campus),
        esc(a.student?.studentId),
        esc(a.student?.hasIEP ? 'Yes' : 'No'),
        esc(a.eligibility?.isResident ? 'Yes' : 'No'),
        esc(a.eligibility?.inPublicSchool ? 'Yes' : 'No'),
        esc(a.eligibility?.isMedicaid ? 'Yes' : 'No'),
        esc(a.eligibility?.result),
        esc(docStatus(a.documents, 'residency')),
        esc(docStatus(a.documents, 'birth_cert')),
        esc(docStatus(a.documents, 'enrollment')),
        esc(docStatus(a.documents, 'iep')),
        esc(docStatus(a.documents, 'income')),
        esc(plan),
        esc(a.adminNotes),
      ].join(',')
    })

    const csv = [headers.map(esc).join(','), ...rows].join('\n')

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="odyssey-applications-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Export failed' }, { status: 500 })
  }
}
