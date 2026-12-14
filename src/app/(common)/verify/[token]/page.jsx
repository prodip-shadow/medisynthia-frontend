import EmailVerifyClient from "./Client";

export const metadata = {
  title: "Verify Email",
  description: "Verify your email address for MediSynthia.",
  robots: { index: false, follow: false },
};

export default function EmailVerifyPage() {
  return <EmailVerifyClient />;
}
