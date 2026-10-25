import React from 'react'
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Row { label: string; value: string }
interface Props {
  name?: string
  title?: string
  message?: string
  rows?: Row[]
  ctaLabel?: string
  ctaUrl?: string
}

const Email = ({ name, title, message, rows, ctaLabel, ctaUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{title || 'Account update from VietAi'}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>VietAi</Text>
        <Heading style={h1}>{title || 'Account update'}</Heading>
        <Text style={text}>{name ? `Hi ${name},` : 'Hi there,'}</Text>
        {message ? <Text style={text}>{message}</Text> : null}
        {rows && rows.length > 0 ? (
          <Section style={box}>
            {rows.map((r, i) => (
              <Text key={i} style={row}><span style={label}>{r.label}: </span><strong>{r.value}</strong></Text>
            ))}
          </Section>
        ) : null}
        {ctaUrl ? <Button href={ctaUrl} style={button}>{ctaLabel || 'Open your dashboard'}</Button> : null}
        <Hr style={hr} />
        <Text style={footer}>If you didn't make this request, please contact VietAi support right away.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => (d.title ? `${d.title} — VietAi` : 'Account update — VietAi'),
  displayName: 'Account notification',
  previewData: {
    name: 'Jane', title: 'Deposit approved', message: 'Your deposit has been confirmed and added to your balance.',
    rows: [{ label: 'Amount', value: '$500.00' }, { label: 'Fee', value: '$5.00' }],
    ctaLabel: 'View transactions', ctaUrl: 'https://vietai.dev/wallet',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, Helvetica, sans-serif' }
const container = { padding: '28px 24px', maxWidth: '560px' }
const brand = { color: '#2563eb', fontSize: '18px', fontWeight: 700, margin: '0 0 16px' }
const h1 = { color: '#0f172a', fontSize: '22px', margin: '0 0 16px' }
const text = { color: '#334155', fontSize: '15px', lineHeight: '24px', margin: '0 0 12px' }
const box = { backgroundColor: '#f1f5f9', borderRadius: '10px', padding: '12px 16px', margin: '8px 0 20px' }
const row = { color: '#0f172a', fontSize: '14px', margin: '4px 0' }
const label = { color: '#64748b' }
const button = { backgroundColor: '#2563eb', color: '#ffffff', borderRadius: '8px', padding: '12px 20px', fontSize: '14px', fontWeight: 600, textDecoration: 'none' }
const hr = { borderColor: '#e2e8f0', margin: '24px 0 12px' }
const footer = { color: '#94a3b8', fontSize: '12px' }
