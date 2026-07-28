import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { LifeBuoy, Mail, MessageSquare } from "lucide-react";

export const Route = createFileRoute("/_authenticated/support")({
  head: () => ({ meta: [
    { title: "Support Center — VIET AI" },
    { name: "description", content: "Get help from the VIET AI support team." },
    { property: "og:title", content: "Support — VIET AI" },
    { property: "og:description", content: "Contact VIET AI support." },
  ]}),
  component: Page,
});

function Page() {
  const [subject, setSubject] = useState("");
  const [msg, setMsg] = useState("");
  return (
    <div className="space-y-6 max-w-3xl">
      <div><h1 className="font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Support Center</h1><p className="text-sm text-muted-foreground">We're here 24/7 to help.</p></div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="glass-card p-5"><LifeBuoy className="h-5 w-5 text-primary" /><div className="mt-2 font-semibold">Live Chat</div><div className="text-xs text-muted-foreground">Avg. reply under 2 min</div></Card>
        <Card className="glass-card p-5"><Mail className="h-5 w-5 text-primary" /><div className="mt-2 font-semibold">Email</div><div className="text-xs text-muted-foreground">support@vietai.app</div></Card>
        <Card className="glass-card p-5"><MessageSquare className="h-5 w-5 text-primary" /><div className="mt-2 font-semibold">Ticket</div><div className="text-xs text-muted-foreground">Track in your dashboard</div></Card>
      </div>
      <Card className="glass-card p-6 space-y-3">
        <div className="font-semibold">Open a Ticket</div>
        <div><Label>Subject</Label><Input value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
        <div><Label>Message</Label><Textarea rows={5} value={msg} onChange={(e) => setMsg(e.target.value)} /></div>
        <Button className="gradient-primary text-primary-foreground" onClick={() => { if (!subject || !msg) return toast.error("Fill subject and message"); toast.success("Ticket submitted"); setSubject(""); setMsg(""); }}>Send</Button>
      </Card>
    </div>
  );
}