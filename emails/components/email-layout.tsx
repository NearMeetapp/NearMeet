import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

import type { EmailRenderContext } from "@/types/communication.types";

const BRAND = "#6366f1";

export interface EmailLayoutProps {
  preview: string;
  title: string;
  context: EmailRenderContext;
  children: React.ReactNode;
  ctaLabel?: string;
  ctaHref?: string;
}

export function EmailLayout({
  preview,
  title,
  context,
  children,
  ctaLabel = "Join Meeting",
  ctaHref,
}: EmailLayoutProps) {
  const brand = context.brandColor ?? BRAND;
  const joinUrl = ctaHref ?? context.inviteUrl ?? context.meetingUrl;

  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={main}>
        <Container style={container}>
          {context.workspaceLogoUrl && (
            <Img src={context.workspaceLogoUrl} alt="Logo" width="120" style={logo} />
          )}
          <Heading style={{ ...heading, color: brand }}>{title}</Heading>
          {children}
          {joinUrl && ctaLabel && (
            <Section style={btnContainer}>
              <Button style={{ ...button, backgroundColor: brand }} href={joinUrl}>
                {ctaLabel}
              </Button>
            </Section>
          )}
          {joinUrl && (
            <Text style={linkText}>
              Or copy this link:{" "}
              <Link href={joinUrl} style={{ color: brand }}>
                {joinUrl}
              </Link>
            </Text>
          )}
          {context.qrCodeUrl && (
            <Section style={{ textAlign: "center" as const, marginTop: 16 }}>
              <Img src={context.qrCodeUrl} alt="Meeting QR code" width="160" height="160" />
            </Section>
          )}
          <Hr style={hr} />
          <Text style={footer}>
            Hosted by {context.hostName}
            {context.hostWallet ? ` (${context.hostWallet})` : ""}
          </Text>
          {context.scheduledAtLocal && (
            <Text style={footer}>
              {context.scheduledAtLocal} · {context.timezone}
            </Text>
          )}
          {context.securityNotice && <Text style={notice}>{context.securityNotice}</Text>}
          {context.expirationNotice && <Text style={notice}>{context.expirationNotice}</Text>}
          <Text style={footer}>NearMeet — Secure video meetings on NEAR</Text>
        </Container>
      </Body>
    </Html>
  );
}

export function MeetingDetailsBlock({ context }: { context: EmailRenderContext }) {
  return (
    <>
      <Text style={paragraph}>
        <strong>{context.meetingTitle}</strong>
      </Text>
      {context.description && <Text style={paragraph}>{context.description}</Text>}
      <Text style={meta}>
        Code: {context.meetingCode} · Duration: {context.durationMin} min
      </Text>
      {context.password && (
        <Text style={meta}>Meeting password: {context.password}</Text>
      )}
    </>
  );
}

export function RsvpButtons({ context }: { context: EmailRenderContext }) {
  if (!context.rsvpAcceptUrl) return null;
  return (
    <Section style={{ textAlign: "center" as const, margin: "24px 0" }}>
      <Button style={{ ...button, backgroundColor: "#16a34a", marginRight: 8 }} href={context.rsvpAcceptUrl}>
        Accept
      </Button>
      {context.rsvpMaybeUrl && (
        <Button style={{ ...button, backgroundColor: "#ca8a04", marginRight: 8 }} href={context.rsvpMaybeUrl}>
          Maybe
        </Button>
      )}
      {context.rsvpDeclineUrl && (
        <Button style={{ ...button, backgroundColor: "#dc2626" }} href={context.rsvpDeclineUrl}>
          Decline
        </Button>
      )}
    </Section>
  );
}

const main = { backgroundColor: "#f4f4f5", fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif' };
const container = { margin: "0 auto", padding: "32px 24px", maxWidth: "560px", backgroundColor: "#ffffff", borderRadius: "12px" };
const logo = { margin: "0 auto 16px" };
const heading = { fontSize: "24px", fontWeight: "700", lineHeight: "1.3", margin: "0 0 16px" };
const paragraph = { fontSize: "15px", lineHeight: "1.6", color: "#374151", margin: "0 0 12px" };
const meta = { fontSize: "13px", color: "#6b7280", margin: "0 0 8px" };
const btnContainer = { textAlign: "center" as const, margin: "28px 0" };
const button = { borderRadius: "8px", color: "#fff", fontSize: "15px", fontWeight: "600", textDecoration: "none", padding: "12px 24px" };
const linkText = { fontSize: "13px", color: "#6b7280", wordBreak: "break-all" as const };
const hr = { borderColor: "#e5e7eb", margin: "24px 0" };
const footer = { fontSize: "12px", color: "#9ca3af", margin: "4px 0" };
const notice = { fontSize: "12px", color: "#b45309", margin: "8px 0" };
