import { motion } from 'framer-motion';
import { 
  Target, Users, Trophy, Activity, TrendingUp 
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar 
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import StatsCard from '../components/StatsCard';
import { useStats, useTeams } from '../hooks/use-cricket-data';
import { formatDate } from '../lib/utils';

const CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

const accuracyData = [
  { month: 'Jan', accuracy: 72 },
  { month: 'Feb', accuracy: 76 },
  { month: 'Mar', accuracy: 74 },
  { month: 'Apr', accuracy: 79 },
  { month: 'May', accuracy: 82 },
  { month: 'Jun', accuracy: 78 },
];

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useStats();
  const { data: teams } = useTeams();

  const formatDistributionData = stats ? [
    { name: 'T20', value: stats.formatDistribution.T20, color: '#3b82f6' },
    { name: 'ODI', value: stats.formatDistribution.ODI, color: '#10b981' },
    { name: 'Test', value: stats.formatDistribution.Test, color: '#f59e0b' },
  ].filter(d => d.value > 0) : [];

  const topTeamsData = stats?.topTeams?.map((item) => ({
    name: item.team.shortName,
    winRate: Math.round(item.winRate),
    color: item.team.primaryColor,
  })) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Overview of cricket prediction analytics
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Predictions"
          value={stats?.totalPredictions || 0}
          change="+12 this week"
          trend="up"
          icon={Target}
          iconColor="text-blue-600"
        />
        <StatsCard
          title="Accuracy Rate"
          value={`${stats?.accuracyRate || 0}%`}
          change="+2.5% from last month"
          trend="up"
          icon={TrendingUp}
          iconColor="text-green-600"
        />
        <StatsCard
          title="Total Teams"
          value={stats?.totalTeams || 0}
          icon={Users}
          iconColor="text-amber-600"
        />
        <StatsCard
          title="Total Players"
          value={stats?.totalPlayers || 0}
          icon={Activity}
          iconColor="text-red-600"
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Accuracy Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                Prediction Accuracy Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={accuracyData}>
                  <defs>
                    <linearGradient id="accuracyGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} domain={[60, 90]} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#ffffff', 
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="accuracy" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    fill="url(#accuracyGradient)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Format Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-600" />
                Predictions by Format
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center">
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={formatDistributionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {formatDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#ffffff', 
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-6 mt-4">
                {formatDistributionData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-gray-500">
                      {item.name}: {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Top Teams & Recent Predictions */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Teams */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-success" />
                Top Performing Teams
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={topTeamsData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis type="number" stroke="#94a3b8" fontSize={12} domain={[0, 100]} />
                  <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={12} width={50} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      border: '1px solid #334155',
                      borderRadius: '8px'
                    }}
                    formatter={(value: number) => [`${value}%`, 'Win Rate']}
                  />
                  <Bar dataKey="winRate" fill="#3b82f6" radius={[0, 4, 4, 0]}>
                    {topTeamsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Predictions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-blue-600" />
                Recent Predictions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats?.recentPredictions?.slice(0, 4).map((pred, index) => {
                  const team1 = teams?.find(t => t.id === pred.team1Id);
                  const team2 = teams?.find(t => t.id === pred.team2Id);
                  const winner = teams?.find(t => t.id === pred.predictedWinnerId);
                  
                  return (
                    <div 
                      key={pred.id} 
                      className="flex items-center justify-between p-3 rounded-lg bg-gray-50"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: team1?.primaryColor || '#666' }}
                          />
                          <span className="text-sm text-gray-700">{team1?.shortName || 'Unknown'}</span>
                        </div>
                        <span className="text-gray-400">vs</span>
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: team2?.primaryColor || '#666' }}
                          />
                          <span className="text-sm text-gray-700">{team2?.shortName || 'Unknown'}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {winner?.shortName || 'Unknown'}
                        </Badge>
                        <Badge 
                          variant={(pred.confidence ?? 0) >= 70 ? 'success' : 'warning'}
                          className="text-xs"
                        >
                          {pred.confidence ?? 0}%
                        </Badge>
                      </div>
                    </div>
                  );
                })}
                {(!stats?.recentPredictions || stats.recentPredictions.length === 0) && (
                  <p className="text-center text-gray-500 py-4">
                    No predictions yet. Start predicting!
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
