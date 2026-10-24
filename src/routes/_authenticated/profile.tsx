import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useStore } from "@/lib/store";
import { toast } from "sonner";
import { Camera } from "lucide-react";
import { CurrencyPreference } from "@/components/currency-preference";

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
  const setAvatar = useStore((s) => s.setAvatar);
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [twoFA, setTwoFA] = useState(user.twoFA);
  const fileRef = useRef<HTMLInputElement>(null);

  const onPick = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Choose an image file"); return; }
    if (file.size > 2_000_000) { toast.error("Image must be under 2MB"); return; }
    const reader = new FileReader();
    reader.onload = () => { setAvatar(String(reader.result)); toast.success("Profile photo updated"); };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div><h1 className="font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Profile Settings</h1><p className="text-sm text-muted-foreground">Update your personal details and security.</p></div>

      <Card className="glass-card flex flex-wrap items-center gap-5 p-6">
        <div className="relative">
          <Avatar className="h-20 w-20 border-2 border-primary/30">
            {user.avatar ? <AvatarImage src={user.avatar} alt={`${user.fullName} profile photo`} /> : null}
            <AvatarFallback className="text-lg font-bold">{user.fullName.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <button
            type="button"
            aria-label="Change profile photo"
            onClick={() => fileRef.current?.click()}
            className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full gradient-primary text-primary-foreground shadow-lg"
          >
            <Camera className="h-4 w-4" />
          </button>
        </div>
        <div>
          <div className="font-semibold">{user.fullName}</div>
          <div className="text-xs text-muted-foreground">{user.email}</div>
          <Button size="sm" variant="outline" className="mt-2" onClick={() => fileRef.current?.click()}>Upload photo</Button>
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onPick(e.target.files?.[0])} />
      </Card>

      <Card className="glass-card p-6 space-y-4">
        <div><Label>Full Name</Label><Input value={fullName} onChange={(e) => setFullName(e.target.value)} /></div>
        <div><Label>Email</Label><Input value={user.email} disabled /></div>
        <div><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        <label className="flex items-center justify-between rounded-lg border border-border/60 p-3"><div><div className="font-medium">Two-Factor Authentication</div><div className="text-xs text-muted-foreground">Adds an extra layer of security</div></div><Switch checked={twoFA} onCheckedChange={setTwoFA} /></label>
        <Button className="gradient-primary text-primary-foreground" onClick={() => { updateProfile({ fullName, phone, twoFA }); toast.success("Profile updated"); }}>Save Changes</Button>
      </Card>
      <CurrencyPreference />
    </div>
  );
}
