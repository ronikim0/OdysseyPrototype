import { prisma } from '@/lib/db'
import Link from 'next/link'
import { AppFilters } from '@/components/admin/AppFilters'

const STATUS_META: Record<string, { label: string; color: string }> = {
  draft:        { label: 'Draft',        color: 'bg-gray-100 text-gray-600' },
  submitted:    { label: 'Submitted',    color: 'bg-blue-100 text-blue-700' },
  under_review: { label: 'Under Review', color: 'bg-amber-100 text-amber-700' },
  approved:     { label: 'Approved',     color: 'bg-green-100 text-green-700' },
  denied:       { label: 'Denied',       color: 'bg-red-100 text-red-600' },
}

function StatusBadge({ status }: { status: string }) {
  const meta = STATUS_META[status] ?? { label: status, color: 'bg-gray-100 text-gray-600' }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${meta.color}`}>
      {meta.label}
    </span>
  )
}

function StatCard({ label, value, sub }: { label: string; value: number; sub?: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm font-medium text-gray-700 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  )
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string }>
}) {
  const { status, search } = await searchParams

  // Fetch all for stats (fast on SQLite)
  const [allApps, filtered] = await Promise.all([
    prisma.application.findMany({
      include: { parent: true, student: true, eligibility: true, documents: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.application.findMany({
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
      include: { parent: true, student: true, eligibility: true, documents: true },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  const counts = {
    total: allApps.length,
    submitted: allApps.filter((a) => a.status === 'submitted').length,
    under_review: allApps.filter((a) => a.status === 'under_review').length,
    approved: allApps.filter((a) => a.status === 'approved').length,
    priority: allApps.filter((a) => a.eligibility?.hasIEP || a.eligibility?.isMedicaid).length,
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">Applications</h1>
        <p className="text-sm text-gray-500 mt-0.5">All ESA applications in the system</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-3">
        <StatCard label="Total" value={counts.total} />
        <StatCard label="Submitted" value={counts.submitted} sub="awaiting review" />
        <StatCard label="Under Review" value={counts.under_review} />
        <StatCard label="Approved" value={counts.approved} />
        <StatCard label="Priority" value={counts.priority} sub="IEP or Medicaid" />
      </div>

      {/* Filters */}
      <AppFilters currentStatus={status} currentSearch={search} />

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <p className="text-sm font-medium text-gray-700">
            {filtered.length} {filtered.length === 1 ? 'application' : 'applications'}
            {(status && status !== 'all') || search ? ' (filtered)' : ''}
          </p>
        </div>

        {filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-400">
            <p className="text-4xl mb-2">🔍</p>
            <p className="text-sm">No applications match your filters</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left">
                  <th className="px-4 py-2.5 font-semibold text-gray-600 text-xs uppercase tracking-wide">ID</th>
                  <th className="px-4 py-2.5 font-semibold text-gray-600 text-xs uppercase tracking-wide">Applicant</th>
                  <th className="px-4 py-2.5 font-semibold text-gray-600 text-xs uppercase tracking-wide">Child</th>
                  <th className="px-4 py-2.5 font-semibold text-gray-600 text-xs uppercase tracking-wide">Grade</th>
                  <th className="px-4 py-2.5 font-semibold text-gray-600 text-xs uppercase tracking-wide">Priority</th>
                  <th className="px-4 py-2.5 font-semibold text-gray-600 text-xs uppercase tracking-wide">Status</th>
                  <th className="px-4 py-2.5 font-semibold text-gray-600 text-xs uppercase tracking-wide">Docs</th>
                  <th className="px-4 py-2.5 font-semibold text-gray-600 text-xs uppercase tracking-wide">Created</th>
                  <th className="px-4 py-2.5 font-semibold text-gray-600 text-xs uppercase tracking-wide"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((app) => {
                  const isPriority = app.eligibility?.hasIEP || app.eligibility?.isMedicaid
                  const realDocs = app.documents.filter((d) => !d.isMock).length
                  const totalDocs = app.documents.length
                  const created = new Date(app.createdAt).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric', year: 'numeric',
                  })
                  return (
                    <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-gray-400">
                        {app.id.slice(0, 8)}…
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900 truncate max-w-[160px]">
                          {app.parent?.fullName ?? <span className="text-gray-400 italic">No name</span>}
                        </p>
                        <p className="text-xs text-gray-400 truncate max-w-[160px]">{app.email ?? '—'}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900 truncate max-w-[140px]">
                          {app.student?.fullName ?? <span className="text-gray-400 italic">—</span>}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {app.student?.grade ?? '—'}
                      </td>
                      <td className="px-4 py-3">
                        {isPriority ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                            ⭐ Priority
                          </span>
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {totalDocs > 0 ? (
                          <span className={realDocs === totalDocs ? 'text-green-600 font-medium' : 'text-amber-600'}>
                            {realDocs}/{totalDocs}
                          </span>
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                        {created}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/applications/${app.id}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg transition-colors"
                        >
                          View →
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
