import { createContext, useContext } from "react";

export interface PortalSession {
  userId: string;
  email: string;
  name: string;
  userType: "client" | "partner";
  status: string;
  kycStatus: string;
  phone: string;
  profileId: string;
}

export interface PortalContextValue {
  session: PortalSession | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
}

export const PortalContext = createContext<PortalContextValue>({
  session: null,
  loading: true,
  refreshProfile: async () => {},
});

export const usePortalSession = () => useContext(PortalContext);
