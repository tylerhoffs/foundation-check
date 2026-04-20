import { Text, Button } from "@react-email/components";
import { EmailShell, Row, buttonPrimary, p } from "./shared";

export type BookingRescheduledProps = {
  customerName: string;
  oldSlotLabel: string;
  newSlotLabel: string;
  inspectorName: string;
  manageUrl: string;
};

export default function BookingRescheduled({
  customerName,
  oldSlotLabel,
  newSlotLabel,
  inspectorName,
  manageUrl,
}: BookingRescheduledProps) {
  return (
    <EmailShell preview={`Inspection moved to ${newSlotLabel}`} title="Your inspection was moved">
      <Text style={p}>Hi {customerName.split(" ")[0]},</Text>
      <Row label="Was" value={oldSlotLabel} />
      <Row label="Now" value={newSlotLabel} />
      <Row label="Inspector" value={inspectorName} />
      <Button href={manageUrl} style={buttonPrimary}>
        Manage your booking
      </Button>
    </EmailShell>
  );
}

BookingRescheduled.PreviewProps = {
  customerName: "Alex Rivera",
  oldSlotLabel: "Tuesday, April 21 at 10:00 AM CT",
  newSlotLabel: "Wednesday, April 22 at 2:00 PM CT",
  inspectorName: "Morgan Blake",
  manageUrl: "https://foundationcheck.example/manage/abc123",
} satisfies BookingRescheduledProps;
