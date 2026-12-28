import { supabase } from "@/integrations/supabase/client";

type LikeKind = "article" | "poll" | "survey";

// Only the hash reaches stored like rows; removing one requires the device secret.
export function likeOwnerToken(): string {
  const key = "sernet_like_owner_v2";
  const saved = localStorage.getItem(key);
  if (saved && /^[0-9a-f]{64}$/.test(saved)) return saved;
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  localStorage.setItem(key, token);
  return token;
}

export async function likeOwnerFingerprint(token: string): Promise<string> {
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token),
  );
  return Array.from(new Uint8Array(hash), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export async function ownedLikeState(kind: LikeKind, target: string) {
  const fingerprint = await likeOwnerFingerprint(likeOwnerToken());
  const { data, error } = await supabase.rpc("get_like_state", {
    _kind: kind,
    _target: target,
    _fp: fingerprint,
  });
  if (error) throw error;
  const state = data as { count?: number; liked?: boolean } | null;
  return { count: state?.count ?? 0, liked: state?.liked === true };
}

export async function setOwnedLike(
  kind: LikeKind,
  target: string,
  liked: boolean,
) {
  const { error } = await supabase.rpc("set_owned_like", {
    _kind: kind,
    _target: target,
    _token: likeOwnerToken(),
    _liked: liked,
  });
  if (error) throw error;
}
