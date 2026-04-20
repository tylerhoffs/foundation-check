import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
  Hr,
  Link,
} from "@react-email/components";
import type { ReactNode } from "react";
import { getAppUrl } from "@/lib/env";

export function EmailShell({
  preview,
  title,
  children,
}: {
  preview: string;
  title: string;
  children: ReactNode;
}) {
  const business = process.env.BUSINESS_NAME ?? "Foundation Check";
  const appUrl = getAppUrl();
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Text style={brand}>{business.toUpperCase()}</Text>
          <Heading style={h1}>{title}</Heading>
          {children}
          <Hr style={hr} />
          <Text style={footer}>
            {business} &middot; Texas foundation inspections
            <br />
            <Link href={appUrl} style={link}>
              {appUrl}
            </Link>
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export function Row({ label, value }: { label: string; value: string }) {
  return (
    <Section style={rowSection}>
      <Text style={rowLabel}>{label}</Text>
      <Text style={rowValue}>{value}</Text>
    </Section>
  );
}

const body = { backgroundColor: "#f8f5f0", fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif' };
const container = { backgroundColor: "#ffffff", margin: "32px auto", padding: "40px 32px", borderRadius: "14px", maxWidth: "560px", border: "1px solid #e8e1d6" };
const brand = { fontSize: "11px", letterSpacing: "0.15em", color: "#b8431f", fontWeight: 600, margin: "0 0 8px" };
const h1 = { fontSize: "22px", color: "#1a1410", margin: "0 0 20px", lineHeight: "1.25" };
const hr = { borderColor: "#e8e1d6", margin: "28px 0 16px" };
const footer = { fontSize: "12px", color: "#8a7e72", lineHeight: "1.5" };
const link = { color: "#b8431f" };
const rowSection = { margin: "0 0 12px" };
const rowLabel = { fontSize: "12px", textTransform: "uppercase" as const, letterSpacing: "0.05em", color: "#8a7e72", margin: "0 0 2px" };
const rowValue = { fontSize: "15px", color: "#1a1410", margin: 0 };

export const buttonPrimary = {
  display: "inline-block",
  backgroundColor: "#b8431f",
  color: "#ffffff",
  padding: "12px 22px",
  borderRadius: "8px",
  fontWeight: 600,
  fontSize: "14px",
  textDecoration: "none",
  margin: "16px 0",
};

export const p = { fontSize: "15px", color: "#1a1410", lineHeight: "1.55", margin: "0 0 12px" };
