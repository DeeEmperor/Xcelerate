import { type User, type InsertUser, type Post, type InsertPost, type Idea, type InsertIdea, type Analytics } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  // Post methods
  createPost(userId: string, post: InsertPost): Promise<Post>;
  getUserPosts(userId: string): Promise<Post[]>;
  getScheduledPosts(userId: string): Promise<Post[]>;
  updatePost(id: string, updates: Partial<Post>): Promise<Post | undefined>;
  
  // Idea methods
  createIdea(userId: string, idea: InsertIdea): Promise<Idea>;
  getUserIdeas(userId: string): Promise<Idea[]>;
  updateIdea(id: string, updates: Partial<Idea>): Promise<Idea | undefined>;
  
  // Analytics methods
  getUserAnalytics(userId: string): Promise<Analytics | undefined>;
  updateAnalytics(userId: string, analytics: Partial<Analytics>): Promise<Analytics>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private posts: Map<string, Post>;
  private ideas: Map<string, Idea>;
  private analytics: Map<string, Analytics>;

  constructor() {
    this.users = new Map();
    this.posts = new Map();
    this.ideas = new Map();
    this.analytics = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      twitterConnected: false,
      niche: insertUser.niche || "Productivity & Personal Development",
      toneOfVoice: insertUser.toneOfVoice || "Professional",
      postingFrequency: insertUser.postingFrequency || "3 times per day",
      autoApprove: insertUser.autoApprove || false,
      manualReview: insertUser.manualReview || true,
    };
    this.users.set(id, user);
    
    // Create initial analytics
    const analyticsId = randomUUID();
    const initialAnalytics: Analytics = {
      id: analyticsId,
      userId: id,
      date: new Date(),
      totalPosts: 0,
      totalLikes: 0,
      totalRetweets: 0,
      totalImpressions: 0,
      engagementRate: "0%",
    };
    this.analytics.set(id, initialAnalytics);
    
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async createPost(userId: string, insertPost: InsertPost): Promise<Post> {
    const id = randomUUID();
    const post: Post = {
      ...insertPost,
      id,
      userId,
      status: "draft",
      likes: 0,
      retweets: 0,
      comments: 0,
      impressions: 0,
      createdAt: new Date(),
      publishedAt: null,
    };
    this.posts.set(id, post);
    return post;
  }

  async getUserPosts(userId: string): Promise<Post[]> {
    return Array.from(this.posts.values()).filter(post => post.userId === userId);
  }

  async getScheduledPosts(userId: string): Promise<Post[]> {
    return Array.from(this.posts.values()).filter(
      post => post.userId === userId && post.status === "scheduled"
    );
  }

  async updatePost(id: string, updates: Partial<Post>): Promise<Post | undefined> {
    const post = this.posts.get(id);
    if (!post) return undefined;
    
    const updatedPost = { ...post, ...updates };
    this.posts.set(id, updatedPost);
    return updatedPost;
  }

  async createIdea(userId: string, insertIdea: InsertIdea): Promise<Idea> {
    const id = randomUUID();
    const idea: Idea = {
      ...insertIdea,
      id,
      userId,
      status: "pending",
      createdAt: new Date(),
    };
    this.ideas.set(id, idea);
    return idea;
  }

  async getUserIdeas(userId: string): Promise<Idea[]> {
    return Array.from(this.ideas.values()).filter(idea => idea.userId === userId);
  }

  async updateIdea(id: string, updates: Partial<Idea>): Promise<Idea | undefined> {
    const idea = this.ideas.get(id);
    if (!idea) return undefined;
    
    const updatedIdea = { ...idea, ...updates };
    this.ideas.set(id, updatedIdea);
    return updatedIdea;
  }

  async getUserAnalytics(userId: string): Promise<Analytics | undefined> {
    return this.analytics.get(userId);
  }

  async updateAnalytics(userId: string, updates: Partial<Analytics>): Promise<Analytics> {
    const existing = this.analytics.get(userId);
    const analytics: Analytics = {
      id: existing?.id || randomUUID(),
      userId,
      date: new Date(),
      totalPosts: 0,
      totalLikes: 0,
      totalRetweets: 0,
      totalImpressions: 0,
      engagementRate: "0%",
      ...existing,
      ...updates,
    };
    this.analytics.set(userId, analytics);
    return analytics;
  }
}

export const storage = new MemStorage();
