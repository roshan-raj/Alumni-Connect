/** Shapes of the JSON the API sends back. Mirrors the Mongoose models in api/src/models. */

export type Role = 'member' | 'admin';

export interface User {
  id: string;
  email: string;
  username: string;
  role: Role;
  usn: string;
  phone: string;
  /** ISO date string. */
  dob: string;
  branch: string;
  location: string;
  classOf: number;
  createdAt: string;
}

export interface Post {
  id: string;
  /** Missing on anonymous posts, so they can't be traced back to a member. */
  author?: string;
  authorName: string;
  anonymous: boolean;
  title: string;
  content: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone?: string;
  email: string;
  message: string;
  createdAt: string;
}

export interface Stats {
  members: number;
  posts: number;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
  usn: string;
  phone: string;
  dob: string;
  branch: string;
  location: string;
  classOf: number;
}
