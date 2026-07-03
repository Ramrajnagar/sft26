import { motion } from 'framer-motion'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Card, CardContent } from '@/components/ui/card'
import type { Patient } from '@/types'
import { Calendar, Activity } from 'lucide-react'

const riskColors = {
  low: { badge: 'success' as const, bar: 'success' as const },
  medium: { badge: 'warning' as const, bar: 'warning' as const },
  high: { badge: 'danger' as const, bar: 'default' as const },
}

interface PatientCardProps {
  patient: Patient
  weeklyAccuracy: number
  onClick?: () => void
}

export function PatientCard({ patient, weeklyAccuracy, onClick }: PatientCardProps) {
  const colors = riskColors[patient.riskLevel]

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        className="cursor-pointer hover:shadow-md transition-all duration-200"
        onClick={onClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
        aria-label={`Patient ${patient.name}`}
      >
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <Avatar name={patient.name} size="md" />
              <div>
                <p className="font-semibold text-surface-900">{patient.name}</p>
                <p className="text-xs text-surface-500">Age {patient.age}</p>
              </div>
            </div>
            <Badge variant={colors.badge}>
              {patient.riskLevel} risk
            </Badge>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-surface-500 flex items-center gap-1">
                <Activity className="w-3.5 h-3.5" /> Weekly
              </span>
              <span className="font-medium">{Math.round(weeklyAccuracy * 100)}%</span>
            </div>
            <Progress value={weeklyAccuracy * 100} max={100} variant={colors.bar} />
            <div className="flex items-center justify-between text-sm">
              <span className="text-surface-500 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Phonemes
              </span>
              <span className="text-xs text-surface-500">
                /{patient.targetPhonemes.join('/, /')}/
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
