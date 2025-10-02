import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { MasterDashboard } from "./MasterDashboard";
import { SellerDashboard } from "./SellerDashboard";

export function Dashboard() {
  const userProfile = useQuery(api.userProfiles.getMyProfile);

  if (!userProfile) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  // Renderizar dashboard baseado no role
  if (userProfile.role === "MASTER") {
    return <MasterDashboard />;
  }

  return <SellerDashboard />;
}
