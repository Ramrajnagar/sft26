import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FileText } from 'lucide-react'

interface Note {
  date: Date
  content: string
  author: string
}

const mockNotes: Note[] = [
  { date: new Date('2026-06-28'), content: 'Patient showed improvement in /r/ production. Consistent tongue placement observed in 70% of trials.', author: 'Dr. Smith' },
  { date: new Date('2026-06-21'), content: 'Continued work on /s/ and /sh/ distinction. Recommend home practice with minimal pairs.', author: 'Dr. Smith' },
]

export function ClinicalNotes() {
  const [notes] = useState<Note[]>(mockNotes)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">Clinical Notes</CardTitle>
          <Button variant="outline" size="sm">
            <FileText className="w-4 h-4 mr-1" /> New Note
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {notes.map((note, i) => (
          <div key={i} className="bg-surface-50 rounded-lg p-3 border border-surface-100">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-surface-600">{note.author}</span>
              <span className="text-xs text-surface-400">{note.date.toLocaleDateString()}</span>
            </div>
            <p className="text-sm text-surface-700">{note.content}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
