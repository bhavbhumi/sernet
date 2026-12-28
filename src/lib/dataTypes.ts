import type { Database, Json } from "@/integrations/supabase/types";

/** Shared aliases for generated data shapes; never duplicate the stored schema. */
type Records = Database["public"]["Tables"] & Database["public"]["Views"];
export type Row<T extends keyof Records> = Records[T]["Row"];
export type Insert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];
export type Update<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];
export type JsonValue = Json;
export function jsonValue(value: unknown): Json {
  return JSON.parse(JSON.stringify(value)) as Json;
}
export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
