import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Meetup } from '../types';
import { meetupsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CreateMeetupForm from '../components/Meetup/CreateMeetupForm';
import { toast } from 'react-toastify';

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const Title = styled.h1`
  color: #333;
  margin: 0;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' }>`
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;

  ${props => props.variant === 'primary' ? `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;

    &:hover:not(:disabled) {
      transform: translateY(-2px);
    }
  ` : `
    background: #f5f5f5;
    color: #666;
    border: 1px solid #ddd;

    &:hover:not(:disabled) {
      background: #e9e9e9;
    }
  `}

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const MeetupsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 2rem;
  margin-top: 2rem;
`;

const MeetupCard = styled.div`
  background: white;
  border-radius: 15px;
  padding: 1.5rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s ease;
  cursor: pointer;

  &:hover {
    transform: translateY(-5px);
  }
`;

const MeetupTitle = styled.h3`
  color: #333;
  margin: 0 0 0.5rem 0;
  font-size: 1.2rem;
`;

const MeetupDescription = styled.p`
  color: #666;
  margin: 0 0 1rem 0;
  font-size: 0.9rem;
  line-height: 1.4;
`;

const MeetupMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: #888;
`;

const StatusBadge = styled.span<{ status: string }>`
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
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

const EmptyState = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: #666;
`;

const EmptyStateTitle = styled.h3`
  margin: 0 0 1rem 0;
  color: #333;
`;

const EmptyStateText = styled.p`
  margin: 0 0 2rem 0;
  font-size: 1.1rem;
`;

const JoinSection = styled.div`
  background: white;
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
`;

const JoinTitle = styled.h3`
  color: #333;
  margin: 0 0 1rem 0;
`;

const JoinForm = styled.form`
  display: flex;
  gap: 1rem;
  align-items: flex-end;
`;

const JoinInput = styled.input`
  flex: 1;
  padding: 0.75rem;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;

  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const Dashboard: React.FC = () => {
  const [meetups, setMeetups] = useState<Meetup[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [joiningMeetup, setJoiningMeetup] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchMeetups();
  }, []);

  const fetchMeetups = async () => {
    try {
      setLoading(true);
      const response = await meetupsAPI.getAll();
      setMeetups(response.meetups);
    } catch (error: any) {
      toast.error('Failed to fetch meetups');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSuccess = () => {
    setShowCreateForm(false);
    fetchMeetups();
  };

  const handleMeetupClick = (meetup: Meetup) => {
    navigate(`/meetup/${meetup._id}`);
  };

  const handleJoinMeetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;

    try {
      setJoiningMeetup(true);
      await meetupsAPI.joinByInviteCode(inviteCode.trim().toUpperCase());
      toast.success('Successfully joined meetup!');
      setInviteCode('');
      fetchMeetups();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to join meetup');
    } finally {
      setJoiningMeetup(false);
    }
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (showCreateForm) {
    return (
      <Container>
        <CreateMeetupForm
          onSuccess={handleCreateSuccess}
          onCancel={() => setShowCreateForm(false)}
        />
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>Welcome back, {user?.displayName}!</Title>
        <ButtonGroup>
          <Button variant="secondary" onClick={() => setShowCreateForm(true)}>
            Create Meetup
          </Button>
        </ButtonGroup>
      </Header>

      <JoinSection>
        <JoinTitle>Join a Meetup</JoinTitle>
        <JoinForm onSubmit={handleJoinMeetup}>
          <JoinInput
            type="text"
            placeholder="Enter invite code"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            disabled={joiningMeetup}
          />
          <Button type="submit" variant="primary" disabled={joiningMeetup || !inviteCode.trim()}>
            {joiningMeetup ? 'Joining...' : 'Join'}
          </Button>
        </JoinForm>
      </JoinSection>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>Loading meetups...</div>
      ) : meetups.length === 0 ? (
        <EmptyState>
          <EmptyStateTitle>No meetups yet</EmptyStateTitle>
          <EmptyStateText>
            Create your first meetup or join one using an invite code!
          </EmptyStateText>
          <Button variant="primary" onClick={() => setShowCreateForm(true)}>
            Create Your First Meetup
          </Button>
        </EmptyState>
      ) : (
        <MeetupsGrid>
          {meetups.map((meetup) => (
            <MeetupCard key={meetup._id} onClick={() => handleMeetupClick(meetup)}>
              <MeetupTitle>{meetup.title}</MeetupTitle>
              {meetup.description && (
                <MeetupDescription>{meetup.description}</MeetupDescription>
              )}
              <MeetupMeta>
                <div>📅 {formatDate(meetup.scheduledTime)}</div>
                <div>👥 {meetup.participants.length} participants</div>
                <div>👤 Created by {meetup.creator.displayName}</div>
                {meetup.location?.name && (
                  <div>📍 {meetup.location.name}</div>
                )}
                {meetup.inviteCode && (
                  <div>🔗 Code: {meetup.inviteCode}</div>
                )}
                <div>
                  <StatusBadge status={meetup.status}>{meetup.status}</StatusBadge>
                </div>
              </MeetupMeta>
            </MeetupCard>
          ))}
        </MeetupsGrid>
      )}
    </Container>
  );
};

export default Dashboard;