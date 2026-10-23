import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore } from "@/lib/store";
import { EMAIL_TEMPLATES, renderCustomEmail } from "@/lib/email-templates";
import { toast } from "sonner";
import { Send, Trash2, X } from "lucide-react";

/** Admin: compose and send an email to one or many members, with live preview and a saved log. */
export function SendEmailTab() {
  const users = useStore((s) => s.users);
  const sent = useStore((s) => s.sentEmails);
  const sendEmail = useStore((s) => s.sendAdminEmail);
  const removeEmail = useStore((s) => s.deleteSentEmail);

  const [recipients, setRecipients] = useState<string[]>([]);
  const [extra, setExtra] = useState("");
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [templateId, setTemplateId] = useState("none");

  const members = users.filter((u) => u.role !== "admin");
  const filtered = members.filter((u) => `${u.fullName} ${u.email}`.toLowerCase().includes(search.toLowerCase()));
  const toggle = (email: string) =>
    setRecipients((r) => (r.includes(email) ? r.filter((x) => x !== email) : [...r, email]));

  const addExtra = () => {
    const list = extra.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter((e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e));
    if (!list.length) { toast.error("Enter a valid email address"); return; }
    setRecipients((r) => Array.from(new Set([...r, ...list])));
    setExtra("");
  };

  const applyTemplate = (id: string) => {
    setTemplateId(id);
    const t = EMAIL_TEMPLATES.find((x) => x.id === id);
    if (!t) return;
    setSubject(t.subject ?? t.name);
    setBody(t.render(t.sample).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
  };

  const previewName = users.find((u) => u.email.toLowerCase() === recipients[0])?.fullName;
  const html = useMemo(() => renderCustomEmail(subject, body, recipients.length === 1 ? previewName : undefined), [subject, body, recipients, previewName]);

  const send = () => {
    if (!recipients.length) { toast.error("Select at least one recipient"); return; }
    let ok = 0; let err = "";
    for (const to of recipients) {
      const r = sendEmail({ to, subject, body, template: templateId === "none" ? undefined : templateId });
      if (r.ok) ok++; else err = r.error ?? "Failed";
    }
    if (!ok) { toast.error(err); return; }
    toast.success(`Email sent to ${ok} recipient${ok > 1 ? "s" : ""}`);
    setSubject(""); setBody(""); setTemplateId("none"); setRecipients([]);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="glass-card space-y-3 p-4 md:p-6">
          <div className="font-semibold">Send an email</div>
          <div>
            <div className="flex items-center justify-between">
              <Label>Recipients ({recipients.length})</Label>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" className="h-7" onClick={() => setRecipients(Array.from(new Set([...recipients, ...members.map((u) => u.email.toLowerCase())])))}>Select all</Button>
                <Button size="sm" variant="ghost" className="h-7" onClick={() => setRecipients([])}>Clear</Button>
              </div>
            </div>
            <Input className="mt-1" placeholder="Search members" value={search} onChange={(e) => setSearch(e.target.value)} />
            <div className="mt-2 max-h-44 space-y-1 overflow-y-auto rounded-lg border border-border/50 p-2">
              {filtered.length === 0 && <div className="py-2 text-center text-xs text-muted-foreground">No members found</div>}
              {filtered.map((u) => {
                const e = u.email.toLowerCase();
                return (
                  <label key={u.id} className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-sm hover:bg-muted/50">
                    <Checkbox checked={recipients.includes(e)} onCheckedChange={() => toggle(e)} />
                    <span className="truncate">{u.fullName} — <span className="text-muted-foreground">{u.email}</span></span>
                  </label>
                );
              })}
            </div>
            <div className="mt-2 flex gap-2">
              <Input placeholder="Add other emails (comma separated)" value={extra} onChange={(e) => setExtra(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addExtra(); }} />
              <Button variant="outline" onClick={addExtra}>Add</Button>
            </div>
            {recipients.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {recipients.map((r) => (
                  <Badge key={r} variant="outline" className="gap-1">
                    {r}
                    <button type="button" aria-label={`Remove ${r}`} onClick={() => toggle(r)}><X className="h-3 w-3" /></button>
                  </Badge>
                ))}
              </div>
            )}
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
          <div><Label>Subject</Label><Input value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
          <div><Label>Message</Label><Textarea rows={8} value={body} onChange={(e) => setBody(e.target.value)} /></div>
          <Button className="w-full gradient-primary text-primary-foreground" onClick={send}>
            <Send className="mr-2 h-4 w-4" /> Send to {recipients.length || 0} recipient{recipients.length === 1 ? "" : "s"}
          </Button>
        </Card>

        <Card className="glass-card p-4 md:p-6">
          <div className="font-semibold">Preview</div>
          <p className="text-xs text-muted-foreground">This is exactly what recipients will see in their inbox.</p>
          <div className="mt-3 overflow-hidden rounded-xl border border-border/60 bg-card">
            <iframe title="Email preview" srcDoc={html} className="h-[620px] w-full" />
          </div>
        </Card>
      </div>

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
                <Button size="sm" variant="outline" className="ml-auto h-8 text-destructive" onClick={() => { if (!window.confirm("Are you sure you want to delete this? This cannot be undone.")) return; removeEmail(e.id); toast.success("Removed from log"); }}>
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
