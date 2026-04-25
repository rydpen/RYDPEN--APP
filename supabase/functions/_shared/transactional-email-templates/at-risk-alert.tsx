import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Section, Hr,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "Rydpen"

interface AtRiskAlertProps {
  teacherName?: string
  students?: Array<{ name: string; avgScore: number; trend: string }>
  totalAtRisk?: number
}

const AtRiskAlertEmail = ({ teacherName, students = [], totalAtRisk = 0 }: AtRiskAlertProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`⚠️ ${totalAtRisk} student${totalAtRisk !== 1 ? 's' : ''} need${totalAtRisk === 1 ? 's' : ''} attention — ${SITE_NAME}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={logoBand}>
          <Text style={logoText}>{SITE_NAME}</Text>
        </Section>

        <Heading style={h1}>
          ⚠️ At-Risk Student Alert
        </Heading>

        <Text style={text}>
          {teacherName ? `Hi ${teacherName},` : 'Hi,'}
        </Text>

        <Text style={text}>
          {totalAtRisk} student{totalAtRisk !== 1 ? 's' : ''} in your class {totalAtRisk === 1 ? 'has' : 'have'} been
          flagged as at-risk based on recent grading performance. Here's a summary:
        </Text>

        <Section style={tableContainer}>
          <table style={table}>
            <thead>
              <tr>
                <th style={th}>Student</th>
                <th style={th}>Avg Score</th>
                <th style={th}>Trend</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s, i) => (
                <tr key={i}>
                  <td style={td}>{s.name}</td>
                  <td style={{ ...td, color: s.avgScore < 40 ? '#dc2626' : '#d97706', fontWeight: 'bold' }}>
                    {s.avgScore}/100
                  </td>
                  <td style={{ ...td, color: '#dc2626' }}>{s.trend}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        <Text style={text}>
          We recommend reviewing these students' recent submissions and providing
          targeted support. Early intervention can make a significant difference.
        </Text>

        <Hr style={hr} />

        <Text style={footer}>
          This is an automated alert from {SITE_NAME}. You're receiving this because
          you have at-risk student alerts enabled.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: AtRiskAlertEmail,
  subject: (data: Record<string, any>) =>
    `⚠️ ${data.totalAtRisk || 0} student${(data.totalAtRisk || 0) !== 1 ? 's' : ''} at risk — Rydpen`,
  displayName: 'At-risk student alert',
  previewData: {
    teacherName: 'Sarah',
    totalAtRisk: 2,
    students: [
      { name: 'John K.', avgScore: 38, trend: '↓ -12 pts' },
      { name: 'Amina W.', avgScore: 45, trend: '↓ -8 pts' },
    ],
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '0', maxWidth: '560px', margin: '0 auto' }
const logoBand = { backgroundColor: '#1e3a5f', padding: '16px 24px', borderRadius: '8px 8px 0 0' }
const logoText = { color: '#ffffff', fontSize: '18px', fontWeight: 'bold' as const, margin: '0' }
const h1 = { fontSize: '20px', fontWeight: 'bold' as const, color: '#1e3a5f', margin: '24px 24px 8px' }
const text = { fontSize: '14px', color: '#374151', lineHeight: '1.6', margin: '8px 24px' }
const tableContainer = { margin: '16px 24px' }
const table = { width: '100%', borderCollapse: 'collapse' as const, fontSize: '13px' }
const th = {
  textAlign: 'left' as const, padding: '8px 12px', fontSize: '11px',
  color: '#6b7280', textTransform: 'uppercase' as const, borderBottom: '2px solid #e5e7eb',
  fontWeight: '600' as const,
}
const td = { padding: '8px 12px', borderBottom: '1px solid #f3f4f6', color: '#374151' }
const hr = { borderColor: '#e5e7eb', margin: '24px' }
const footer = { fontSize: '11px', color: '#9ca3af', margin: '0 24px 24px', lineHeight: '1.5' }
