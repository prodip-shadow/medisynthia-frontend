import LoginClient from "./Client";

export const metadata = {
  title: "Login",
  description: "Login to your MediSynthia account.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return <LoginClient />;
}
