# Use the official Node.js image as a base image
FROM node:lts

# Create and change to the app directory
WORKDIR /user/src/app

# Copy both backend and frontend application code
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

# Install dependencies for root
RUN npm install
# Install dependencies that need to be global, like concurrently
RUN npm install -g concurrently

# Install dependencies for backend
RUN cd backend && npm install
# Install backend dependencies that need to be global, like nodemon
RUN cd backend && npm install -g nodemon

# Install dependencies for frontend
RUN cd frontend && npm install
RUN cd frontend && npm install react-router-dom

# Copy the rest of the application's code
COPY . .

# Expose the port the app runs on
EXPOSE 3000
EXPOSE 5173

# Run the application by calling the customly defined script
# Note that in app root's package.json, the script cmd "start" uses concurrently to run both fr and bk.
#      Also, adding command: /bin/sh -c "cd /user/src/app/backend && npm run dev &
#                                       cd /user/src/app/frontend && npm run dev"
#      under the service in docker-composer.yml is equivalent, if we want to retire concurrently package.
CMD ["npm", "start"]