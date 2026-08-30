import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore } from "@/lib/store";
import { EMAIL_TEMPLATES } from "@/lib/email-templates";
import { toast } from "sonner";
import { Send, Trash2 } from "lucide-react";

/** Admin: compose and send an email to any member, with a saved log of everything sent. */
export function SendEmailTab() {
  const users = useStore((s) => s.users);
  const sent = useStore((s) => s.sentEmails);
  const sendEmail = useStore((s) => s.sendAdminEmail);
  const removeEmail = useStore((s) => s.deleteSentEmail);

  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [templateId, setTemplateId] = useState("none");

  const applyTemplate = (id: string) => {
    setTemplateId(id);
    const t = EMAIL_TEMPLATES.find((x) => x.id === id);
    if (!t) return;
    setSubject(t.subject ?? t.name);
    setBody(t.render(t.sample).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
  };

  return (
    <div className="space-y-4">
      <Card className="glass-card space-y-3 p-4 md:p-6">
        <div className="font-semibold">Send an email</div>
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <Label>Recipient</Label>
            <Select value={to} onValueChange={setTo}>
              <SelectTrigger><SelectValue placeholder="Select a member" /></SelectTrigger>
              <SelectContent>{users.map((u) => <SelectItem key={u.id} value={u.email}>{u.fullName} — {u.email}</SelectItem>)}</SelectContent>
            </Select>
            <Input className="mt-2" placeholder="or type any email address" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div>
            <Label>Start from a template</Label>
            <Select value={templateId} onValueChange={applyTemplate}>
              <SelectTrigger><SelectValue placeholder="Blank email" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Blank email</SelectItem>
                {EMAIL_TEMPLATES.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div><Label>Subject</Label><Input value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
        <div><Label>Message</Label><Textarea rows={8} value={body} onChange={(e) => setBody(e.target.value)} /></div>
        <Button
          className="gradient-primary text-primary-foreground"
          onClick={() => {
            const r = sendEmail({ to, subject, body, template: templateId === "none" ? undefined : templateId });
            if (!r.ok) { toast.error(r.error!); return; }
            toast.success(`Email sent to ${to}`);
            setSubject(""); setBody(""); setTemplateId("none");
          }}
        >
          <Send className="mr-2 h-4 w-4" /> Send email
        </Button>
      </Card>

      <Card className="glass-card p-4 md:p-6">
        <div className="mb-3 font-semibold">Sent emails ({sent.length})</div>
        {sent.length === 0 && <div className="py-8 text-center text-sm text-muted-foreground">No emails sent yet.</div>}
        <div className="space-y-2">
          {sent.map((e) => (
            <div key={e.id} className="rounded-lg border border-border/40 p-3 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <div className="font-medium">{e.subject}</div>
                <Badge variant="outline">{e.to}</Badge>
                {e.template && <Badge variant="outline" className="text-primary">{e.template}</Badge>}
                <Button size="sm" variant="outline" className="ml-auto h-8 text-destructive" onClick={() => { removeEmail(e.id); toast.success("Removed from log"); }}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
              <div className="mt-1 whitespace-pre-wrap text-muted-foreground">{e.body}</div>
              <div className="mt-1 text-[11px] text-muted-foreground">{new Date(e.createdAt).toLocaleString()}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
