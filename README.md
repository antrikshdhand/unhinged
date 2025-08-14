# UnHinged 
Fri-13-16-11

**UnHinged** is a web-based social matching platform inspired by dating apps like Hinge, but focused entirely on building platonic friendships.  
Users create profiles with photos and prompts, browse other profiles, and make connections through mutual “likes.”  
Once matched, users can chat in real time and receive live notifications.


## 📋 Project Overview

### Problem Statement
Many adults find it difficult to make new friends outside of work or study environments. Existing social platforms often focus on romantic dating, leaving a gap for people looking for platonic connections. **FriendHinge** aims to provide a safe, fun, and easy-to-use platform dedicated to helping people meet like-minded friends.

### Key Features
- **User Accounts & Authentication**
  - Register, log in, and manage profiles
  - Guest accounts with limited profile views
- **Profile Creation**
  - Upload photos
  - Answer 3 conversation prompts
  - Add hobbies/interests for better matching
- **Matching & Swipes**
  - Swipe “Like” or “Pass” on other profiles
  - Automatic match creation on mutual “Like”
- **Messaging**
  - Real-time chat with matched friends
  - Live notifications for new likes, matches, and messages
- **Search & Filtering**
  - Filter potential matches by hobbies, interests, and preferences
- **Admin Panel**
  - View, update, delete, or flag user accounts
  - Review reports and take moderation actions
- **Guest User Mode**
  - Limit the number of profiles viewable per day
- **RESTful API**
  - External access to selected public data and actions (e.g., fetch hobbies, prompts, profiles with public visibility)


## 🛠 Technical Specifications

### Backend
- **Framework:** Django (Python)
- **Database:** PostgreSQL (relational SQL database)
- **Authentication:** Django authentication system with session management (cookies)  
  Optional: token-based API auth via Django REST Framework
- **Security:**
  - CSRF protection
  - XSS prevention with safe template rendering
  - ORM-based queries to prevent SQL injection

### Frontend
- **Framework:** React (SPA) with JavaScript & CSS
- **AJAX:** Dynamic updates (likes, matches, messages) without page reload
- **Real-Time:** WebSockets for live chat and notifications
- **Responsive UI:** Clear and consistent styling for desktop use

### API
- **Type:** RESTful API (GET, POST, PUT, DELETE)
- **Authentication:** Token or session-based
- **Endpoints:** Users, Profiles, Swipes, Matches, Messages, Notifications, Hobbies, Prompts

### Deployment
- **Platform:** AWS Learner Lab (Ubuntu VM)
- **Web Server:** nginx (reverse proxy) + Gunicorn (WSGI)
- **Fault Tolerance:** Auto-recovery after reboot
- **Security:** Firewall rules and secure configuration


## 📂 System Design Overview

### Core Tables (Simplified)
- **User** (auth)
- **Profile** (1:1 with User)
- **Photo** (linked to Profile)
- **PromptTemplate** & **PromptAnswer**
- **HobbyTag** & **UserHobby**
- **Swipe** & **Match**
- **Message**
- **Notification**
- **Report** & **AdminAction**
- **GuestSession** & **ProfileView**
- **ApiClient** & **ApiToken** (optional)


## 👥 Team Roles & Responsibilities

**1. Project Manager & UX-Lead** – *Asmi*
- Oversee project timeline and deliverables
- Define MVP scope, roadmap, and user stories.
- Conduct user research and usability testing.
- Work closely with the designer and developers to ensure a smooth user experience.
- Manage AWS deployment backend setup

**2. Frontend Lead & Integration Engineer** – *Nupur*
- Build React SPA components for profile feed, matches, and messaging
- Implement AJAX requests to API
- Style UI with CSS and responsive design

**3. Real-Time & Notifications Developer** – *Tanya*
- Set up WebSocket server for chat and notifications
- Integrate live updates for messages, likes, and matches
- Optimize front-end state updates with React hooks or Redux

**4. Database & Backend Developer** – *Antriksh*
- Design and maintain PostgreSQL schema
- Write and optimize queries
- Implement API endpoints for swipes, matches, hobbies, prompts
- Ensure API security and validation

**5. Testing & DevOps Engineer** – *Aaron*
- Write unit, integration, and functional tests
- Set up CI/CD workflows with GitHub Actions
- Configure nginx, Gunicorn, and SSL on AWS
- Monitor logs and ensure deployment reliability


## 🚀 Setup & Run

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL 14+
- AWS Learner Lab account (deployment)

