import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Plus, Check, Edit, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Idea } from "@shared/schema";

export default function Ideas() {
  const { toast } = useToast();
  const [topicFilter, setTopicFilter] = useState("all");
  const [toneFilter, setToneFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");

  const { data: ideas, isLoading } = useQuery<Idea[]>({
    queryKey: ['/api/ideas'],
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

  const filteredIdeas = ideas?.filter(idea => {
    if (topicFilter !== "all" && idea.topic.toLowerCase() !== topicFilter) return false;
    if (toneFilter !== "all" && idea.tone.toLowerCase() !== toneFilter) return false;
    if (dateFilter && !idea.createdAt?.toString().includes(dateFilter)) return false;
    return true;
  }) || [];

  const getBadgeColor = (topic: string) => {
    const colors: { [key: string]: string } = {
      'Productivity': 'bg-neon-purple/20 text-neon-purple',
      'Motivation': 'bg-electric-blue/20 text-electric-blue',
      'Business': 'bg-green-400/20 text-green-400',
    };
    return colors[topic] || 'bg-gray-500/20 text-gray-400';
  };

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-text-primary mb-2">Content Ideas</h2>
        <p className="text-text-secondary">AI-generated post drafts ready for your review</p>
      </div>

      {/* Filters */}
      <Card className="bg-dark-card border-gray-800">
        <CardContent className="p-6">
          <div className="flex flex-wrap gap-4">
            <Select value={topicFilter} onValueChange={setTopicFilter}>
              <SelectTrigger className="w-48 bg-dark-secondary border-gray-700 text-text-primary" data-testid="select-topic-filter">
                <SelectValue placeholder="All Topics" />
              </SelectTrigger>
              <SelectContent className="bg-dark-secondary border-gray-700">
                <SelectItem value="all">All Topics</SelectItem>
                <SelectItem value="productivity">Productivity</SelectItem>
                <SelectItem value="motivation">Motivation</SelectItem>
                <SelectItem value="business">Business</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={toneFilter} onValueChange={setToneFilter}>
              <SelectTrigger className="w-48 bg-dark-secondary border-gray-700 text-text-primary" data-testid="select-tone-filter">
                <SelectValue placeholder="All Tones" />
              </SelectTrigger>
              <SelectContent className="bg-dark-secondary border-gray-700">
                <SelectItem value="all">All Tones</SelectItem>
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="casual">Casual</SelectItem>
                <SelectItem value="inspiring">Inspiring</SelectItem>
              </SelectContent>
            </Select>
            
            <Input 
              type="date" 
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-48 bg-dark-secondary border-gray-700 text-text-primary"
              data-testid="input-date-filter"
            />
            
            <Button 
              onClick={() => generateIdeasMutation.mutate()}
              disabled={generateIdeasMutation.isPending}
              className="bg-electric-blue hover:bg-electric-blue-dark"
              data-testid="button-generate-ideas"
            >
              <Plus className="w-4 h-4 mr-2" />
              Generate New
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Ideas Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <Card className="bg-dark-card border-gray-800 p-6">
                <div className="mb-4 h-6 bg-dark-secondary rounded"></div>
                <div className="space-y-2 mb-4">
                  <div className="h-4 bg-dark-secondary rounded"></div>
                  <div className="h-4 bg-dark-secondary rounded w-3/4"></div>
                  <div className="h-4 bg-dark-secondary rounded w-1/2"></div>
                </div>
                <div className="flex space-x-2">
                  <div className="flex-1 h-8 bg-dark-secondary rounded"></div>
                  <div className="flex-1 h-8 bg-dark-secondary rounded"></div>
                </div>
              </Card>
            </div>
          ))}
        </div>
      ) : filteredIdeas.length === 0 ? (
        <div className="text-center py-12">
          <Sparkles className="w-16 h-16 text-text-secondary mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-text-primary mb-2">No ideas found</h3>
          <p className="text-text-secondary mb-6">
            {ideas?.length === 0 ? "Generate your first batch of ideas to get started!" : "Try adjusting your filters or generate new ideas."}
          </p>
          <Button 
            onClick={() => generateIdeasMutation.mutate()}
            disabled={generateIdeasMutation.isPending}
            className="bg-electric-blue hover:bg-electric-blue-dark"
            data-testid="button-generate-first-ideas"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Generate Ideas
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredIdeas.map((idea) => (
            <Card key={idea.id} className="bg-dark-card border-gray-800 hover:shadow-xl transition-all duration-200 hover:border-electric-blue/50">
              <CardContent className="p-6">
                <div className="mb-4">
                  <Badge className={getBadgeColor(idea.topic)} data-testid={`badge-topic-${idea.id}`}>
                    {idea.topic}
                  </Badge>
                </div>
                <p className="text-text-primary mb-4" data-testid={`text-idea-content-${idea.id}`}>
                  {idea.content}
                </p>
                <div className="flex items-center justify-between text-xs text-text-secondary mb-4">
                  <span>Generated {new Date(idea.createdAt!).toLocaleTimeString()}</span>
                  <span>{idea.tone} tone</span>
                </div>
                <div className="flex space-x-2">
                  <Button 
                    className="flex-1 bg-electric-blue/20 text-electric-blue hover:bg-electric-blue/30"
                    size="sm"
                    onClick={() => approveIdeaMutation.mutate(idea.id)}
                    disabled={approveIdeaMutation.isPending || idea.status === 'approved'}
                    data-testid={`button-approve-${idea.id}`}
                  >
                    <Check className="w-3 h-3 mr-1" />
                    {idea.status === 'approved' ? 'Approved' : 'Approve'}
                  </Button>
                  <Button 
                    className="flex-1 bg-gray-700 text-text-secondary hover:bg-gray-600"
                    size="sm"
                    data-testid={`button-edit-${idea.id}`}
                  >
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
