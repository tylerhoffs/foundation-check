import { Button, Text } from "@react-email/components";
import { EmailShell, Row, buttonPrimary, p } from "./shared";

export type BookingConfirmationProps = {
  customerName: string;
  slotLabel: string;
  address: string;
  inspectorName: string;
  manageUrl: string;
};

export default function BookingConfirmation({
  customerName,
  slotLabel,
  address,
  inspectorName,
  manageUrl,
}: BookingConfirmationProps) {
  return (
    <EmailShell
      preview={`Your foundation inspection is booked for ${slotLabel}`}
      title="Your inspection is confirmed"
    >
      <Text style={p}>Hi {customerName.split(" ")[0]},</Text>
      <Text style={p}>
        Thanks for booking with us. Your foundation inspection is confirmed with the details below.
      </Text>
      <Row label="When" value={slotLabel} />
      <Row label="Where" value={address} />
      <Row label="Inspector" value={inspectorName} />
      <Button href={manageUrl} style={buttonPrimary}>
        Manage your booking
      </Button>
      <Text style={p}>
        You can reschedule or cancel from that link up to 24 hours before your slot.
      </Text>
    </EmailShell>
  );
}

BookingConfirmation.PreviewProps = {
  customerName: "Alex Rivera",
  slotLabel: "Tuesday, April 21 at 10:00 AM CT",
  address: "1234 Shoal Creek Blvd, Austin, TX 78756",
  inspectorName: "Morgan Blake",
  manageUrl: "https://foundationcheck.example/manage/abc123",
} satisfies BookingConfirmationProps;
