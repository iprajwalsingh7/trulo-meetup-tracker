import React, { useState } from 'react';
import styled from 'styled-components';
import { CreateMeetupData } from '../../types';
import { meetupsAPI } from '../../services/api';
import { toast } from 'react-toastify';

const FormContainer = styled.div`
  background: white;
  padding: 2rem;
  border-radius: 15px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  max-width: 600px;
  margin: 0 auto;
`;

const Title = styled.h2`
  color: #333;
  margin-bottom: 2rem;
  text-align: center;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-weight: 500;
  color: #555;
  font-size: 0.9rem;
`;

const Input = styled.input`
  padding: 0.75rem;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s ease;

  &:focus {
    outline: none;
    border-color: #667eea;
  }

  &:disabled {
    background-color: #f5f5f5;
    cursor: not-allowed;
  }
`;

const TextArea = styled.textarea`
  padding: 0.75rem;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;
  min-height: 100px;
  resize: vertical;
  font-family: inherit;
  transition: border-color 0.2s ease;

  &:focus {
    outline: none;
    border-color: #667eea;
  }

  &:disabled {
    background-color: #f5f5f5;
    cursor: not-allowed;
  }
`;

const CheckboxGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Checkbox = styled.input`
  width: 18px;
  height: 18px;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1rem;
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

const LocationSection = styled.div`
  border: 1px solid #e1e5e9;
  border-radius: 8px;
  padding: 1rem;
  background: #f9f9f9;
`;

const LocationTitle = styled.h4`
  margin: 0 0 1rem 0;
  color: #333;
`;

interface CreateMeetupFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

const CreateMeetupForm: React.FC<CreateMeetupFormProps> = ({ onSuccess, onCancel }) => {
  const [formData, setFormData] = useState<CreateMeetupData>({
    title: '',
    description: '',
    scheduledTime: new Date(),
    duration: 120,
    isPrivate: false,
    location: {
      name: '',
      address: '',
    },
    settings: {
      allowLocationSharing: true,
      autoStartTracking: false,
      notifyOnArrival: true,
    },
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      
      if (name.startsWith('settings.')) {
        const settingName = name.split('.')[1];
        setFormData(prev => ({
          ...prev,
          settings: {
            ...prev.settings!,
            [settingName]: checked,
          },
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          [name]: checked,
        }));
      }
    } else if (name.startsWith('location.')) {
      const locationField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        location: {
          ...prev.location!,
          [locationField]: value,
        },
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'number' ? parseInt(value) || 0 : value,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await meetupsAPI.create(formData);
      toast.success('Meetup created successfully!');
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create meetup');
    } finally {
      setIsLoading(false);
    }
  };

  // Format datetime-local input value
  const formatDateTimeLocal = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  return (
    <FormContainer>
      <Title>Create New Meetup</Title>
      <Form onSubmit={handleSubmit}>
        <InputGroup>
          <Label htmlFor="title">Meetup Title *</Label>
          <Input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            disabled={isLoading}
            placeholder="Enter meetup title"
          />
        </InputGroup>

        <InputGroup>
          <Label htmlFor="description">Description</Label>
          <TextArea
            id="description"
            name="description"
            value={formData.description || ''}
            onChange={handleChange}
            disabled={isLoading}
            placeholder="Describe your meetup..."
          />
        </InputGroup>

        <InputGroup>
          <Label htmlFor="scheduledTime">Scheduled Time *</Label>
          <Input
            type="datetime-local"
            id="scheduledTime"
            name="scheduledTime"
            value={formatDateTimeLocal(new Date(formData.scheduledTime))}
            onChange={(e) => setFormData(prev => ({ ...prev, scheduledTime: new Date(e.target.value) }))}
            required
            disabled={isLoading}
          />
        </InputGroup>

        <InputGroup>
          <Label htmlFor="duration">Duration (minutes)</Label>
          <Input
            type="number"
            id="duration"
            name="duration"
            value={formData.duration || 120}
            onChange={handleChange}
            disabled={isLoading}
            min="30"
            step="30"
          />
        </InputGroup>

        <LocationSection>
          <LocationTitle>Location (Optional)</LocationTitle>
          <InputGroup>
            <Label htmlFor="location.name">Location Name</Label>
            <Input
              type="text"
              id="location.name"
              name="location.name"
              value={formData.location?.name || ''}
              onChange={handleChange}
              disabled={isLoading}
              placeholder="e.g., Central Park"
            />
          </InputGroup>
          <InputGroup>
            <Label htmlFor="location.address">Address</Label>
            <Input
              type="text"
              id="location.address"
              name="location.address"
              value={formData.location?.address || ''}
              onChange={handleChange}
              disabled={isLoading}
              placeholder="Enter full address"
            />
          </InputGroup>
        </LocationSection>

        <InputGroup>
          <CheckboxGroup>
            <Checkbox
              type="checkbox"
              id="isPrivate"
              name="isPrivate"
              checked={formData.isPrivate || false}
              onChange={handleChange}
              disabled={isLoading}
            />
            <Label htmlFor="isPrivate">Private Meetup (invite only)</Label>
          </CheckboxGroup>
        </InputGroup>

        <LocationSection>
          <LocationTitle>Settings</LocationTitle>
          <CheckboxGroup>
            <Checkbox
              type="checkbox"
              id="settings.allowLocationSharing"
              name="settings.allowLocationSharing"
              checked={formData.settings?.allowLocationSharing || false}
              onChange={handleChange}
              disabled={isLoading}
            />
            <Label htmlFor="settings.allowLocationSharing">Allow location sharing</Label>
          </CheckboxGroup>
          
          <CheckboxGroup>
            <Checkbox
              type="checkbox"
              id="settings.autoStartTracking"
              name="settings.autoStartTracking"
              checked={formData.settings?.autoStartTracking || false}
              onChange={handleChange}
              disabled={isLoading}
            />
            <Label htmlFor="settings.autoStartTracking">Auto-start tracking</Label>
          </CheckboxGroup>
          
          <CheckboxGroup>
            <Checkbox
              type="checkbox"
              id="settings.notifyOnArrival"
              name="settings.notifyOnArrival"
              checked={formData.settings?.notifyOnArrival || false}
              onChange={handleChange}
              disabled={isLoading}
            />
            <Label htmlFor="settings.notifyOnArrival">Notify on arrival</Label>
          </CheckboxGroup>
        </LocationSection>

        <ButtonGroup>
          <Button type="button" variant="secondary" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isLoading}>
            {isLoading ? 'Creating...' : 'Create Meetup'}
          </Button>
        </ButtonGroup>
      </Form>
    </FormContainer>
  );
};

export default CreateMeetupForm;