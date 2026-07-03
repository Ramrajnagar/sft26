import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface ChartProps {
  title: string
  data: any[]
  type?: 'line' | 'bar' | 'area' | 'radar'
  dataKey?: string
  dataKeys?: string[]
  xKey?: string
  height?: number
}

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6']

const pct = (v: number) => `${Math.round(v * 100)}%`
const formatter = (value: any) => [pct(Number(value)), undefined]

export function ProgressChart({ title, data, type = 'line', dataKey = 'value', dataKeys, xKey = 'name', height = 300 }: ChartProps) {
  const renderChart = () => {
    switch (type) {
      case 'bar':
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey={xKey} tick={{ fontSize: 12 }} stroke="#94a3b8" />
            <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" domain={[0, 1]} tickFormatter={pct} />
            <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} formatter={formatter} />
            {dataKeys
              ? dataKeys.map((k, i) => <Bar key={k} dataKey={k} fill={COLORS[i % COLORS.length]} radius={[4, 4, 0, 0]} />)
              : <Bar dataKey={dataKey} fill="#3b82f6" radius={[4, 4, 0, 0]} />}
          </BarChart>
        )

      case 'area':
        return (
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey={xKey} tick={{ fontSize: 12 }} stroke="#94a3b8" />
            <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" domain={[0, 1]} tickFormatter={pct} />
            <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} formatter={formatter} />
            <defs>
              <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey={dataKey} stroke="#3b82f6" fill="url(#colorArea)" strokeWidth={2} />
          </AreaChart>
        )

      case 'radar':
        return (
          <RadarChart data={data}>
            <PolarGrid stroke="#e2e8f0" />
            <PolarAngleAxis dataKey={xKey} tick={{ fontSize: 11 }} />
            <PolarRadiusAxis angle={30} domain={[0, 1]} tickFormatter={pct} />
            {dataKeys
              ? dataKeys.map((k, i) => (
                  <Radar key={k} name={k} dataKey={k} stroke={COLORS[i % COLORS.length]} fill={COLORS[i % COLORS.length]} fillOpacity={0.2} />
                ))
              : <Radar name="Score" dataKey={dataKey} stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />}
            <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
          </RadarChart>
        )

      default:
        return (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey={xKey} tick={{ fontSize: 12 }} stroke="#94a3b8" />
            <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" domain={[0, 1]} tickFormatter={pct} />
            <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} formatter={formatter} />
            {dataKeys
              ? dataKeys.map((k, i) => (
                  <Line key={k} type="monotone" dataKey={k} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                ))
              : <Line type="monotone" dataKey={dataKey} stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />}
          </LineChart>
        )
    }
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          {renderChart()}
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
