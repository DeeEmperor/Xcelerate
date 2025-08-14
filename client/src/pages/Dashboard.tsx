import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Clock, BarChart3, Plus, Check, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Idea, Post } from "@shared/schema";

export default function Dashboard() {
  const { toast } = useToast();

  const { data: ideas, isLoading: ideasLoading } = useQuery<Idea[]>({
    queryKey: ['/api/ideas'],
  });

  const { data: scheduledPosts, isLoading: postsLoading } = useQuery<Post[]>({
    queryKey: ['/api/schedule'],
  });

  const { data: analyticsData } = useQuery({
    queryKey: ['/api/analytics'],
  });

  const generateIdeasMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/generate');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ideas'] });
      toast({
        title: "New ideas generated!",
        description: "Fresh content ideas are ready for your review.",
      });
    },
  });

  const approveIdeaMutation = useMutation({
    mutationFn: async (ideaId: string) => {
      const response = await apiRequest('PATCH', `/api/ideas/${ideaId}`, { status: 'approved' });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ideas'] });
      toast({
        title: "Idea approved!",
        description: "The post idea has been approved and is ready for scheduling.",
      });
    },
  });

  const pendingIdeas = ideas?.filter(idea => idea.status === 'pending').slice(0, 2) || [];

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-text-primary mb-2">Dashboard</h2>
        <p className="text-text-secondary">Overview of your social media consistency</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Generated Ideas Card */}
        <div className="lg:col-span-2">
          <Card className="bg-dark-card border-gray-800 hover:shadow-xl transition-shadow duration-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-semibold text-text-primary flex items-center">
                  <Sparkles className="text-neon-purple mr-3 w-5 h-5" />
                  Generated Ideas
                </CardTitle>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => generateIdeasMutation.mutate()}
                  disabled={generateIdeasMutation.isPending}
                  className="text-electric-blue hover:text-electric-blue-dark"
                  data-testid="button-generate-ideas"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {ideasLoading ? (
                <div className="space-y-4">
                  <div className="animate-pulse bg-dark-secondary rounded-lg p-4 h-24"></div>
                  <div className="animate-pulse bg-dark-secondary rounded-lg p-4 h-24"></div>
                </div>
              ) : pendingIdeas.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-text-secondary">No pending ideas. Generate some new ones!</p>
                  <Button 
                    onClick={() => generateIdeasMutation.mutate()}
                    disabled={generateIdeasMutation.isPending}
                    className="mt-4"
                    data-testid="button-generate-first-ideas"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate Ideas
                  </Button>
                </div>
              ) : (
                pendingIdeas.map((idea) => (
                  <div key={idea.id} className="bg-dark-secondary rounded-lg p-4 border border-gray-700 hover:border-electric-blue/50 transition-colors duration-150">
                    <p className="text-text-primary mb-3">{idea.content}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-text-secondary">
                        AI Generated • {new Date(idea.createdAt!).toLocaleTimeString()}
                      </span>
                      <div className="flex space-x-2">
                        <Button 
                          size="sm"
                          onClick={() => approveIdeaMutation.mutate(idea.id)}
                          disabled={approveIdeaMutation.isPending}
                          className="bg-electric-blue/20 text-electric-blue hover:bg-electric-blue/30"
                          data-testid={`button-approve-idea-${idea.id}`}
                        >
                          <Check className="w-3 h-3 mr-1" />
                          Approve
                        </Button>
                        <Button 
                          size="sm" 
                          variant="secondary"
                          className="bg-gray-700 text-text-secondary hover:bg-gray-600"
                          data-testid={`button-edit-idea-${idea.id}`}
                        >
                          <Edit className="w-3 h-3 mr-1" />
                          Edit
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Analytics Card */}
        <div>
          <Card className="bg-dark-card border-gray-800 hover:shadow-xl transition-shadow duration-200">
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-text-primary flex items-center">
                <BarChart3 className="text-electric-blue mr-3 w-5 h-5" />
                Analytics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-electric-blue" data-testid="text-total-likes">
                  {analyticsData?.analytics?.totalLikes || 0}
                </div>
                <div className="text-sm text-text-secondary">Total Likes</div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-neon-purple" data-testid="text-total-retweets">
                  {analyticsData?.analytics?.totalRetweets || 0}
                </div>
                <div className="text-sm text-text-secondary">Retweets</div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-green-400" data-testid="text-total-impressions">
                  {analyticsData?.analytics?.totalImpressions ? `${(analyticsData.analytics.totalImpressions / 1000).toFixed(1)}K` : '0'}
                </div>
                <div className="text-sm text-text-secondary">Impressions</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Schedule Card */}
      <Card className="bg-dark-card border-gray-800 hover:shadow-xl transition-shadow duration-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-semibold text-text-primary flex items-center">
              <Clock className="text-neon-purple mr-3 w-5 h-5" />
              Upcoming Schedule
            </CardTitle>
            <Button 
              variant="ghost" 
              size="sm"
              className="text-electric-blue hover:text-electric-blue-dark"
              data-testid="button-add-schedule"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {postsLoading ? (
            <div className="space-y-3">
              <div className="animate-pulse flex items-center justify-between py-3">
                <div className="bg-dark-secondary rounded h-4 w-3/4"></div>
                <div className="w-3 h-3 bg-gray-600 rounded-full"></div>
              </div>
              <div className="animate-pulse flex items-center justify-between py-3">
                <div className="bg-dark-secondary rounded h-4 w-2/3"></div>
                <div className="w-3 h-3 bg-gray-600 rounded-full"></div>
              </div>
            </div>
          ) : scheduledPosts && scheduledPosts.length > 0 ? (
            <div className="space-y-3">
              {scheduledPosts.slice(0, 3).map((post, index) => (
                <div key={post.id} className="flex items-center justify-between py-3 border-b border-gray-700 last:border-b-0">
                  <div className="flex-1">
                    <p className="text-text-primary text-sm mb-1">
                      {post.content.length > 50 ? `${post.content.substring(0, 50)}...` : post.content}
                    </p>
                    <p className="text-text-secondary text-xs">
                      {post.scheduledAt ? new Date(post.scheduledAt).toLocaleString() : 'Not scheduled'}
                    </p>
                  </div>
                  <div className={`w-3 h-3 rounded-full ${
                    index === 0 ? 'bg-electric-blue' : 
                    index === 1 ? 'bg-neon-purple' : 'bg-green-400'
                  }`} data-testid={`status-scheduled-post-${index}`}></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-text-secondary">No scheduled posts yet.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
