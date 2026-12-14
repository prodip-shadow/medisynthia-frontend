import { Suspense } from "react";
import ProfileClient from "./Client";

export const metadata = {
  title: "My Profile",
  description: "Manage your MediSynthia profile and order history.",
  robots: { index: false, follow: false },
};

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600" />
        </div>
      }
    >
      <ProfileClient />
    </Suspense>
  );
}
