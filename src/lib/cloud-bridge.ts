/**
 * Thin indirection layer so the zustand store can mirror writes to Lovable Cloud
 * without importing the cloud module (which imports the store).
 */
export type CloudMirror = {
  settleTx?: (id: string, approve: boolean) => void;
  adjustBalance?: (userId: string, delta: number, note: string) => void;
  setUserFlags?: (userId: string, flags: { suspended?: boolean; verified?: boolean }) => void;
  saveProfile?: (data: { fullName?: string; phone?: string; avatarUrl?: string; twoFA?: boolean }) => void;
};

export const cloudMirror: CloudMirror = {};

export const isCloudId = (id: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
