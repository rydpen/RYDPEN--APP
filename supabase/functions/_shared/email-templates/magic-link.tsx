/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Text,
  Button,
} from 'npm:@react-email/components@0.0.22'

interface MagicLinkEmailProps {
  siteName: string
  confirmationUrl: string
}

export const MagicLinkEmail = ({
  siteName,
  confirmationUrl,
}: MagicLinkEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Sign in to Rydpen AI</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Rydpen AI</Heading>
        <Text style={subtitle}>CBC-Aligned Grading & Feedback</Text>

        <Text style={text}>Hello,</Text>
        <Text style={text}>
          Click the button below to sign in to your Rydpen AI account. This link expires in 24 hours and can only be used once.
        </Text>

        <Button style={button} href={confirmationUrl}>
          Sign in to Rydpen AI
        </Button>

        <Text style={footerText}>
          If you didn't request this, you can safely ignore this email. Someone may have entered your email address by mistake.
        </Text>

        <Hr style={hr} />

        <Text style={bottomFooter}>
          Rydpen AI · Nairobi, Kenya<br />
          Empowering teachers with CBC-aligned grading
        </Text>
      </Container>
    </Body>
  </Html>
)

export default MagicLinkEmail

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '32px 24px', maxWidth: '480px', margin: '0 auto' }
const h1 = {
  fontSize: '20px',
  fontWeight: '600' as const,
  color: '#111111',
  margin: '0',
}
const subtitle = {
  fontSize: '12px',
  color: '#888888',
  margin: '4px 0 0',
}
const text = {
  fontSize: '15px',
  color: '#333333',
  lineHeight: '1.6',
  margin: '0 0 8px',
}
const button = {
  backgroundColor: '#111111',
  color: '#ffffff',
  fontSize: '14px',
  fontWeight: '500' as const,
  borderRadius: '8px',
  padding: '12px 28px',
  textDecoration: 'none',
  display: 'inline-block' as const,
  marginTop: '20px',
  marginBottom: '28px',
}
const footerText = {
  fontSize: '13px',
  color: '#888888',
  lineHeight: '1.6',
  margin: '0',
}
const hr = {
  border: 'none',
  borderTop: '1px solid #eeeeee',
  margin: '28px 0',
}
const bottomFooter = {
  fontSize: '12px',
  color: '#aaaaaa',
  margin: '0',
  lineHeight: '1.5',
}
