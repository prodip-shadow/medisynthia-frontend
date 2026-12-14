import ResendVerificationClient from "./Client";

export const metadata = {
  title: "Resend Verification",
  description: "Resend email verification link for MediSynthia.",
  robots: { index: false, follow: false },
};

export default function ResendVerificationPage() {
  return <ResendVerificationClient />;
}
