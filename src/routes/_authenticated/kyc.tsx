import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import { toast } from "sonner";
import { ShieldCheck, Upload, Fingerprint, CheckCircle2, AlertCircle, Camera, IdCard } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/kyc")({
  head: () => ({ meta: [
    { title: "KYC Verification — VIET AI" },
    { name: "description", content: "Verify your identity to unlock higher limits and withdrawals on VIET AI." },
    { property: "og:title", content: "KYC Verification — VIET AI" },
    { property: "og:description", content: "Verify your identity to unlock higher limits and withdrawals on VIET AI." },
  ]}),
  component: Page,
});

function Page() {
  const user = useStore((s) => s.currentUser())!;
  const kyc = useStore((s) => s.kyc[user.id]);
  const submitKyc = useStore((s) => s.submitKyc);
  const [form, setForm] = useState({
    firstName: user.fullName.split(" ")[0] ?? "",
    lastName: user.fullName.split(" ").slice(1).join(" ") ?? "",
    phone: user.phone ?? "",
    address: "",
    idFront: "",
    idBack: "",
    selfie: "",
  });

  const status = kyc?.status ?? "none";
  const statusMeta: Record<string, { label: string; color: string; icon: any }> = {
    none: { label: "Not started", color: "bg-muted text-muted-foreground", icon: Fingerprint },
    pending: { label: "Pending review", color: "bg-warning/20 text-warning", icon: AlertCircle },
    verified: { label: "Verified", color: "bg-success/20 text-success", icon: CheckCircle2 },
    declined: { label: "Declined — resubmit", color: "bg-destructive/20 text-destructive", icon: AlertCircle },
  };
  const meta = statusMeta[status];
  const Icon = meta.icon;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim() || !form.phone.trim() || !form.address.trim() || !form.idFront || !form.selfie) {
      toast.error("Please fill all required fields and upload documents.");
      return;
    }
    submitKyc({
      firstName: form.firstName,
      lastName: form.lastName,
      email: user.email,
      phone: form.phone,
      address: form.address,
      idImage: form.idFront,
      selfie: form.selfie,
    });
    toast.success("KYC documents submitted for review.");
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Identity Verification</h1>
        <p className="text-sm text-muted-foreground">Complete KYC to unlock higher limits, withdrawals, and premium features.</p>
      </div>

      <Card className="glass-card p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${meta.color}`}>
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <div className="text-sm text-muted-foreground">Current status</div>
            <div className="font-semibold">{meta.label}</div>
          </div>
        </div>
        <Badge className={meta.color}>{status.toUpperCase()}</Badge>
      </Card>

      {status === "verified" ? (
        <Card className="glass-card p-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
          <div className="mt-4 font-[Space_Grotesk] text-xl font-bold">You are fully verified</div>
          <p className="mt-1 text-sm text-muted-foreground">All withdrawal and trading limits are unlocked.</p>
        </Card>
      ) : (
        <form onSubmit={handleSubmit}>
          <Card className="glass-card p-6 space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div><Label>First Name</Label><Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required /></div>
              <div><Label>Last Name</Label><Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required /></div>
            </div>
            <div><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></div>
            <div><Label>Residential Address</Label><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Street, City, Country" required /></div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><IdCard className="h-4 w-4" /> ID Front</Label>
                <Input type="file" accept="image/*" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setForm({ ...form, idFront: `id-front-${file.name}` });
                }} />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><IdCard className="h-4 w-4" /> ID Back</Label>
                <Input type="file" accept="image/*" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setForm({ ...form, idBack: `id-back-${file.name}` });
                }} />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><Camera className="h-4 w-4" /> Selfie</Label>
                <Input type="file" accept="image/*" capture="user" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setForm({ ...form, selfie: `selfie-${file.name}` });
                }} />
              </div>
            </div>

            {status === "declined" && kyc?.autoNote && (
              <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                <strong>Reason for decline:</strong> {kyc.autoNote}
              </div>
            )}

            <Button type="submit" className="w-full gradient-primary text-primary-foreground">
              <Upload className="mr-1.5 h-4 w-4" /> Submit KYC Documents
            </Button>
            <p className="text-xs text-muted-foreground">Documents are reviewed within 24 hours. Only PNG, JPG and PDF files are accepted.</p>
          </Card>
        </form>
      )}
    </div>
  );
}
