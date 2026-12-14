import RegisterClient from "./Client";

export const metadata = {
  title: "Create Account",
  description: "Create a new MediSynthia account.",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return <RegisterClient />;
}
