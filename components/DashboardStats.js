import { ArrowUpRight, CircleDollarSign, Diamond, ImageIcon, Sparkles } from "lucide-react";
import { formatCurrency } from "@/lib/catalog-data";

const statStyles = [
  { icon: CircleDollarSign, color: "from-[#f8dde5] to-[#fff7eb]" },
  { icon: CircleDollarSign, color: "from-[#eee7ff] to-[#fff7eb]" },
  { icon: Diamond, color: "from-[#f7afa6] to-[#ffe5d5]" },
  { icon: ImageIcon, color: "from-[#f0dcc0] to-[#fff7eb]" },
];

export default function DashboardStats({ stats }) {
  const cards = [
    {
      label: "Original Cost",
      value: formatCurrency(stats.originalCost),
      accent: statStyles[0],
    },
    {
      label: "Retail Cost",
      value: formatCurrency(stats.retailCost),
      accent: statStyles[1],
    },
    {
      label: "Profit",
      value: formatCurrency(stats.profit),
      accent: statStyles[2],
    },
    {
      label: "Recent Uploads",
      value: stats.recentUploads.length.toString(),
      accent: statStyles[3],
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, accent }, index) => {
        const Icon = accent.icon;
        return (
          <div key={label} className={`rounded-[26px] border border-[#f0dcc0] bg-gradient-to-br ${accent.color} p-5 shadow-[0_16px_40px_rgba(49,36,25,0.06)]`}>
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/80">
                <Icon className="h-5 w-5 text-[#7a5e36]" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#7a5e36]" />
            </div>
            <p className="mt-6 text-2xl font-semibold text-[#292522]">{value}</p>
            <p className="mt-2 text-sm text-[#5c544d]">{label}</p>
            <div className="mt-4 h-1.5 rounded-full bg-white/60">
              <div className="h-full rounded-full bg-[#d4af66]" style={{ width: `${Math.min(100, (index + 1) * 25)}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
