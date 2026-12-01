import { useMemo } from 'react'
import { CheckCircle2, Download, Receipt, Wallet } from 'lucide-react'
import { useLinkedStudent } from '@/hooks/useAuth'
import { useStore, feeStatusOf } from '@/store/useStore'
import { classLabelOf, studentFeeRecords } from '@/store/analytics'
import { FeeBarChart } from '@/components/features/charts'
import {
  Badge,
  EmptyState,
  FEE_TONE,
  PageHeader,
  ProgressBar,
  SectionCard,
  StatCard,
  StatusPill,
} from '@/components/ui/primitives'
import { exportToCsv } from '@/utils/csv'
import { formatDate, formatDateLong, monthKey, monthLabelLong } from '@/utils/date'
import { formatINR } from '@/utils/format'

export default function ParentFees() {
  const student = useLinkedStudent()
  const classes = useStore((s) => s.classes)
  const fees = useStore((s) => s.fees)

  const records = useMemo(
    () => (student ? studentFeeRecords(fees, student.id) : []),
    [fees, student],
  )

  if (!student) return <EmptyState title="No child linked to this account" />

  const current = records.find((r) => r.month === monthKey())
  const totalDue = records.reduce((s, r) => s + r.amountDue, 0)
  const totalPaid = records.reduce((s, r) => s + r.amountPaid, 0)
  const outstanding = Math.max(0, totalDue - totalPaid)

  const allPayments = records
    .flatMap((r) => r.payments.map((p) => ({ ...p, month: r.month })))
    .sort((a, b) => b.date.localeCompare(a.date))

  const chartData = records
    .slice()
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((r) => ({
      label: monthLabelLong(r.month).slice(0, 3),
      collected: r.amountPaid,
      pending: Math.max(0, r.amountDue - r.amountPaid),
    }))

  function handleExport() {
    exportToCsv(
      `${student!.name}-fees.csv`,
      records.map((r) => ({
        Month: monthLabelLong(r.month),
        'Amount Due': r.amountDue,
        'Amount Paid': r.amountPaid,
        Balance: Math.max(0, r.amountDue - r.amountPaid),
        Status: feeStatusOf(r),
        'Due Date': r.dueDate,
      })),
    )
  }

  return (
    <div>
      <PageHeader
        title="Fee Status"
        subtitle={`${student.name} · ${classLabelOf(classes, student.classId)}`}
        actions={
          <button className="btn btn-ghost" onClick={handleExport}>
            <Download size={16} /> Export CSV
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Current Month"
          value={current ? formatINR(current.amountDue) : '—'}
          icon={Wallet}
          tone="royal"
          hint={monthLabelLong(monthKey())}
        />
        <StatCard
          label="Total Paid"
          value={formatINR(totalPaid)}
          icon={CheckCircle2}
          tone="green"
          hint={`Across ${records.length} months`}
        />
        <StatCard
          label="Outstanding"
          value={formatINR(outstanding)}
          icon={Wallet}
          tone={outstanding > 0 ? 'red' : 'green'}
        />
        <StatCard
          label="Status"
          value={current ? feeStatusOf(current).replace(/^\w/, (c) => c.toUpperCase()) : '—'}
          icon={Receipt}
          tone={current ? FEE_TONE[feeStatusOf(current)] : 'slate'}
        />
      </div>

      {current && (
        <div
          className={`mt-5 card card-pad ${
            feeStatusOf(current) === 'paid'
              ? 'border-l-4 border-emerald-500'
              : feeStatusOf(current) === 'overdue'
                ? 'border-l-4 border-red-500'
                : 'border-l-4 border-amber-500'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {monthLabelLong(current.month)} Fee
              </p>
              <p className="mt-1 text-2xl font-extrabold text-navy-900">
                {formatINR(current.amountPaid)}{' '}
                <span className="text-base font-semibold text-slate-400">
                  / {formatINR(current.amountDue)}
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-500">Due date {formatDate(current.dueDate)}</p>
            </div>
            <div className="min-w-[220px] flex-1">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Paid {formatINR(current.amountPaid)}</span>
                <span>
                  Balance {formatINR(Math.max(0, current.amountDue - current.amountPaid))}
                </span>
              </div>
              <ProgressBar
                value={current.amountDue ? (current.amountPaid / current.amountDue) * 100 : 0}
                tone={feeStatusOf(current) === 'paid' ? 'green' : 'yellow'}
              />
              <div className="mt-2 flex justify-end">
                <StatusPill status={feeStatusOf(current)} />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title="Payment History"
          subtitle="Collected vs pending per month"
          icon={Wallet}
          className="xl:col-span-2"
        >
          {chartData.length === 0 ? (
            <EmptyState title="No fee records" />
          ) : (
            <FeeBarChart data={chartData} height={240} />
          )}
        </SectionCard>

        <SectionCard title="Summary" subtitle="Consolidated fee position" icon={Receipt}>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center justify-between">
              <span className="text-slate-500">Total Billed</span>
              <span className="font-semibold text-navy-900">{formatINR(totalDue)}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-slate-500">Total Paid</span>
              <span className="font-semibold text-emerald-600">{formatINR(totalPaid)}</span>
            </li>
            <li className="flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-slate-500">Outstanding</span>
              <span className="font-bold text-red-600">{formatINR(outstanding)}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-slate-500">Months Recorded</span>
              <span className="font-semibold text-navy-900">{records.length}</span>
            </li>
          </ul>
        </SectionCard>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SectionCard title="Monthly Records" subtitle="Fee ledger" icon={Receipt}>
          <div className="table-wrap">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="th">Month</th>
                  <th className="th">Due</th>
                  <th className="th">Paid</th>
                  <th className="th">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="td font-semibold">{monthLabelLong(r.month)}</td>
                    <td className="td">{formatINR(r.amountDue)}</td>
                    <td className="td">{formatINR(r.amountPaid)}</td>
                    <td className="td">
                      <StatusPill status={feeStatusOf(r)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard title="Receipts" subtitle="All payment entries" icon={CheckCircle2}>
          {allPayments.length === 0 ? (
            <EmptyState title="No payments recorded yet" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {allPayments.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-3 first:pt-0">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                    <CheckCircle2 size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-navy-900">
                      {formatINR(p.amount)} · {p.mode}
                    </p>
                    <p className="text-xs text-slate-500">
                      {monthLabelLong(p.month)} · Receipt {p.receiptNo}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-semibold text-slate-600">{formatDate(p.date)}</p>
                    <Badge tone="green">Paid</Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-[11px] text-slate-400">
            Last updated {formatDateLong(new Date())}. For corrections, contact the school office.
          </p>
        </SectionCard>
      </div>
    </div>
  )
}
