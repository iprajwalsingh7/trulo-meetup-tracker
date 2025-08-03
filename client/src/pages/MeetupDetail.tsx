import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Meetup, LocationUpdate, ActiveUser } from '../types';
import { meetupsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import MapComponent from '../components/Map/MapComponent';
import socketService from '../services/socket';
import { toast } from 'react-toastify';

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const Header = styled.div`
  background: white;
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
`;

const Title = styled.h1`
  color: #333;
  margin: 0 0 1rem 0;
`;

const Description = styled.p`
  color: #666;
  margin: 0 0 1.5rem 0;
  font-size: 1.1rem;
  line-height: 1.6;
`;

const MetaInfo = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const MetaItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #666;
  font-size: 0.9rem;
`;

const StatusBadge = styled.span<{ status: string }>`
  display: inline-block;
  padding: 0.5rem 1rem;
  border-radius: 25px;
  font-size: 0.9rem;
  font-weight: 500;
  text-transform: capitalize;
  
  ${props => {
    switch (props.status) {
      case 'scheduled':
        return 'background: #e3f2fd; color: #1976d2;';
      case 'active':
        return 'background: #e8f5e8; color: #4caf50;';
      case 'completed':
        return 'background: #f3e5f5; color: #9c27b0;';
      case 'cancelled':
        return 'background: #ffebee; color: #f44336;';
      default:
        return 'background: #f5f5f5; color: #666;';
    }
  }}
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' | 'danger' }>`
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;

  ${props => {
    switch (props.variant) {
      case 'primary':
        return `
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          &:hover:not(:disabled) { transform: translateY(-2px); }
        `;
      case 'danger':
        return `
          background: #f44336;
          color: white;
          &:hover:not(:disabled) { background: #d32f2f; }
        `;
      default:
        return `
          background: #f5f5f5;
          color: #666;
          border: 1px solid #ddd;
          &:hover:not(:disabled) { background: #e9e9e9; }
        `;
    }
  }}

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const ContentGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 2rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const MapSection = styled.div`
  background: white;
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
`;

const Sidebar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const ParticipantsCard = styled.div`
  background: white;
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
`;

const CardTitle = styled.h3`
  color: #333;
  margin: 0 0 1rem 0;
`;

const ParticipantsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const ParticipantItem = styled.div<{ isOnline?: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 8px;
  background: ${props => props.isOnline ? '#e8f5e8' : '#f9f9f9'};
  border-left: 4px solid ${props => props.isOnline ? '#4caf50' : '#ddd'};
`;

const OnlineIndicator = styled.div<{ isOnline: boolean }>`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${props => props.isOnline ? '#4caf50' : '#ccc'};
`;

const ParticipantInfo = styled.div`
  flex: 1;
`;

const ParticipantName = styled.div`
  font-weight: 500;
  color: #333;
`;

const ParticipantStatus = styled.div`
  font-size: 0.8rem;
  color: #666;
  text-transform: capitalize;
`;

const LocationButton = styled(Button)`
  width: 100%;
  margin-top: 1rem;
`;

const MeetupDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [meetup, setMeetup] = useState<Meetup | null>(null);
  const [loading, setLoading] = useState(true);
  const [userLocations, setUserLocations] = useState<Map<string, LocationUpdate>>(new Map());
  const [activeUsers, setActiveUsers] = useState<ActiveUser[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const [watchId, setWatchId] = useState<number | null>(null);

  useEffect(() => {
    if (id) {
      fetchMeetup(id);
    }
  }, [id]);

  useEffect(() => {
    if (meetup && user) {
      // Join the meetup room
      socketService.joinMeetup(meetup._id);

      // Set up socket listeners
      socketService.onLocationUpdated((data) => {
        setUserLocations(prev => new Map(prev.set(data.userId, data)));
      });

      socketService.onActiveUsers((users) => {
        setActiveUsers(users);
      });

      socketService.onUserJoined((data) => {
        toast.info(`User joined the meetup`);
        socketService.getActiveUsers(meetup._id);
      });

      socketService.onUserLeft((data) => {
        toast.info(`User left the meetup`);
        setUserLocations(prev => {
          const newMap = new Map(prev);
          newMap.delete(data.userId);
          return newMap;
        });
      });

      // Get initial active users
      socketService.getActiveUsers(meetup._id);

      return () => {
        socketService.leaveMeetup(meetup._id);
        socketService.offLocationUpdated();
        socketService.offActiveUsers();
        socketService.offUserJoined();
        socketService.offUserLeft();
      };
    }
  }, [meetup, user]);

  const fetchMeetup = async (meetupId: string) => {
    try {
      setLoading(true);
      const response = await meetupsAPI.getById(meetupId);
      setMeetup(response.meetup);
    } catch (error: any) {
      toast.error('Failed to fetch meetup details');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const startLocationTracking = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by this browser');
      return;
    }

    const id = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        if (meetup) {
          socketService.updateLocation({ latitude, longitude, meetupId: meetup._id });
        }
      },
      (error) => {
        console.error('Location tracking error:', error);
        toast.error('Failed to get location');
        setIsTracking(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      }
    );

    setWatchId(id);
    setIsTracking(true);
    toast.success('Location tracking started');
  };

  const stopLocationTracking = () => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
    setIsTracking(false);
    toast.info('Location tracking stopped');
  };

  const handleLocationUpdate = (location: { latitude: number; longitude: number }) => {
    if (meetup) {
      socketService.updateLocation({ ...location, meetupId: meetup._id });
    }
  };

  const handleStartMeetup = async () => {
    if (!meetup) return;
    
    try {
      await meetupsAPI.updateStatus(meetup._id, 'active');
      setMeetup(prev => prev ? { ...prev, status: 'active' } : null);
      toast.success('Meetup started!');
    } catch (error: any) {
      toast.error('Failed to start meetup');
    }
  };

  const handleEndMeetup = async () => {
    if (!meetup) return;
    
    try {
      await meetupsAPI.updateStatus(meetup._id, 'completed');
      setMeetup(prev => prev ? { ...prev, status: 'completed' } : null);
      stopLocationTracking();
      toast.success('Meetup ended!');
    } catch (error: any) {
      toast.error('Failed to end meetup');
    }
  };

  const handleLeaveMeetup = async () => {
    if (!meetup) return;
    
    try {
      await meetupsAPI.leave(meetup._id);
      toast.success('Left meetup successfully');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error('Failed to leave meetup');
    }
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isCreator = meetup && user && meetup.creator._id === user._id;
  const canStartTracking = meetup?.status === 'active' && meetup.settings.allowLocationSharing;

  if (loading) {
    return (
      <Container>
        <div style={{ textAlign: 'center', padding: '4rem' }}>Loading meetup...</div>
      </Container>
    );
  }

  if (!meetup) {
    return (
      <Container>
        <div style={{ textAlign: 'center', padding: '4rem' }}>Meetup not found</div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>{meetup.title}</Title>
        {meetup.description && <Description>{meetup.description}</Description>}
        
        <MetaInfo>
          <MetaItem>📅 {formatDate(meetup.scheduledTime)}</MetaItem>
          <MetaItem>⏱️ {meetup.duration} minutes</MetaItem>
          <MetaItem>👤 Created by {meetup.creator.displayName}</MetaItem>
          {meetup.location?.name && (
            <MetaItem>📍 {meetup.location.name}</MetaItem>
          )}
          {meetup.inviteCode && (
            <MetaItem>🔗 Code: {meetup.inviteCode}</MetaItem>
          )}
        </MetaInfo>

        <div style={{ marginBottom: '1rem' }}>
          <StatusBadge status={meetup.status}>{meetup.status}</StatusBadge>
        </div>

        <ButtonGroup>
          {isCreator && meetup.status === 'scheduled' && (
            <Button variant="primary" onClick={handleStartMeetup}>
              Start Meetup
            </Button>
          )}
          
          {isCreator && meetup.status === 'active' && (
            <Button variant="danger" onClick={handleEndMeetup}>
              End Meetup
            </Button>
          )}
          
          {canStartTracking && (
            <Button
              variant={isTracking ? 'secondary' : 'primary'}
              onClick={isTracking ? stopLocationTracking : startLocationTracking}
            >
              {isTracking ? 'Stop Tracking' : 'Start Location Tracking'}
            </Button>
          )}
          
          {!isCreator && (
            <Button variant="secondary" onClick={handleLeaveMeetup}>
              Leave Meetup
            </Button>
          )}
          
          <Button variant="secondary" onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </Button>
        </ButtonGroup>
      </Header>

      <ContentGrid>
        <MapSection>
          <CardTitle>Live Location Map</CardTitle>
          {user && (
            <MapComponent
              userLocations={userLocations}
              currentUser={user}
              onLocationUpdate={handleLocationUpdate}
            />
          )}
        </MapSection>

        <Sidebar>
          <ParticipantsCard>
            <CardTitle>Participants ({meetup.participants.length})</CardTitle>
            <ParticipantsList>
              {meetup.participants.map((participant) => {
                const isOnline = activeUsers.some(u => u.userId === participant.user._id);
                return (
                  <ParticipantItem key={participant.user._id} isOnline={isOnline}>
                    <OnlineIndicator isOnline={isOnline} />
                    <ParticipantInfo>
                      <ParticipantName>{participant.user.displayName}</ParticipantName>
                      <ParticipantStatus>{participant.status}</ParticipantStatus>
                    </ParticipantInfo>
                  </ParticipantItem>
                );
              })}
            </ParticipantsList>
          </ParticipantsCard>
        </Sidebar>
      </ContentGrid>
    </Container>
  );
};

export default MeetupDetail;