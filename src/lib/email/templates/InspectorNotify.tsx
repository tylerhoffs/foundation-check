import { Button, Text } from "@react-email/components";
import { EmailShell, Row, buttonPrimary, p } from "./shared";

export type InspectorNotifyProps = {
  inspectorName: string;
  customerName: string;
  customerPhone: string;
  slotLabel: string;
  address: string;
  bookingUrl: string;
};

export default function InspectorNotify({
  inspectorName,
  customerName,
  customerPhone,
  slotLabel,
  address,
  bookingUrl,
}: InspectorNotifyProps) {
  return (
    <EmailShell
      preview={`New inspection: ${slotLabel}`}
      title="New inspection booked"
    >
      <Text style={p}>Hi {inspectorName.split(" ")[0]},</Text>
      <Text style={p}>You&rsquo;ve been assigned a new inspection.</Text>
      <Row label="When" value={slotLabel} />
      <Row label="Customer" value={`${customerName} · ${customerPhone}`} />
      <Row label="Address" value={address} />
      <Button href={bookingUrl} style={buttonPrimary}>
        Open in dashboard
      </Button>
    </EmailShell>
  );
}

InspectorNotify.PreviewProps = {
  inspectorName: "Morgan Blake",
  customerName: "Alex Rivera",
  customerPhone: "(512) 555-0144",
  slotLabel: "Tuesday, April 21 at 10:00 AM CT",
  address: "1234 Shoal Creek Blvd, Austin, TX 78756",
  bookingUrl: "https://foundationcheck.example/dashboard/bookings/42",
} satisfies InspectorNotifyProps;
