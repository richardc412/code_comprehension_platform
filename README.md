# Coding? Explain Yourself!

A code comprehension assessment platform that helps teachers evaluate students' understanding of programming concepts through AI-powered code generation and automated testing.

## Project Summary

**Coding? Explain Yourself!** is an educational web application designed to assess and improve students' code comprehension skills. The platform uses AI (Ollama/Anthropic) to generate code from students' plain English descriptions, then automatically tests the generated code against predefined test suites to evaluate comprehension accuracy.

### Key Features

- **Student Portal**: Students describe given functions in plain English, and the AI generates code matching their descriptions
- **Teacher Dashboard**: Teachers can manage classes, review student submissions, and monitor progress
- **Automated Assessment**: Generated code is automatically tested against predefined functions to evaluate comprehension
- **User Authentication**: Secure login system supporting both student and teacher accounts
- **Progress Tracking**: Comprehensive tracking of student submissions, scores, and performance metrics
- **Code Validation**: Backend code validator tests generated code for correctness

### Architecture

- **Frontend**: React application built with Vite, providing an intuitive UI for students and teachers
- **Backend**: Express.js API server handling data interactions, code validation, and LLM integration
- **Database**: SQLite database storing user data, submissions, class information, and test suites
- **AI Integration**: Supports both Ollama (open-source) and Anthropic Claude for code generation
- **Testing**: Comprehensive test suites using Mocha for backend and Jest for frontend

## Team Members

Brandon Kato, Jade Duan, Richard Cao, Samuel Salitra, Vivaan Wadhwa.

## Tech Stack

- **Frontend**: React, Vite, React Router
- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **AI/LLM**: Ollama (llama3), Anthropic Claude
- **Testing**: Mocha, Jest, Chai, Sinon
- **Deployment**: Docker, Docker Compose

## Prerequisites

- Node.js (LTS version recommended)
- npm or yarn
- Docker and Docker Compose (for Docker setup)
- SQLite3 (for database management)

## How to Run the Application

### Option 1: Docker Setup (Recommended)

The easiest way to run the application is using Docker Compose, which handles all dependencies and services automatically.

1. **Clone the repository**:

   ```bash
   git clone <repository-url>
   cd code_comprehension_platform
   ```

2. **Set up environment variables**:

   - Create a `.env` file in the root directory
   - Add your configuration (see Environment Setup below)

3. **Start the application**:

   ```bash
   docker-compose up
   ```

4. **Access the application**:
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:3000`
   - Unit Tests: `http://localhost:3000/unitTests.html`

The Docker setup automatically:

- Starts the Ollama LLM service
- Builds and runs both frontend and backend
- Sets up all necessary dependencies

### Option 2: Native Development Setup

For local development without Docker:

1. **Install dependencies**:

   ```bash
   # Install root dependencies
   npm install

   # Install backend dependencies
   cd backend
   npm install
   cd ..

   # Install frontend dependencies
   cd frontend
   npm install
   cd ..
   ```

2. **Set up environment variables**:

   - Create a `.env` file in the root directory
   - Configure `LLM_SERVICE` (set to `a` for Anthropic, or any other value for Ollama)
   - Add API keys if using Anthropic

3. **Start Ollama service** (if using Ollama):

   ```bash
   # Make sure Ollama is running on port 11434
   # Or use Docker: docker run -d -p 11434:11434 langchain4j/ollama-llama3:latest
   ```

4. **Initialize the database**:

   ```bash
   npm run db
   # Or manually:
   cd backend/files
   sqlite3 app_data.db < initialize_app_data.sql
   ```

5. **Start the application**:

   ```bash
   npm start
   ```

   This will concurrently run:

   - Backend server on `http://localhost:3000`
   - Frontend dev server on `http://localhost:5173`

### Environment Setup

Create a `.env` file in the root directory with the following variables:

```env
LLM_SERVICE=o          # 'a' for Anthropic, 'o' or any other value for Ollama
ANTHROPIC_API_KEY=    # Required if using Anthropic (set to 'apikeyhere' or your actual key)
NODE_ENV=development
```

For Docker setup, the environment is configured in `docker-compose.yml`.

## Database Management

### Initialize/Reset Database

To initialize or refresh the database with standard tables and values:

```bash
npm run db
```

Or manually:

```bash
cd backend/files
sqlite3 app_data.db < initialize_app_data.sql
```

### Test Data

To load test data:

```bash
cd backend/files
sqlite3 app_data.db < initialize_test_data.sql
```

## Testing

Run tests for different parts of the application:

```bash
# Run all tests (root level)
npm test

# Run backend tests only
cd backend
npm test

# Run frontend tests only
cd frontend
npm test
```

## Switching LLM Models

### Native Development

Edit the `.env` file in the root directory:

- Set `LLM_SERVICE=a` for Anthropic Claude
- Set `LLM_SERVICE=o` (or any other value) for Ollama

### Docker Setup

Edit `docker-compose.yml`:

1. Change `LLM_SERVICE=<value>` in the app service's environment section
2. Update the ollama service image if needed (currently `langchain4j/ollama-llama3:latest`)

## Sample Login Credentials

For testing purposes:

- **Username**: `test`
- **Password**: `123456`

## Project Structure

```
code_comprehension_platform/
├── backend/              # Express.js backend server
│   ├── src/             # Backend source code
│   ├── files/           # Database files and initialization scripts
│   └── test/            # Backend tests
├── frontend/            # React frontend application
│   ├── src/             # Frontend source code
│   │   ├── components/  # React components
│   │   └── pages/       # Page components
│   └── test/            # Frontend tests
├── docker-compose.yml   # Docker Compose configuration
├── Dockerfile           # Docker image definition
└── package.json         # Root package.json with scripts
```

## Development Notes

- The backend API runs on port 3000
- The frontend dev server runs on port 5173 (Vite default)
- The Ollama service runs on port 11434
- Database file: `backend/files/app_data.db`
- Backend uses JWT tokens for authentication
- Frontend uses React Router for navigation

## Additional Resources

- Unit tests interface: `http://localhost:3000/unitTests.html`
- Backend API endpoints are defined in `backend/src/index.js`
- Frontend routes are configured in `frontend/src/App.jsx`
