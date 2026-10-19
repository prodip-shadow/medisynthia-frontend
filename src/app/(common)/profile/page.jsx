import { Suspense } from "react";
import ProfileClient from "./Client";

export const metadata = {
  title: "Profile - MediSynthia",
  description: "Manage your MediSynthia profile and order history.",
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
