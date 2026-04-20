import { Button, Text } from "@react-email/components";
import { EmailShell, Row, buttonPrimary, p } from "./shared";

export type InvoiceSentProps = {
  customerName: string;
  slotLabel: string;
  invoiceUrl: string;
  inspectorName: string;
};

export default function InvoiceSent({
  customerName,
  slotLabel,
  invoiceUrl,
  inspectorName,
}: InvoiceSentProps) {
  return (
    <EmailShell
      preview="Your foundation inspection is complete — invoice attached"
      title="Inspection complete"
    >
      <Text style={p}>Hi {customerName.split(" ")[0]},</Text>
      <Text style={p}>
        Thanks for trusting us with your foundation inspection. {inspectorName.split(" ")[0]}{" "}
        completed the inspection {slotLabel}. Your invoice is below.
      </Text>
      <Row label="Inspection" value={slotLabel} />
      <Button href={invoiceUrl} style={buttonPrimary}>
        View &amp; pay invoice
      </Button>
      <Text style={p}>
        Questions about findings? Just reply to this email and we&rsquo;ll connect you with your inspector.
      </Text>
    </EmailShell>
  );
}

InvoiceSent.PreviewProps = {
  customerName: "Alex Rivera",
  slotLabel: "on April 21 at 10:00 AM CT",
  invoiceUrl: "https://invoice.stripe.com/abc",
  inspectorName: "Morgan Blake",
} satisfies InvoiceSentProps;
