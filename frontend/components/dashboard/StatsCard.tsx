import { LucideIcon } from "lucide-react";

interface StatsCardProps {
    label: string;
    value: string;
    subtext: string;
    icon: LucideIcon;
    trend?: string;
    trendUp?: boolean;
}

export function StatsCard({ label, value, subtext, icon: Icon, trend, trendUp }: StatsCardProps) {
    return (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 relative overflow-hidden group hover:shadow-lg hover:border-gray-300 transition-all">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Icon className="w-16 h-16 text-gray-900" />
            </div>

            <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-gray-100 rounded-xl group-hover:bg-gray-200 transition-colors">
                    <Icon className="w-6 h-6 text-gray-700" />
                </div>
                {trend && (
                    <span className={`text-xs font-bold px-2 py-1 rounded-lg ${trendUp ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-500'}`}>
                        {trend}
                    </span>
                )}
            </div>

            <div>
                <h3 className="text-gray-500 text-sm font-medium mb-1">{label}</h3>
                <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
                <p className="text-xs text-gray-400 font-medium">{subtext}</p>
            </div>
        </div>
    )
}
