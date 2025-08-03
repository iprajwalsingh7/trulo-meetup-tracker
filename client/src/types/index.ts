export interface User {
  _id: string;
  username: string;
  email: string;
  displayName: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen: Date;
  friends: string[];
  meetups: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Meetup {
  _id: string;
  title: string;
  description?: string;
  creator: User;
  participants: Participant[];
  location?: {
    name?: string;
    address?: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  scheduledTime: Date;
  duration: number;
  status: 'scheduled' | 'active' | 'completed' | 'cancelled';
  isPrivate: boolean;
  inviteCode?: string;
  settings: {
    allowLocationSharing: boolean;
    autoStartTracking: boolean;
    notifyOnArrival: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface Participant {
  user: User;
  status: 'invited' | 'accepted' | 'declined';
  joinedAt: Date;
}

export interface LocationUpdate {
  userId: string;
  latitude: number;
  longitude: number;
  timestamp: Date;
}

export interface ActiveUser {
  userId: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  lastSeen: Date;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
}

export interface CreateMeetupData {
  title: string;
  description?: string;
  location?: {
    name?: string;
    address?: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  scheduledTime: Date;
  duration?: number;
  isPrivate?: boolean;
  settings?: {
    allowLocationSharing?: boolean;
    autoStartTracking?: boolean;
    notifyOnArrival?: boolean;
  };
}