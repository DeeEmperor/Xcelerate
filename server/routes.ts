import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPostSchema, insertIdeaSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Generate AI ideas endpoint
  app.post("/api/generate", async (req, res) => {
    try {
      const userId = "default-user"; // In a real app, get from session
      
      const sampleIdeas = [
        {
          content: "Just discovered the power of consistent posting! 🚀 Small daily actions compound into massive results. What's your consistency secret? #ProductivityTips #SocialMediaGrowth",
          topic: "Productivity",
          tone: "Professional"
        },
        {
          content: "🎯 Pro tip: Batch your content creation! Spending 2 hours on Sunday to create a week's worth of posts = stress-free weekdays. Try it and thank me later! #ContentCreation #TimeManagement",
          topic: "Productivity", 
          tone: "Professional"
        },
        {
          content: "Your comfort zone is a beautiful place, but nothing ever grows there. 🌱 Step out today and watch magic happen. What's one thing you've been avoiding that could change your life? #MotivationMonday",
          topic: "Motivation",
          tone: "Inspiring"
        }
      ];
      
      const createdIdeas = [];
      for (const ideaData of sampleIdeas) {
        const idea = await storage.createIdea(userId, ideaData);
        createdIdeas.push(idea);
      }
      
      res.json({ success: true, ideas: createdIdeas });
    } catch (error) {
      res.status(500).json({ error: "Failed to generate ideas" });
    }
  });

  // Get user ideas
  app.get("/api/ideas", async (req, res) => {
    try {
      const userId = "default-user";
      const ideas = await storage.getUserIdeas(userId);
      res.json(ideas);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch ideas" });
    }
  });

  // Approve/update idea
  app.patch("/api/ideas/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const updatedIdea = await storage.updateIdea(id, updates);
      if (!updatedIdea) {
        return res.status(404).json({ error: "Idea not found" });
      }
      
      res.json(updatedIdea);
    } catch (error) {
      res.status(500).json({ error: "Failed to update idea" });
    }
  });

  // Schedule a post
  app.post("/api/schedule", async (req, res) => {
    try {
      const userId = "default-user";
      const postData = insertPostSchema.parse(req.body);
      
      const post = await storage.createPost(userId, postData);
      const scheduledPost = await storage.updatePost(post.id, { status: "scheduled" });
      
      res.json({ success: true, post: scheduledPost });
    } catch (error) {
      res.status(500).json({ error: "Failed to schedule post" });
    }
  });

  // Get scheduled posts
  app.get("/api/schedule", async (req, res) => {
    try {
      const userId = "default-user";
      const posts = await storage.getScheduledPosts(userId);
      res.json(posts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch scheduled posts" });
    }
  });

  // Simulate posting to Twitter
  app.post("/api/post", async (req, res) => {
    try {
      const { postId } = req.body;
      
      // Simulate posting and update with mock engagement
      const updatedPost = await storage.updatePost(postId, {
        status: "published",
        publishedAt: new Date(),
        likes: Math.floor(Math.random() * 100),
        retweets: Math.floor(Math.random() * 50),
        comments: Math.floor(Math.random() * 25),
        impressions: Math.floor(Math.random() * 1000) + 500,
      });
      
      res.json({ success: true, postId: Math.random().toString(36).substr(2, 9), post: updatedPost });
    } catch (error) {
      res.status(500).json({ error: "Failed to post to Twitter" });
    }
  });

  // Get analytics data
  app.get("/api/analytics", async (req, res) => {
    try {
      const userId = "default-user";
      const analytics = await storage.getUserAnalytics(userId);
      const posts = await storage.getUserPosts(userId);
      
      // Calculate real analytics from posts
      const totalLikes = posts.reduce((sum, post) => sum + (post.likes || 0), 0);
      const totalRetweets = posts.reduce((sum, post) => sum + (post.retweets || 0), 0);
      const totalImpressions = posts.reduce((sum, post) => sum + (post.impressions || 0), 0);
      
      const updatedAnalytics = await storage.updateAnalytics(userId, {
        totalPosts: posts.length,
        totalLikes,
        totalRetweets,
        totalImpressions,
        engagementRate: totalImpressions > 0 ? `${((totalLikes + totalRetweets) / totalImpressions * 100).toFixed(1)}%` : "0%",
      });

      // Generate chart data
      const chartData = {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Engagement',
          data: [12, 19, 8, 15, 20, 14, 18],
          borderColor: '#00D4FF',
          backgroundColor: 'rgba(0, 212, 255, 0.1)',
        }]
      };

      // Find best performing post
      const bestPost = posts.sort((a, b) => (b.likes || 0) - (a.likes || 0))[0] || null;
      
      res.json({ 
        analytics: updatedAnalytics, 
        chartData,
        bestPost
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // Get user settings
  app.get("/api/settings", async (req, res) => {
    try {
      const userId = "default-user";
      const user = await storage.getUser(userId);
      
      if (!user) {
        // Create default user if doesn't exist
        const defaultUser = await storage.createUser({
          username: "johndoe",
          password: "password",
          twitterUsername: "@johndoe",
        });
        return res.json(defaultUser);
      }
      
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  // Update user settings
  app.patch("/api/settings", async (req, res) => {
    try {
      const userId = "default-user";
      const updates = req.body;
      
      const updatedUser = await storage.updateUser(userId, updates);
      res.json({ success: true, user: updatedUser });
    } catch (error) {
      res.status(500).json({ error: "Failed to update settings" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
