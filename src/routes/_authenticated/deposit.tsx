import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { DepositAddressPanel } from "@/components/deposit-address-panel";
import { Web3ToTradingPanel } from "@/components/wallet-panels";

export const Route = createFileRoute("/_authenticated/deposit")({
  head: () => ({ meta: [
    { title: "Deposit Funds — VIET AI" },
    { name: "description", content: "Fund your VIET AI trading account with crypto. Pick a coin and network and get a dedicated deposit address with a QR code." },
    { property: "og:title", content: "Deposit Funds — VIET AI" },
    { property: "og:description", content: "Fund your VIET AI trading account with crypto in seconds." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: Page,
});

function Page() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Deposit Funds</h1>
        <p className="text-sm text-muted-foreground">Choose a coin and network — we assign you a dedicated address for the next 30 minutes.</p>
      </div>
      <Card className="glass-card p-6"><DepositAddressPanel /></Card>
      <Card className="glass-card p-6">
        <div className="mb-3 font-semibold">Fund from your Crypto Wallet</div>
        <Web3ToTradingPanel />
      </Card>
    </div>
  );
}
