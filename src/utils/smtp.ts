import nodemailer from 'nodemailer'
import type { SendMailOptions } from 'nodemailer'

export interface SmtpMessage {
  to: string | string[]
  subject: string
  text: string
  html?: string
  replyTo?: string
}

function cleanEnvValue(value: string | undefined): string {
  return (value || '').trim().replace(/^['"]|['"]$/g, '')
}

function getSmtpHost(): string {
  const configured = cleanEnvValue(process.env.SMTP_HOST)
  if (!configured) return ''

  // Accept the host URL as supplied in setup notes, but pass only its hostname to SMTP.
  if (/^[a-z][a-z\d+.-]*:\/\//i.test(configured)) {
    try {
      return new URL(configured).hostname
    } catch {
      return ''
    }
  }

  return configured.includes('/') || /[\r\n]/.test(configured) ? '' : configured
}

function getSmtpConfig() {
  const host = getSmtpHost()
  const port = Number(cleanEnvValue(process.env.SMTP_PORT) || 587)
  const user = cleanEnvValue(process.env.SMTP_USER)
  const pass = cleanEnvValue(process.env.SMTP_PASS)
  const from = cleanEnvValue(process.env.SMTP_FROM) || user

  if (!host || !Number.isInteger(port) || port < 1 || port > 65535 || !user || !pass || !from) return null
  return { host, port, user, pass, from }
}

export function isSmtpConfigured(): boolean {
  return getSmtpConfig() !== null
}

export async function sendSmtpMail(message: SmtpMessage) {
  const config = getSmtpConfig()
  if (!config) throw new Error('SMTP is not fully configured on this server.')

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    requireTLS: config.port !== 465,
    auth: { user: config.user, pass: config.pass },
    tls: { minVersion: 'TLSv1.2' },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  })

  const options: SendMailOptions = {
    from: config.from,
    to: message.to,
    subject: message.subject,
    text: message.text,
    ...(message.html ? { html: message.html } : {}),
    ...(message.replyTo ? { replyTo: message.replyTo } : {}),
  }
  try {
    return await transporter.sendMail(options)
  } finally {
    transporter.close()
  }
}
