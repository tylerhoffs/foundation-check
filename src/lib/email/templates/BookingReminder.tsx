import { Text } from "@react-email/components";
import { EmailShell, Row, p } from "./shared";

export type BookingReminderProps = {
  customerName: string;
  slotLabel: string;
  address: string;
  inspectorName: string;
  manageUrl: string;
};

export default function BookingReminder({
  customerName,
  slotLabel,
  address,
  inspectorName,
  manageUrl,
}: BookingReminderProps) {
  return (
    <EmailShell
      preview={`Reminder: foundation inspection tomorrow (${slotLabel})`}
      title="See you tomorrow"
    >
      <Text style={p}>Hi {customerName.split(" ")[0]},</Text>
      <Text style={p}>This is a friendly reminder of your inspection tomorrow.</Text>
      <Row label="When" value={slotLabel} />
      <Row label="Where" value={address} />
      <Row label="Inspector" value={inspectorName} />
      <Text style={p}>
        Need to make a change? The window to reschedule online has closed, but you can still{" "}
        <a href={manageUrl}>view your booking</a> or call us directly at{" "}
        {process.env.BUSINESS_PHONE ?? ""}.
      </Text>
    </EmailShell>
  );
}

BookingReminder.PreviewProps = {
  customerName: "Alex Rivera",
  slotLabel: "Tuesday, April 21 at 10:00 AM CT",
  address: "1234 Shoal Creek Blvd, Austin, TX 78756",
  inspectorName: "Morgan Blake",
  manageUrl: "https://foundationcheck.example/manage/abc123",
} satisfies BookingReminderProps;
