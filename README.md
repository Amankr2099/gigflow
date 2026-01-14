# GigFlow

GigFlow is a mini-freelance marketplace platform that connects freelancers with clients. It allows users to post gigs, place bids, and manage the hiring process with a secure and atomic workflow.

## Features

- **User Authentication**: Secure registration and login using JWT and HTTP-only cookies.
- **Gig Management**: Users can create and view gigs.
- **Hiring Logic**: 
  - Freelancers can bid on gigs.
  - Clients can review bids and hire freelancers.
  - Atomic hiring process ensures status consistency (Pending -> Hired).
- **Real-time Updates**: Real-time notifications and updates using Socket.io.
- **Responsiveness**: Modern UI built with React and TailwindCSS.

## Tech Stack

- **Frontend**: React (Vite), TailwindCSS, React Router, Socket.io-client, Axios
- **Backend**: Node.js, Express.js, Socket.io
- **Database**: MongoDB (Mongoose)
- **Authentication**: JSON Web Tokens (JWT), BcryptJS, Cookie-Parser

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (Local or Atlas URI)

## Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd gigFlow
   ```

2. **Backend Setup**
   
   Navigate to the server directory and install dependencies:
   ```bash
   cd server
   npm install
   ```

   Create a `.env` file in the `server` directory with the following variables:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   NODE_ENV=development
   ```

   Start the server:
   ```bash
   npm run dev
   ```

3. **Frontend Setup**

   Open a new terminal, navigate to the client directory and install dependencies:
   ```bash
   cd client
   npm install
   ```

   Start the development server:
   ```bash
   npm run dev
   ```

4. **Access the App**
   Open your browser and navigate to `http://localhost:5173` (or the port shown in your terminal).

## Scripts

**Server**
- `npm start`: Run the server in production mode
- `npm run dev`: Run the server with Nodemon for development

**Client**
- `npm run dev`: Start Vite development server
- `npm run build`: Build for production
- `npm run lint`: Run ESLint
