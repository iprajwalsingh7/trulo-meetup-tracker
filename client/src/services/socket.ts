import { io, Socket } from 'socket.io-client';
import { LocationUpdate, ActiveUser } from '../types';

class SocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  connect(token: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
        auth: {
          token,
        },
        transports: ['websocket', 'polling'],
      });

      this.socket.on('connect', () => {
        console.log('Connected to server');
        this.reconnectAttempts = 0;
        resolve();
      });

      this.socket.on('connect_error', (error) => {
        console.error('Connection error:', error);
        reject(error);
      });

      this.socket.on('disconnect', (reason) => {
        console.log('Disconnected from server:', reason);
        if (reason === 'io server disconnect') {
          // Server disconnected, try to reconnect
          this.handleReconnect();
        }
      });

      // Set up error handling
      this.socket.on('error', (error) => {
        console.error('Socket error:', error);
      });
    });
  }

  private handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      
      setTimeout(() => {
        if (this.socket) {
          this.socket.connect();
        }
      }, 1000 * this.reconnectAttempts);
    } else {
      console.error('Max reconnection attempts reached');
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Meetup events
  joinMeetup(meetupId: string) {
    if (this.socket) {
      this.socket.emit('join_meetup', meetupId);
    }
  }

  leaveMeetup(meetupId: string) {
    if (this.socket) {
      this.socket.emit('leave_meetup', meetupId);
    }
  }

  // Location events
  updateLocation(data: { latitude: number; longitude: number; meetupId: string }) {
    if (this.socket) {
      this.socket.emit('location_update', data);
    }
  }

  getActiveUsers(meetupId: string) {
    if (this.socket) {
      this.socket.emit('get_active_users', meetupId);
    }
  }

  // Event listeners
  onUserJoined(callback: (data: { userId: string; timestamp: Date }) => void) {
    if (this.socket) {
      this.socket.on('user_joined', callback);
    }
  }

  onUserLeft(callback: (data: { userId: string; timestamp: Date }) => void) {
    if (this.socket) {
      this.socket.on('user_left', callback);
    }
  }

  onLocationUpdated(callback: (data: LocationUpdate) => void) {
    if (this.socket) {
      this.socket.on('location_updated', callback);
    }
  }

  onActiveUsers(callback: (users: ActiveUser[]) => void) {
    if (this.socket) {
      this.socket.on('active_users', callback);
    }
  }

  // Remove event listeners
  offUserJoined() {
    if (this.socket) {
      this.socket.off('user_joined');
    }
  }

  offUserLeft() {
    if (this.socket) {
      this.socket.off('user_left');
    }
  }

  offLocationUpdated() {
    if (this.socket) {
      this.socket.off('location_updated');
    }
  }

  offActiveUsers() {
    if (this.socket) {
      this.socket.off('active_users');
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

export const socketService = new SocketService();
export default socketService;