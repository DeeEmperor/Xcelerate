import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Twitter, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/schema";

export default function Settings() {
  const { toast } = useToast();
  
  const { data: user, isLoading } = useQuery<User>({
    queryKey: ['/api/settings'],
  });

  const [settings, setSettings] = useState({
    niche: "",
    toneOfVoice: "",
    postingFrequency: "",
    autoApprove: false,
    manualReview: false,
  });

  useEffect(() => {
    if (user) {
      setSettings({
        niche: user.niche || "Productivity & Personal Development",
        toneOfVoice: user.toneOfVoice || "Professional",
        postingFrequency: user.postingFrequency || "3 times per day",
        autoApprove: user.autoApprove || false,
        manualReview: user.manualReview || true,
      });
    }
  }, [user]);

  const updateSettingsMutation = useMutation({
    mutationFn: async (updates: Partial<User>) => {
      const response = await apiRequest('PATCH', '/api/settings', updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings'] });
      toast({
        title: "Settings saved!",
        description: "Your preferences have been updated successfully.",
      });
    },
  });

  const disconnectTwitterMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('PATCH', '/api/settings', { twitterConnected: false, twitterUsername: null });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings'] });
      toast({
        title: "Twitter disconnected",
        description: "Your Twitter account has been disconnected.",
      });
    },
  });

  const handleSaveSettings = () => {
    updateSettingsMutation.mutate(settings);
  };

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-text-primary mb-2">Settings</h2>
        <p className="text-text-secondary">Configure your Xcelerate preferences and integrations</p>
      </div>

      <div className="space-y-6">
        {/* Twitter Connection */}
        <Card className="bg-dark-card border-gray-800">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-text-primary flex items-center">
              <Twitter className="text-electric-blue mr-3 w-5 h-5" />
              Twitter/X Connection
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gray-600 rounded-full animate-pulse"></div>
                  <div>
                    <div className="h-4 bg-gray-600 rounded w-24 mb-2 animate-pulse"></div>
                    <div className="h-3 bg-gray-600 rounded w-16 animate-pulse"></div>
                  </div>
                </div>
                <div className="h-8 bg-gray-600 rounded w-24 animate-pulse"></div>
              </div>
            ) : user?.twitterConnected ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-electric-blue rounded-full flex items-center justify-center">
                    <Twitter className="text-white w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-text-primary font-medium" data-testid="text-twitter-username">
                      {user.twitterUsername || "@johndoe"}
                    </p>
                    <p className="text-text-secondary text-sm">Connected</p>
                  </div>
                </div>
                <Button 
                  variant="destructive"
                  onClick={() => disconnectTwitterMutation.mutate()}
                  disabled={disconnectTwitterMutation.isPending}
                  className="bg-red-600/20 text-red-400 hover:bg-red-600/30"
                  data-testid="button-disconnect-twitter"
                >
                  Disconnect
                </Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <Twitter className="w-16 h-16 text-text-secondary mx-auto mb-4" />
                <p className="text-text-secondary mb-4">Connect your Twitter account to start posting</p>
                <Button 
                  className="bg-electric-blue hover:bg-electric-blue-dark"
                  data-testid="button-connect-twitter"
                >
                  Connect Twitter
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Content Preferences */}
        <Card className="bg-dark-card border-gray-800">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-text-primary">Content Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label className="block text-text-primary font-medium mb-2">Niche/Industry</Label>
              <Select 
                value={settings.niche} 
                onValueChange={(value) => handleSettingChange('niche', value)}
              >
                <SelectTrigger className="bg-dark-secondary border-gray-700 text-text-primary" data-testid="select-niche">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-dark-secondary border-gray-700">
                  <SelectItem value="Productivity & Personal Development">Productivity & Personal Development</SelectItem>
                  <SelectItem value="Technology & Software">Technology & Software</SelectItem>
                  <SelectItem value="Business & Entrepreneurship">Business & Entrepreneurship</SelectItem>
                  <SelectItem value="Marketing & Sales">Marketing & Sales</SelectItem>
                  <SelectItem value="Health & Fitness">Health & Fitness</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label className="block text-text-primary font-medium mb-2">Tone of Voice</Label>
              <Select 
                value={settings.toneOfVoice} 
                onValueChange={(value) => handleSettingChange('toneOfVoice', value)}
              >
                <SelectTrigger className="bg-dark-secondary border-gray-700 text-text-primary" data-testid="select-tone">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-dark-secondary border-gray-700">
                  <SelectItem value="Professional">Professional</SelectItem>
                  <SelectItem value="Casual & Friendly">Casual & Friendly</SelectItem>
                  <SelectItem value="Inspiring & Motivational">Inspiring & Motivational</SelectItem>
                  <SelectItem value="Educational">Educational</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label className="block text-text-primary font-medium mb-2">Posting Frequency</Label>
              <Select 
                value={settings.postingFrequency} 
                onValueChange={(value) => handleSettingChange('postingFrequency', value)}
              >
                <SelectTrigger className="bg-dark-secondary border-gray-700 text-text-primary" data-testid="select-frequency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-dark-secondary border-gray-700">
                  <SelectItem value="3 times per day">3 times per day</SelectItem>
                  <SelectItem value="2 times per day">2 times per day</SelectItem>
                  <SelectItem value="1 time per day">1 time per day</SelectItem>
                  <SelectItem value="5 times per week">5 times per week</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Approval Rules */}
        <Card className="bg-dark-card border-gray-800">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-text-primary">Approval Rules</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-text-primary font-medium">Auto-approve posts</Label>
                <p className="text-text-secondary text-sm">Automatically approve AI-generated posts that meet quality criteria</p>
              </div>
              <Switch
                checked={settings.autoApprove}
                onCheckedChange={(checked) => handleSettingChange('autoApprove', checked)}
                data-testid="switch-auto-approve"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-text-primary font-medium">Require manual review</Label>
                <p className="text-text-secondary text-sm">All posts must be manually reviewed before scheduling</p>
              </div>
              <Switch
                checked={settings.manualReview}
                onCheckedChange={(checked) => handleSettingChange('manualReview', checked)}
                data-testid="switch-manual-review"
              />
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button 
            onClick={handleSaveSettings}
            disabled={updateSettingsMutation.isPending}
            className="bg-electric-blue hover:bg-electric-blue-dark font-medium px-8 py-3"
            data-testid="button-save-settings"
          >
            <Save className="w-4 h-4 mr-2" />
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  );
}
