import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useStore } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [
    { title: "Profile Settings — VIET AI" },
    { name: "description", content: "Manage your VIET AI account, security and preferences." },
    { property: "og:title", content: "Profile — VIET AI" },
    { property: "og:description", content: "Manage your VIET AI profile." },
  ]}),
  component: Page,
});

function Page() {
  const user = useStore((s) => s.currentUser())!;
  const updateProfile = useStore((s) => s.updateProfile);
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [twoFA, setTwoFA] = useState(user.twoFA);
  return (
    <div className="space-y-6 max-w-2xl">
      <div><h1 className="font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Profile Settings</h1><p className="text-sm text-muted-foreground">Update your personal details and security.</p></div>
      <Card className="glass-card p-6 space-y-4">
        <div><Label>Full Name</Label><Input value={fullName} onChange={(e) => setFullName(e.target.value)} /></div>
        <div><Label>Email</Label><Input value={user.email} disabled /></div>
        <div><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        <label className="flex items-center justify-between rounded-lg border border-border/60 p-3"><div><div className="font-medium">Two-Factor Authentication</div><div className="text-xs text-muted-foreground">Adds an extra layer of security</div></div><Switch checked={twoFA} onCheckedChange={setTwoFA} /></label>
        <Button className="gradient-primary text-primary-foreground" onClick={() => { updateProfile({ fullName, phone, twoFA }); toast.success("Profile updated"); }}>Save Changes</Button>
      </Card>
    </div>
  );
}