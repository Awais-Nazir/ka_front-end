import { Suspense } from "react";
import { ProtectedRoute } from "@/lib/protected-route";
import { BusinessOnboarding } from "@/components/business/onboarding";
export default function OnboardingPage() {
  return (
    <ProtectedRoute>
      <Suspense fallback={<p role="status">Loading setup...</p>}>
        <BusinessOnboarding />
      </Suspense>
    </ProtectedRoute>
  );
}
