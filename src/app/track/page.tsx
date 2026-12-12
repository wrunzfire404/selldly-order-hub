import TrackOrderClient from "@/components/TrackOrderClient";

export default function TrackIndexPage() {
  return (
    <main className="min-h-screen bg-slate-50/70 text-slate-900">
      <TrackOrderClient initialQuery="" initialOrders={[]} />
    </main>
  );
}
