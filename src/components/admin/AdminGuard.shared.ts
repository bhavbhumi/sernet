import { createContext, useContext } from "react";

export interface AdminSession {
  userId: string;
  email: string;
  name: string;
  role: "super_admin" | "admin" | "editor";
  department: string | null;
  /** null = full access (super_admin), string[] = specific modules */
  allowedModules: string[] | null;
}

export interface AdminContextValue {
  session: AdminSession | null;
  loading: boolean;
}

export const AdminContext = createContext<AdminContextValue>({
  session: null,
  loading: true,
});

export const useAdminSession = () => useContext(AdminContext);
