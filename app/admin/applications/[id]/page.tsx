import { prisma } from '@/lib/db'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { StatusUpdater } from '@/components/admin/StatusUpdater'
import { NotesEditor } from '@/components/admin/NotesEditor'
import { DocReviewer } from '@/components/admin/DocReviewer'

function Field({ label, value }: { label: string; value?: string | null | boolean }) {
  const display =
    typeof value === 'boolean'
      ? value ? 'Yes' : 'No'
      : value || '—'
  return (
    <div className="flex justify-between items-start py-2 border-b border-gray-50 last:border-0 gap-4">
      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide flex-shrink-0 mt-0.5">{label}</span>
      <span className="text-sm text-gray-900 text-right">{display as string}</span>
    </div>
  )
}

function Section({ title, emoji, children }: { title: string; emoji: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100 bg-gray-50">
        <span className="text-base">{emoji}</span>
        <h2 className="font-semibold text-gray-900 text-sm">{title}</h2>
      </div>
      <div className="px-4 py-1">{children}</div>
    </div>
  )
}

const STATUS_META: Record<string, { label: string; color: string }> = {
  draft:        { label: 'Draft',        color: 'bg-gray-100 text-gray-600' },
  submitted:    { label: 'Submitted',    color: 'bg-blue-100 text-blue-700' },
  under_review: { label: 'Under Review', color: 'bg-amber-100 text-amber-700' },
  approved:     { label: 'Approved',     color: 'bg-green-100 text-green-700' },
  denied:       { label: 'Denied',       color: 'bg-red-100 text-red-600' },
}

const DOC_LABELS: Record<string, string> = {
  residency:  'Proof of TX Residency',
  birth_cert: "Child's Birth Certificate",
  enrollment: 'School Enrollment Verification',
  iep:        'IEP / Disability Determination',
  income:     'Medicaid Card or Income Proof',
}

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const app = await prisma.application.findUnique({
    where: { id },
    include: { parent: true, student: true, eligibility: true, documents: true },
  })
  if (!app) notFound()

  const statusMeta = STATUS_META[app.status] ?? { label: app.status, color: 'bg-gray-100 text-gray-600' }
  const isPriority = app.eligibility?.hasIEP || app.eligibility?.isMedicaid

  let educationPlan: { selections?: string[]; schoolName?: string } = {}
  try { if (app.educationPlan) educationPlan = JSON.parse(app.educationPlan) } catch {}

  const PLAN_LABELS: Record<string, string> = {
    private_school: 'Private school tuition',
    homeschool:     'Homeschool curriculum',
    tutoring:       'Tutoring / educational therapy',
    special_ed:     'Special education services',
    combination:    'Mix of services',
  }

  const created = new Date(app.createdAt).toLocaleString('en-US', {
    dateStyle: 'medium', timeStyle: 'short',
  })
  const updated = new Date(app.updatedAt).toLocaleString('en-US', {
    dateStyle: 'medium', timeStyle: 'short',
  })

  return (
    <div className="p-6 space-y-5 max-w-3xl">
      {/* Back */}
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600 transition-colors">
        ← All Applications
      </Link>

      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-bold text-gray-900">
                {app.parent?.fullName ?? 'Unnamed Applicant'}
              </h1>
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${statusMeta.color}`}>
                {statusMeta.label}
              </span>
              {isPriority && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                  ⭐ Priority
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-1 font-mono">{app.id}</p>
          </div>
          <div className="text-right text-xs text-gray-400 space-y-0.5">
            <p>Created: {created}</p>
            <p>Updated: {updated}</p>
            {app.reviewedAt && (
              <p>Reviewed: {new Date(app.reviewedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</p>
            )}
          </div>
        </div>
      </div>

      {/* Status management */}
      <Section title="Application Status" emoji="🔄">
        <div className="py-3">
          <StatusUpdater applicationId={app.id} currentStatus={app.status} />
        </div>
      </Section>

      {/* Admin notes */}
      <Section title="Internal Notes" emoji="📝">
        <div className="py-3">
          <NotesEditor applicationId={app.id} initialNotes={app.adminNotes ?? ''} />
        </div>
      </Section>

      {/* Eligibility */}
      <Section title="Eligibility Check" emoji="✅">
        <Field label="TX Resident" value={app.eligibility?.isResident} />
        <Field label="In Public School" value={app.eligibility?.inPublicSchool} />
        <Field label="Grade Level" value={app.eligibility?.gradeLevel} />
        <Field label="Has IEP" value={app.eligibility?.hasIEP} />
        <Field label="Medicaid / Low Income" value={app.eligibility?.isMedicaid} />
        <Field
          label="Result"
          value={
            app.eligibility?.result === 'priority'
              ? '⭐ Priority Applicant'
              : app.eligibility?.result === 'qualifies'
              ? '✅ Standard Applicant'
              : app.eligibility?.result ?? '—'
          }
        />
        {app.eligibility?.reason && <Field label="Reason" value={app.eligibility.reason} />}
      </Section>

      {/* Parent */}
      <Section title="Parent / Guardian" emoji="👤">
        <Field label="Full Name" value={app.parent?.fullName} />
        <Field label="Date of Birth" value={app.parent?.dob} />
        <Field label="Email" value={app.parent?.email} />
        <Field label="Phone" value={app.parent?.phone} />
        <Field label="Address" value={app.parent?.address} />
        <Field label="City" value={app.parent?.city} />
        <Field label="ZIP" value={app.parent?.zip} />
        <Field label="Relationship" value={app.parent?.relationship} />
      </Section>

      {/* Student */}
      <Section title="Student" emoji="🎒">
        <Field label="Full Name" value={app.student?.fullName} />
        <Field label="Date of Birth" value={app.student?.dob} />
        <Field label="Grade" value={app.student?.grade} />
        <Field label="School District" value={app.student?.district} />
        <Field label="School Campus" value={app.student?.campus} />
        <Field label="Student ID" value={app.student?.studentId} />
        <Field label="Has IEP" value={app.student?.hasIEP} />
      </Section>

      {/* Documents */}
      <Section title="Documents" emoji="📄">
        <div className="py-2 space-y-2">
          {app.documents.length === 0 ? (
            <p className="text-sm text-gray-400 py-2">No documents uploaded</p>
          ) : (
            app.documents.map((doc) => (
              <DocReviewer key={doc.id} doc={{
                id: doc.id,
                type: doc.type,
                label: DOC_LABELS[doc.type] ?? doc.type,
                filename: doc.filename,
                isMock: doc.isMock,
                status: doc.status,
                path: doc.path,
              }} applicationId={app.id} />
            ))
          )}
        </div>
      </Section>

      {/* Education Plan */}
      <Section title="Education Plan" emoji="🏫">
        {educationPlan.selections && educationPlan.selections.length > 0 ? (
          educationPlan.selections.map((s) => (
            <Field key={s} label={PLAN_LABELS[s] ?? s} value="Selected" />
          ))
        ) : (
          <Field label="Selections" value="—" />
        )}
        {educationPlan.schoolName && <Field label="School Name" value={educationPlan.schoolName} />}
      </Section>

      {/* Signature */}
      {app.signature && (
        <Section title="E-Signature" emoji="✍️">
          <div className="py-3">
            <p className="text-xs text-gray-500 mb-1">Signed by</p>
            <p className="text-2xl font-cursive text-gray-900">{app.signature}</p>
          </div>
        </Section>
      )}

      {/* Account */}
      <Section title="Account" emoji="🔐">
        <Field label="Email" value={app.email} />
        <Field label="Password" value="••••••••  (hashed)" />
      </Section>
    </div>
  )
}
