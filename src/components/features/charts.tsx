import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const AXIS = { fontSize: 11, fill: '#64748b' }

export function AttendanceAreaChart({
  data,
  height = 260,
  color = '#2544eb',
}: {
  data: { label: string; percent: number }[]
  height?: number
  color?: string
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id={`fill-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
        <XAxis dataKey="label" tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 100]} tick={AXIS} axisLine={false} tickLine={false} width={40} unit="%" />
        <Tooltip formatter={(v: number) => [`${v}%`, 'Attendance']} />
        <Area
          type="monotone"
          dataKey="percent"
          stroke={color}
          strokeWidth={2.5}
          fill={`url(#fill-${color.replace('#', '')})`}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function PresentAbsentDonut({
  present,
  absent,
  late = 0,
  height = 240,
}: {
  present: number
  absent: number
  late?: number
  height?: number
}) {
  const data = [
    { name: 'Present', value: present, color: '#10b981' },
    { name: 'Late', value: late, color: '#f59e0b' },
    { name: 'Absent', value: absent, color: '#ef4444' },
  ].filter((d) => d.value > 0)

  const total = present + absent + late

  return (
    <div className="relative" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data.length ? data : [{ name: 'No data', value: 1, color: '#e2e8f0' }]}
            dataKey="value"
            innerRadius="62%"
            outerRadius="88%"
            paddingAngle={2}
            strokeWidth={0}
          >
            {(data.length ? data : [{ name: 'No data', value: 1, color: '#e2e8f0' }]).map(
              (entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ),
            )}
          </Pie>
          <Tooltip />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            wrapperStyle={{ fontSize: 12, color: '#475569' }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-8">
        <span className="text-2xl font-extrabold text-navy-900">{total}</span>
        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Students
        </span>
      </div>
    </div>
  )
}

export function SubjectBarChart({
  data,
  height = 260,
  color = '#2544eb',
}: {
  data: { subject: string; percent: number }[]
  height?: number
  color?: string
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
        <XAxis dataKey="subject" tick={AXIS} axisLine={false} tickLine={false} interval={0} />
        <YAxis domain={[0, 100]} tick={AXIS} axisLine={false} tickLine={false} width={40} unit="%" />
        <Tooltip formatter={(v: number) => [`${v}%`, 'Average']} />
        <Bar dataKey="percent" fill={color} radius={[8, 8, 0, 0]} maxBarSize={44} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function MultiLineTrend({
  data,
  series,
  height = 280,
}: {
  data: Record<string, string | number>[]
  series: { key: string; name: string; color: string }[]
  height?: number
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
        <XAxis dataKey="label" tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} width={40} />
        <Tooltip />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        {series.map((s) => (
          <Line
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stroke={s.color}
            strokeWidth={2.5}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}

export function FeeBarChart({
  data,
  height = 260,
}: {
  data: { label: string; collected: number; pending: number }[]
  height?: number
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
        <XAxis dataKey="label" tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} width={60} />
        <Tooltip formatter={(v: number) => `₹${v.toLocaleString('en-IN')}`} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="collected" name="Collected" fill="#10b981" radius={[8, 8, 0, 0]} maxBarSize={36} />
        <Bar dataKey="pending" name="Pending" fill="#f43f5e" radius={[8, 8, 0, 0]} maxBarSize={36} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function ClassAttendanceBar({
  data,
  height = 280,
}: {
  data: { label: string; percent: number }[]
  height?: number
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
        <XAxis dataKey="label" tick={AXIS} axisLine={false} tickLine={false} interval={0} angle={-25} textAnchor="end" height={50} />
        <YAxis domain={[0, 100]} tick={AXIS} axisLine={false} tickLine={false} width={40} unit="%" />
        <Tooltip formatter={(v: number) => [`${v}%`, 'Attendance']} />
        <Bar dataKey="percent" radius={[8, 8, 0, 0]} maxBarSize={40}>
          {data.map((entry) => (
            <Cell
              key={entry.label}
              fill={entry.percent >= 90 ? '#10b981' : entry.percent >= 75 ? '#2544eb' : '#ef4444'}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
