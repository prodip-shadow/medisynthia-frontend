import ForgotPasswordClient from "./Client";

export const metadata = {
  title: "Forgot Password",
  description: "Reset your MediSynthia password.",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordClient />;
}
