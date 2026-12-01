import { useMemo, useState } from 'react'
import {
  BadgeIndianRupee,
  CheckCircle2,
  Download,
  IndianRupee,
  Receipt,
  Search,
  Settings2,
  Wallet,
} from 'lucide-react'
import type { FeeRecord } from '@/types'
import { useStore, feeStatusOf } from '@/store/useStore'
import { summarizeFees } from '@/store/analytics'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { Field } from '@/components/ui/form'
import {
  Avatar,
  Badge,
  EmptyState,
  PageHeader,
  ProgressBar,
  SectionCard,
  StatCard,
} from '@/components/ui/primitives'
import { lastMonths, monthLabel, monthLabelLong } from '@/utils/date'
import { formatINR, formatPercent } from '@/utils/format'
import { exportToCsv } from '@/utils/csv'

const STATUS_TONE: Record<string, 'green' | 'yellow' | 'slate' | 'red'> = {
  paid: 'green',
  partial: 'yellow',
  pending: 'slate',
  overdue: 'red',
}

export default function PrincipalFees() {
  const students = useStore((s) => s.students)
  const classes = useStore((s) => s.classes)
  const fees = useStore((s) => s.fees)
  const feeStructure = useStore((s) => s.feeStructure)
  const recordFeePayment = useStore((s) => s.recordFeePayment)
  const setFeeForStandard = useStore((s) => s.setFeeForStandard)
  const addNotification = useStore((s) => s.addNotification)
  const toast = useToast()

  const months = lastMonths(4).reverse()
  const standards = Array.from(new Set(classes.map((c) => c.standard))).sort()

  const [month, setMonth] = useState(months[0])
  const [classFilter, setClassFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [payFor, setPayFor] = useState<FeeRecord | null>(null)
  const [payAmount, setPayAmount] = useState('')
  const [payMode, setPayMode] = useState<'Cash' | 'UPI' | 'Bank Transfer' | 'Cheque'>('UPI')
  const [payNote, setPayNote] = useState('')
  const [structureOpen, setStructureOpen] = useState(false)
  const [structure, setStructure] = useState<Record<number, number>>(feeStructure)

  const studentById = useMemo(
    () => new Map(students.map((s) => [s.id, s])),
    [students],
  )

  const monthFees = useMemo(() => fees.filter((f) => f.month === month), [fees, month])
  const summary = summarizeFees(monthFees)

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return monthFees
      .map((f) => ({ fee: f, student: studentById.get(f.studentId) }))
      .filter((r) => r.student)
      .filter((r) => {
        const student = r.student!
        if (classFilter !== 'all' && student.classId !== classFilter) return false
        if (statusFilter !== 'all' && feeStatusOf(r.fee) !== statusFilter) return false
        if (!q) return true
        return (
          student.name.toLowerCase().includes(q) ||
          student.rollNo.includes(q) ||
          student.parentName.toLowerCase().includes(q)
        )
      })
  }, [monthFees, studentById, classFilter, statusFilter, query])

  const openPayment = (fee: FeeRecord) => {
    setPayFor(fee)
    setPayAmount(String(Math.max(0, fee.amountDue - fee.amountPaid)))
    setPayMode('UPI')
    setPayNote('')
  }

  const submitPayment = () => {
    if (!payFor) return
    const amount = Number(payAmount)
    if (!amount || amount <= 0) {
      toast.push('Enter a valid payment amount.', 'warning')
      return
    }
    const student = studentById.get(payFor.studentId)
    recordFeePayment(payFor.id, amount, payMode, payNote || undefined)
    if (student) {
      addNotification(
        student.parentUserId,
        'fee',
        'Fee Payment Received',
        `Dear Parent, a payment of ${formatINR(amount)} has been recorded for ${student.name} (${monthLabelLong(payFor.month)}). Thank you.`,
      )
    }
    toast.push(`${formatINR(amount)} recorded for ${student?.name ?? 'student'}.`)
    setPayFor(null)
  }

  const saveStructure = () => {
    standards.forEach((std) => {
      const value = structure[std]
      if (value && value !== feeStructure[std]) setFeeForStandard(std, value)
    })
    toast.push('Monthly fee structure updated. Pending dues for this month recalculated.')
    setStructureOpen(false)
  }

  const handleExport = () => {
    exportToCsv(
      `fee-report-${month}`,
      rows.map(({ fee, student }) => ({
        'Student': student!.name,
        'Class': `${student!.classId.slice(0, -1)}-${student!.classId.slice(-1)}`,
        'Roll No': student!.rollNo,
        'Month': month,
        'Amount Due': fee.amountDue,
        'Amount Paid': fee.amountPaid,
        'Balance': Math.max(0, fee.amountDue - fee.amountPaid),
        'Status': feeStatusOf(fee),
        'Parent Contact': student!.parentPhone,
      })),
    )
  }

  return (
    <div>
      <PageHeader
        title="Fee Management"
        subtitle={`Collection status for ${monthLabelLong(month)}`}
        actions={
          <>
            <button onClick={() => setStructureOpen(true)} className="btn-ghost">
              <Settings2 size={16} /> Fee Structure
            </button>
            <button onClick={handleExport} className="btn-ghost">
              <Download size={16} /> Export
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Expected Collection"
          value={formatINR(summary.expected)}
          icon={IndianRupee}
          tone="navy"
          hint={`${summary.total} students billed`}
        />
        <StatCard
          label="Collected"
          value={formatINR(summary.collected)}
          icon={BadgeIndianRupee}
          tone="green"
          hint={`${summary.paidCount} fully paid`}
        />
        <StatCard
          label="Outstanding"
          value={formatINR(summary.pending)}
          icon={Wallet}
          tone="red"
          hint={`${summary.partialCount + summary.pendingCount + summary.overdueCount} pending`}
        />
        <StatCard
          label="Collection Rate"
          value={formatPercent(summary.collectionRate)}
          icon={CheckCircle2}
          tone="teal"
        />
      </div>

      <div className="card card-pad mt-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label">Month</label>
            <select className="input" value={month} onChange={(e) => setMonth(e.target.value)}>
              {months.map((m) => (
                <option key={m} value={m}>
                  {monthLabelLong(m)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Class</label>
            <select
              className="input"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
            >
              <option value="all">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  Class {c.standard}-{c.section}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select
              className="input"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="paid">Paid</option>
              <option value="partial">Partially Paid</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
          <div>
            <label className="label">Search</label>
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                className="input pl-9"
                placeholder="Student or parent name"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-4">
        <SectionCard title="Status Breakdown" icon={Wallet} className="xl:col-span-1">
          <div className="space-y-4">
            <StatusRow label="Paid" value={summary.paidCount} total={summary.total} tone="green" />
            <StatusRow
              label="Partially Paid"
              value={summary.partialCount}
              total={summary.total}
              tone="yellow"
            />
            <StatusRow
              label="Pending"
              value={summary.pendingCount}
              total={summary.total}
              tone="slate"
            />
            <StatusRow
              label="Overdue"
              value={summary.overdueCount}
              total={summary.total}
              tone="red"
            />
          </div>
        </SectionCard>

        <SectionCard
          title={`Fee Register — ${monthLabel(month)}`}
          subtitle={`${rows.length} record(s)`}
          icon={Receipt}
          className="xl:col-span-3"
        >
          {rows.length === 0 ? (
            <EmptyState title="No fee records" message="No records match the selected filters." />
          ) : (
            <div className="table-wrap">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="th">Student</th>
                    <th className="th">Class</th>
                    <th className="th">Due</th>
                    <th className="th">Paid</th>
                    <th className="th">Balance</th>
                    <th className="th">Status</th>
                    <th className="th text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.slice(0, 60).map(({ fee, student }) => {
                    const status = feeStatusOf(fee)
                    const balance = Math.max(0, fee.amountDue - fee.amountPaid)
                    return (
                      <tr key={fee.id} className="hover:bg-slate-50/70">
                        <td className="td">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={student!.name} size={32} />
                            <div>
                              <p className="font-semibold text-navy-900">{student!.name}</p>
                              <p className="text-[11px] text-slate-500">
                                Roll {student!.rollNo} · {student!.parentName}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="td">{student!.classId.slice(0, -1)}-{student!.classId.slice(-1)}</td>
                        <td className="td">{formatINR(fee.amountDue)}</td>
                        <td className="td font-semibold text-emerald-600">
                          {formatINR(fee.amountPaid)}
                        </td>
                        <td className="td font-semibold text-red-600">
                          {balance > 0 ? formatINR(balance) : '—'}
                        </td>
                        <td className="td">
                          <Badge tone={STATUS_TONE[status]}>{status}</Badge>
                        </td>
                        <td className="td text-right">
                          {balance > 0 ? (
                            <button
                              onClick={() => openPayment(fee)}
                              className="btn-primary px-3 py-1.5 text-xs"
                            >
                              Record Payment
                            </button>
                          ) : (
                            <span className="text-xs font-semibold text-emerald-600">
                              Fully Paid
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {rows.length > 60 && (
                <p className="px-4 py-3 text-center text-xs text-slate-400">
                  Showing 60 of {rows.length} records — refine filters or export to CSV.
                </p>
              )}
            </div>
          )}
        </SectionCard>
      </div>

      {/* --------------------------------------------------- payment modal */}
      <Modal
        open={!!payFor}
        onClose={() => setPayFor(null)}
        title="Record Fee Payment"
        subtitle={
          payFor
            ? `${studentById.get(payFor.studentId)?.name} · ${monthLabelLong(payFor.month)}`
            : ''
        }
        footer={
          <>
            <button className="btn-ghost" onClick={() => setPayFor(null)}>
              Cancel
            </button>
            <button className="btn-success" onClick={submitPayment}>
              <CheckCircle2 size={16} /> Confirm Payment
            </button>
          </>
        }
      >
        {payFor && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-4 text-center">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-slate-500">Due</p>
                <p className="text-lg font-bold text-navy-900">{formatINR(payFor.amountDue)}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-slate-500">Paid</p>
                <p className="text-lg font-bold text-emerald-600">{formatINR(payFor.amountPaid)}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-slate-500">Balance</p>
                <p className="text-lg font-bold text-red-600">
                  {formatINR(Math.max(0, payFor.amountDue - payFor.amountPaid))}
                </p>
              </div>
            </div>

            <Field label="Amount Received (₹)">
              <input
                type="number"
                className="input"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                min={1}
                max={payFor.amountDue - payFor.amountPaid}
              />
            </Field>

            <Field label="Payment Mode">
              <div className="flex flex-wrap gap-2">
                {(['Cash', 'UPI', 'Bank Transfer', 'Cheque'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPayMode(m)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      payMode === m
                        ? 'border-royal-500 bg-royal-50 text-royal-700'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Note (optional)">
              <input
                className="input"
                value={payNote}
                onChange={(e) => setPayNote(e.target.value)}
                placeholder="e.g. Balance cleared at counter"
              />
            </Field>

            <p className="rounded-xl border border-royal-100 bg-royal-50 px-3.5 py-2.5 text-xs text-royal-700">
              On confirmation, the outstanding balance updates instantly and a fee receipt
              notification is sent to the parent's notification centre.
            </p>
          </div>
        )}
      </Modal>

      {/* ----------------------------------------------- structure modal */}
      <Modal
        open={structureOpen}
        onClose={() => setStructureOpen(false)}
        title="Monthly Fee Structure"
        subtitle="Applies to the current month's pending dues"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setStructureOpen(false)}>
              Cancel
            </button>
            <button className="btn-primary" onClick={saveStructure}>
              Save Fee Structure
            </button>
          </>
        }
      >
        <div className="space-y-3">
          {standards.map((std) => (
            <div key={std} className="flex items-center gap-4">
              <span className="w-28 text-sm font-semibold text-navy-800">Class {std}</span>
              <div className="relative flex-1">
                <IndianRupee
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="number"
                  className="input pl-8"
                  value={structure[std] ?? 0}
                  onChange={(e) =>
                    setStructure({ ...structure, [std]: Number(e.target.value) })
                  }
                />
              </div>
              <span className="w-24 text-right text-xs text-slate-400">per month</span>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  )
}

function StatusRow({
  label,
  value,
  total,
  tone,
}: {
  label: string
  value: number
  total: number
  tone: string
}) {
  const percent = total ? (value / total) * 100 : 0
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="text-slate-500">{label}</span>
        <span className="font-bold text-navy-900">{value}</span>
      </div>
      <ProgressBar value={percent} tone={tone as never} />
    </div>
  )
}
