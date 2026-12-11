import { getDemoComplaints } from '../src/lib/storage.ts'

const trackingId = (process.argv[2] ?? 'LEO-2026-1001').trim().toUpperCase()
const complaint = getDemoComplaints().find(report => report.trackingId === trackingId)

if (complaint) {
  console.log(`Demo report ${complaint.trackingId}: ${complaint.category} (${complaint.priority})`)
  console.log(complaint.timeline.map(event => event.status).join(' → '))
} else {
  console.error(`No demo report matches ${trackingId}.`)
  process.exitCode = 1
}
