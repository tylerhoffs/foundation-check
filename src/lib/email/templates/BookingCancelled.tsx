import { Text, Button } from "@react-email/components";
import { EmailShell, Row, buttonPrimary, p } from "./shared";

export type BookingCancelledProps = {
  customerName: string;
  slotLabel: string;
  rebookUrl: string;
};

export default function BookingCancelled({ customerName, slotLabel, rebookUrl }: BookingCancelledProps) {
  return (
    <EmailShell preview="Your inspection has been cancelled" title="Booking cancelled">
      <Text style={p}>Hi {customerName.split(" ")[0]},</Text>
      <Text style={p}>We&rsquo;ve cancelled your inspection. No charge.</Text>
      <Row label="Cancelled slot" value={slotLabel} />
      <Button href={rebookUrl} style={buttonPrimary}>
        Book another time
      </Button>
    </EmailShell>
  );
}

BookingCancelled.PreviewProps = {
  customerName: "Alex Rivera",
  slotLabel: "Tuesday, April 21 at 10:00 AM CT",
  rebookUrl: "https://foundationcheck.example",
} satisfies BookingCancelledProps;
