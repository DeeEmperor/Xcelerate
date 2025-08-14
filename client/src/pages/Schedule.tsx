import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { ChevronLeft, ChevronRight, PlusCircle, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Post } from "@shared/schema";

export default function Schedule() {
  const { toast } = useToast();
  const [newPostContent, setNewPostContent] = useState("");
  const [scheduleDateTime, setScheduleDateTime] = useState("");
  const [scheduleType, setScheduleType] = useState("schedule");
  
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth());
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

  const { data: scheduledPosts, isLoading } = useQuery<Post[]>({
    queryKey: ['/api/schedule'],
  });

  const schedulePostMutation = useMutation({
    mutationFn: async (postData: { content: string; scheduledAt?: string }) => {
      const response = await apiRequest('POST', '/api/schedule', postData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/schedule'] });
      setNewPostContent("");
      setScheduleDateTime("");
      toast({
        title: "Post scheduled!",
        description: "Your post has been scheduled successfully.",
      });
    },
  });

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(selectedYear, selectedMonth, 1).getDay();
  
  const calendarDays = [];
  
  // Add empty cells for days before the first day of the month
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(null);
  }
  
  // Add days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  const hasPostOnDay = (day: number) => {
    if (!scheduledPosts || !day) return false;
    const dayDate = new Date(selectedYear, selectedMonth, day);
    return scheduledPosts.some(post => {
      if (!post.scheduledAt) return false;
      const postDate = new Date(post.scheduledAt);
      return postDate.toDateString() === dayDate.toDateString();
    });
  };

  const handleSchedulePost = () => {
    if (!newPostContent.trim()) {
      toast({
        title: "Error",
        description: "Please enter post content.",
        variant: "destructive",
      });
      return;
    }

    const postData: { content: string; scheduledAt?: string } = {
      content: newPostContent,
    };

    if (scheduleType === "schedule" && scheduleDateTime) {
      postData.scheduledAt = scheduleDateTime;
    }

    schedulePostMutation.mutate(postData);
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      if (selectedMonth === 0) {
        setSelectedMonth(11);
        setSelectedYear(selectedYear - 1);
      } else {
        setSelectedMonth(selectedMonth - 1);
      }
    } else {
      if (selectedMonth === 11) {
        setSelectedMonth(0);
        setSelectedYear(selectedYear + 1);
      } else {
        setSelectedMonth(selectedMonth + 1);
      }
    }
  };

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-text-primary mb-2">Post Schedule</h2>
        <p className="text-text-secondary">Manage your posting calendar and create new posts</p>
      </div>

      {/* Calendar View */}
      <Card className="bg-dark-card border-gray-800">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-text-primary">
              {monthNames[selectedMonth]} {selectedYear}
            </h3>
            <div className="flex space-x-2">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigateMonth('prev')}
                className="text-text-secondary hover:text-electric-blue"
                data-testid="button-prev-month"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigateMonth('next')}
                className="text-text-secondary hover:text-electric-blue"
                data-testid="button-next-month"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="p-3 text-center text-text-secondary font-medium">
                {day}
              </div>
            ))}
            
            {calendarDays.map((day, index) => (
              <div
                key={index}
                className={`p-3 text-center relative ${
                  day 
                    ? `text-text-primary ${hasPostOnDay(day) ? 'bg-dark-secondary rounded' : ''}`
                    : 'text-text-secondary'
                }`}
                data-testid={day ? `calendar-day-${day}` : undefined}
              >
                {day}
                {day && hasPostOnDay(day) && (
                  <div className="w-2 h-2 bg-electric-blue rounded-full absolute bottom-1 right-1"></div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Create New Post */}
      <Card className="bg-dark-card border-gray-800">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-text-primary flex items-center">
            <PlusCircle className="text-electric-blue mr-3 w-5 h-5" />
            Create New Post
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="What's on your mind?"
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
            className="min-h-32 bg-dark-secondary border-gray-700 text-text-primary placeholder-text-secondary resize-none"
            data-testid="textarea-new-post"
          />
          
          <div className="flex flex-wrap gap-4">
            <Input
              type="datetime-local"
              value={scheduleDateTime}
              onChange={(e) => setScheduleDateTime(e.target.value)}
              disabled={scheduleType !== "schedule"}
              className="bg-dark-secondary border-gray-700 text-text-primary"
              data-testid="input-schedule-datetime"
            />
            
            <Select value={scheduleType} onValueChange={setScheduleType}>
              <SelectTrigger className="w-48 bg-dark-secondary border-gray-700 text-text-primary" data-testid="select-schedule-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-dark-secondary border-gray-700">
                <SelectItem value="immediate">Post immediately</SelectItem>
                <SelectItem value="schedule">Schedule for later</SelectItem>
                <SelectItem value="draft">Save as draft</SelectItem>
              </SelectContent>
            </Select>
            
            <Button 
              onClick={handleSchedulePost}
              disabled={schedulePostMutation.isPending || !newPostContent.trim()}
              className="bg-electric-blue hover:bg-electric-blue-dark ml-auto"
              data-testid="button-schedule-post"
            >
              <Send className="w-4 h-4 mr-2" />
              {scheduleType === 'immediate' ? 'Post Now' : 
               scheduleType === 'schedule' ? 'Schedule Post' : 'Save Draft'}
            </Button>
          </div>

          <div className="text-xs text-text-secondary">
            {newPostContent.length}/280 characters
          </div>
        </CardContent>
      </Card>

      {/* Scheduled Posts List */}
      {scheduledPosts && scheduledPosts.length > 0 && (
        <Card className="bg-dark-card border-gray-800">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-text-primary">
              Scheduled Posts ({scheduledPosts.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {scheduledPosts.map((post) => (
                <div key={post.id} className="bg-dark-secondary rounded-lg p-4 border border-gray-700">
                  <p className="text-text-primary mb-2" data-testid={`text-scheduled-post-${post.id}`}>
                    {post.content}
                  </p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-text-secondary">
                      {post.scheduledAt 
                        ? `Scheduled for ${new Date(post.scheduledAt).toLocaleString()}`
                        : 'Draft'
                      }
                    </span>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline" data-testid={`button-edit-scheduled-${post.id}`}>
                        Edit
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-red-400 hover:text-red-300"
                        data-testid={`button-delete-scheduled-${post.id}`}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
