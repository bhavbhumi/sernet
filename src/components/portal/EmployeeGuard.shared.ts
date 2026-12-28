import { createContext, useContext } from "react";

export interface EmployeeSession {
  userId: string;
  email: string;
  employeeId: string;
  fullName: string;
  department: string;
  designation: string;
  employeeCode: string | null;
  photoUrl: string | null;
  dateOfJoining: string | null;
  /** Whether this user also has admin access */
  hasAdminAccess: boolean;
}

export interface EmployeeContextValue {
  session: EmployeeSession | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
}

export const EmployeeContext = createContext<EmployeeContextValue>({
  session: null,
  loading: true,
  refreshProfile: async () => {},
});

export const useEmployeeSession = () => useContext(EmployeeContext);
