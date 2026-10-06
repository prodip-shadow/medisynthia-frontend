import ProfileClient from "./Client";

export const metadata = {
  title: "Profile - MediSynthia",
  description: "Manage your MediSynthia profile and order history.",
};

export default function ProfilePage() {
  return <ProfileClient />;
}
