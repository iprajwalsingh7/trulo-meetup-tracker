# Deployment Guide for Render

## Prerequisites

1. A MongoDB Atlas database (recommended for production)
2. A Render account

## Environment Variables

### Server Environment Variables (Set in Render Dashboard)

```
NODE_ENV=production
PORT=10000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_super_secure_jwt_secret_key_here_minimum_32_characters
CLIENT_URL=https://trulo-meetup-tracker.onrender.com
```

### Client Environment Variables (Create client/.env.production)

```
REACT_APP_API_URL=https://trulo-meetup-tracker.onrender.com/api
REACT_APP_SOCKET_URL=https://trulo-meetup-tracker.onrender.com
```

## Deployment Steps

### Option 1: Using render.yaml (Recommended)

1. The `CLIENT_URL` in `render.yaml` is already set to `https://trulo-meetup-tracker.onrender.com`
2. Push your code to GitHub
3. Connect your GitHub repository to Render
4. Render will automatically detect the `render.yaml` file
5. Set the sensitive environment variables (MONGODB_URI, JWT_SECRET) in the Render dashboard

### Option 2: Manual Setup

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set the following:
   - **Build Command**: `npm run render-postbuild`
   - **Start Command**: `npm start`
   - **Environment**: Node
4. Add all environment variables listed above
5. Deploy

## Important Notes

1. **MongoDB Atlas**: Make sure to whitelist Render's IP addresses or use `0.0.0.0/0` for all IPs (less secure but simpler)
2. **CORS**: The app is configured to use the `CLIENT_URL` environment variable for CORS settings
3. **Socket.IO**: The client will automatically connect to the same domain as the API in production
4. **Static Files**: The server serves the React build files in production mode

## Testing the Deployment

1. Check that the app loads at your Render URL
2. Test user registration and login
3. Test creating and joining meetups
4. Test real-time location sharing (Socket.IO functionality)

## Troubleshooting

- **Build Fails**: Check the build logs in Render dashboard
- **Socket.IO Connection Issues**: Verify CLIENT_URL environment variable is set correctly
- **Database Connection Issues**: Check MongoDB Atlas connection string and IP whitelist
- **CORS Errors**: Ensure CLIENT_URL matches your actual Render app URL