import { useMemo, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { useLinkedStudent } from '@/hooks/useAuth'
import { useStore } from '@/store/useStore'
import { classLabelOf } from '@/store/analytics'
import { Badge, EmptyState, PageHeader, SectionCard } from '@/components/ui/primitives'
import { PERIOD_TIMES, WEEK_DAYS, buildTimetable } from '@/data/timetable'
import { WEEKDAY_SHORT } from '@/utils/date'

export default function StudentTimetable() {
  const student = useLinkedStudent()
  const classes = useStore((s) => s.classes)
  const [selectedDay, setSelectedDay] = useState<string>('')
  const [view, setView] = useState<'week' | 'day'>('week')

  const standard = student ? Number(student.classId.slice(0, student.classId.length - 1)) : 6
  const table = useMemo(() => buildTimetable(standard), [standard])

  if (!student) return <EmptyState title="No student profile linked to this account" />

  const todayIndex = new Date().getDay() // 0=Sun
  const todayName = todayIndex === 0 ? '' : WEEK_DAYS[todayIndex - 1]
  const activeDay = selectedDay || todayName || WEEK_DAYS[0]

  return (
    <div>
      <PageHeader
        title="Class Timetable"
        subtitle={`${student.name} · ${classLabelOf(classes, student.classId)} · Session 2026-27`}
        actions={
          <div className="flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              onClick={() => setView('week')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                view === 'week' ? 'bg-navy-800 text-white' : 'text-slate-500'
              }`}
            >
              Weekly
            </button>
            <button
              onClick={() => setView('day')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                view === 'day' ? 'bg-navy-800 text-white' : 'text-slate-500'
              }`}
            >
              Daily
            </button>
          </div>
        }
      />

      {view === 'week' ? (
        <SectionCard title="Weekly Timetable" subtitle="8 periods per day · period 4 is break" icon={CalendarDays}>
          <div className="table-wrap overflow-x-auto">
            <table className="w-full min-w-[860px]">
              <thead className="bg-slate-50">
                <tr>
                  <th className="th sticky left-0 bg-slate-50">Period</th>
                  <th className="th">Time</th>
                  {WEEK_DAYS.map((d) => (
                    <th key={d} className="th">
                      <span className={d === todayName ? 'text-royal-600' : ''}>{d}</span>
                      {d === todayName && (
                        <span className="ml-1 rounded-full bg-royal-100 px-1.5 py-0.5 text-[9px] font-bold text-royal-700">
                          TODAY
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PERIOD_TIMES.map((time, p) => (
                  <tr key={time} className="hover:bg-slate-50/60">
                    <td className="td sticky left-0 bg-white font-semibold text-navy-800">
                      P{p + 1}
                    </td>
                    <td className="td whitespace-nowrap text-xs text-slate-500">{time}</td>
                    {WEEK_DAYS.map((d) => {
                      const subject = table[d]?.[p] ?? null
                      const isBreak = p === 3
                      return (
                        <td key={d} className="td">
                          {isBreak ? (
                            <span className="text-xs font-semibold text-slate-400">Break</span>
                          ) : subject ? (
                            <span className="text-xs font-semibold text-navy-800">{subject}</span>
                          ) : (
                            <span className="text-xs text-slate-300">—</span>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      ) : (
        <SectionCard
          title="Daily Timetable"
          subtitle={`${activeDay} · ${classLabelOf(classes, student.classId)}`}
          icon={CalendarDays}
        >
          <div className="mb-4 flex flex-wrap gap-2">
            {WEEK_DAYS.map((d) => (
              <button
                key={d}
                onClick={() => setSelectedDay(d)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  d === activeDay
                    ? 'bg-royal-600 text-white'
                    : 'bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50'
                }`}
              >
                {WEEKDAY_SHORT[WEEK_DAYS.indexOf(d) + 1]} {d}
              </button>
            ))}
          </div>

          <ul className="space-y-3">
            {PERIOD_TIMES.map((time, p) => {
              const subject = table[activeDay]?.[p] ?? null
              const isBreak = p === 3
              return (
                <li
                  key={time}
                  className={`flex items-center gap-4 rounded-xl border p-3 ${
                    isBreak ? 'border-amber-100 bg-amber-50/50' : 'border-slate-100'
                  }`}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-navy-800 text-xs font-bold text-white">
                    P{p + 1}
                  </span>
                  <span className="w-32 shrink-0 text-xs font-medium text-slate-500">{time}</span>
                  {isBreak ? (
                    <Badge tone="yellow">Lunch Break</Badge>
                  ) : (
                    <span className="text-sm font-semibold text-navy-900">{subject}</span>
                  )}
                </li>
              )
            })}
          </ul>
        </SectionCard>
      )}
    </div>
  )
}
