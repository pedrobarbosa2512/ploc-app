import { useState } from "react";
import type { Id } from "../../convex/_generated/dataModel";
import { PendingRequestsList } from "./PendingRequestsList";
import { SellerRequestsView } from "./SellerRequestsView";

export function PendingRequestsManager() {
  const [selectedSeller, setSelectedSeller] = useState<{
    id: Id<"users">;
    name: string;
  } | null>(null);

  if (selectedSeller) {
    return (
      <SellerRequestsView
        sellerId={selectedSeller.id}
        sellerName={selectedSeller.name}
        onBack={() => setSelectedSeller(null)}
      />
    );
  }

  return (
    <PendingRequestsList
      onSelectSeller={(sellerId, sellerName) => 
        setSelectedSeller({ id: sellerId, name: sellerName })
      }
    />
  );
}
