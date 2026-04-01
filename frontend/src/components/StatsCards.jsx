import { TrophyIcon, UsersIcon } from "lucide-react";

function StatsCards({ activeSessionsCount, recentSessionsCount }) {
  return (
    <div className="lg:col-span-1 grid grid-cols-1 gap-6">
      {/* Active Count */}
      <div className="card bg-white border-2 border-black hover:border-black">
        <div className="card-body">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 bg-gray-200 rounded-2xl">
              <UsersIcon className="w-7 h-7 text-black" />
            </div>
            <div className="badge badge-black">Live</div>
          </div>
          <div className="text-4xl font-black mb-1 text-black">{activeSessionsCount}</div>
          <div className="text-sm text-black/60">Active Sessions</div>
        </div>
      </div>

      {/* Recent Count */}
      <div className="card bg-white border-2 border-black hover:border-black">
        <div className="card-body">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 bg-gray-200 rounded-2xl">
              <TrophyIcon className="w-7 h-7 text-black" />
            </div>
          </div>
          <div className="text-4xl font-black mb-1 text-black">{recentSessionsCount}</div>
          <div className="text-sm text-black/60">Total Sessions</div>
        </div>
      </div>
    </div>
  );
}

export default StatsCards;
