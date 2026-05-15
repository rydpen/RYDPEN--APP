import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Preview, Text, Section, Hr } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "Rydpen"

interface ActivationCodeProps {
  schoolName?: string
  inviterName?: string
  code?: string
  expiresAt?: string
  signupUrl?: string
}

const ActivationCodeEmail = ({ schoolName = 'your school', inviterName, code = '', expiresAt, signupUrl = 'https://rydpen-app.lovable.app/auth' }: ActivationCodeProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`You've been invited to ${schoolName} on Rydpen — your activation code is inside`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={logoBand}><Text style={logoText}>{SITE_NAME}</Text></Section>
        <Heading style={h1}>You're invited to {schoolName} 🎓</Heading>
        <Text style={text}>
          {inviterName ? `${inviterName} has invited you` : 'You have been invited'} to join <strong>{schoolName}</strong> on Rydpen — the AI grading assistant for educators.
        </Text>
        <Text style={text}>Use this activation code during onboarding:</Text>
        <Section style={codeBox}><Text style={codeText}>{code}</Text></Section>
        {expiresAt && <Text style={muted}>Expires {new Date(expiresAt).toLocaleDateString()}</Text>}
        <Section style={{ textAlign: 'center', margin: '24px 0' }}>
          <a href={signupUrl} style={button}>Get started</a>
        </Section>
        <Hr style={hr} />
        <Text style={footer}>
          If you weren't expecting this invitation, you can safely ignore this email.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: ActivationCodeEmail,
  subject: (data: Record<string, any>) => `Your Rydpen activation code for ${data.schoolName || 'your school'}`,
  displayName: 'School activation code',
  previewData: { schoolName: 'Nairobi Academy', inviterName: 'John', code: 'RYDP-AB12-CD34', expiresAt: new Date(Date.now() + 30*24*3600*1000).toISOString(), signupUrl: 'https://rydpen-app.lovable.app/auth' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '0', maxWidth: '560px', margin: '0 auto' }
const logoBand = { backgroundColor: '#1e3a5f', padding: '16px 24px', borderRadius: '8px 8px 0 0' }
const logoText = { color: '#ffffff', fontSize: '18px', fontWeight: 'bold' as const, margin: '0' }
const h1 = { fontSize: '20px', fontWeight: 'bold' as const, color: '#1e3a5f', margin: '24px 24px 8px' }
const text = { fontSize: '14px', color: '#374151', lineHeight: '1.6', margin: '8px 24px' }
const muted = { fontSize: '12px', color: '#6b7280', margin: '4px 24px 16px', textAlign: 'center' as const }
const codeBox = { margin: '16px 24px', padding: '16px', backgroundColor: '#f1f5f9', borderRadius: '10px', textAlign: 'center' as const, border: '1px dashed #cbd5e1' }
const codeText = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '22px', fontWeight: 'bold' as const, color: '#0f172a', letterSpacing: '2px', margin: '0' }
const button = { backgroundColor: '#0f172a', color: '#ffffff', padding: '12px 22px', borderRadius: '10px', textDecoration: 'none', fontSize: '14px', fontWeight: 'bold' as const, display: 'inline-block' }
const hr = { borderColor: '#e5e7eb', margin: '24px' }
const footer = { fontSize: '11px', color: '#9ca3af', margin: '0 24px 24px', lineHeight: '1.5' }