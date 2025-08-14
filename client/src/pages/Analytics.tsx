import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, TrendingUp, Heart, Repeat, MessageCircle } from "lucide-react";
import { Line, LineChart, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function Analytics() {
  const { data: analyticsData, isLoading } = useQuery({
    queryKey: ['/api/analytics'],
  });

  const analytics = analyticsData?.analytics;
  const bestPost = analyticsData?.bestPost;
  
  // Sample chart data - in a real app, this would come from the API
  const chartData = [
    { name: 'Mon', engagement: 12 },
    { name: 'Tue', engagement: 19 },
    { name: 'Wed', engagement: 8 },
    { name: 'Thu', engagement: 15 },
    { name: 'Fri', engagement: 20 },
    { name: 'Sat', engagement: 14 },
    { name: 'Sun', engagement: 18 },
  ];

  const stats = [
    {
      title: "Total Posts",
      value: analytics?.totalPosts || 0,
      icon: TrendingUp,
      color: "text-electric-blue",
      testId: "stat-total-posts"
    },
    {
      title: "Total Likes", 
      value: analytics?.totalLikes ? `${(analytics.totalLikes / 1000).toFixed(1)}K` : "0",
      icon: Heart,
      color: "text-neon-purple",
      testId: "stat-total-likes"
    },
    {
      title: "Total Retweets",
      value: analytics?.totalRetweets || 0,
      icon: Repeat,
      color: "text-green-400",
      testId: "stat-total-retweets"
    },
    {
      title: "Engagement Rate",
      value: analytics?.engagementRate || "0%",
      icon: MessageCircle,
      color: "text-yellow-400",
      testId: "stat-engagement-rate"
    }
  ];

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-text-primary mb-2">Analytics</h2>
        <p className="text-text-secondary">Track your social media performance and engagement</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="bg-dark-card border-gray-800 text-center">
              <CardContent className="p-6">
                {isLoading ? (
                  <>
                    <div className="h-8 bg-dark-secondary rounded mb-2 animate-pulse"></div>
                    <div className="h-4 bg-dark-secondary rounded animate-pulse"></div>
                  </>
                ) : (
                  <>
                    <div className={`text-3xl font-bold ${stat.color} mb-2`} data-testid={stat.testId}>
                      {stat.value}
                    </div>
                    <div className="text-text-secondary flex items-center justify-center">
                      <Icon className="w-4 h-4 mr-1" />
                      {stat.title}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Engagement Chart */}
        <Card className="bg-dark-card border-gray-800">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-text-primary">
              Engagement Over Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    dataKey="name" 
                    stroke="#9CA3AF"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="#9CA3AF"
                    fontSize={12}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#1E1E1E',
                      border: '1px solid #374151',
                      borderRadius: '8px',
                      color: '#FFFFFF'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="engagement" 
                    stroke="var(--electric-blue)" 
                    strokeWidth={2}
                    dot={{ fill: "var(--electric-blue)", strokeWidth: 2 }}
                    activeDot={{ r: 6, stroke: "var(--electric-blue)", strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Best Performing Post */}
        <Card className="bg-dark-card border-gray-800">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-text-primary flex items-center">
              <Trophy className="text-yellow-400 mr-3 w-5 h-5" />
              Best Performing Post
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="animate-pulse">
                <div className="bg-dark-secondary rounded-lg p-4">
                  <div className="space-y-2 mb-4">
                    <div className="h-4 bg-gray-600 rounded"></div>
                    <div className="h-4 bg-gray-600 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-600 rounded w-1/2"></div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="h-6 bg-gray-600 rounded mb-1"></div>
                      <div className="h-3 bg-gray-600 rounded"></div>
                    </div>
                    <div className="text-center">
                      <div className="h-6 bg-gray-600 rounded mb-1"></div>
                      <div className="h-3 bg-gray-600 rounded"></div>
                    </div>
                    <div className="text-center">
                      <div className="h-6 bg-gray-600 rounded mb-1"></div>
                      <div className="h-3 bg-gray-600 rounded"></div>
                    </div>
                  </div>
                </div>
              </div>
            ) : bestPost ? (
              <div className="bg-dark-secondary rounded-lg p-4 border border-gray-700">
                <p className="text-text-primary mb-4" data-testid="text-best-post-content">
                  {bestPost.content}
                </p>
                
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-xl font-bold text-electric-blue" data-testid="text-best-post-likes">
                      {bestPost.likes || 0}
                    </div>
                    <div className="text-xs text-text-secondary">Likes</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-neon-purple" data-testid="text-best-post-retweets">
                      {bestPost.retweets || 0}
                    </div>
                    <div className="text-xs text-text-secondary">Retweets</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-green-400" data-testid="text-best-post-comments">
                      {bestPost.comments || 0}
                    </div>
                    <div className="text-xs text-text-secondary">Comments</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Trophy className="w-16 h-16 text-text-secondary mx-auto mb-4" />
                <p className="text-text-secondary">No posts yet. Create your first post to see analytics!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
