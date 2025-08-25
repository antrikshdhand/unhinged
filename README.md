# HeartSync
Fri-13-16-11

**HeartSync** is a modern web-based **dating platform** for building genuine connections.
Users create rich profiles with photos and short prompts, discover compatible people, and connect through mutual interest.
Once matched, they can chat in real time and receive instant notifications.

## 📋 Project Overview

### Problem Statement

Meeting compatible partners is hard outside of close circles. General social platforms aren’t optimized for intentional dating, and many apps over-emphasize superficial swiping. **HeartSync** focuses on thoughtful profiles, safe onboarding, and fast, reliable messaging so people can form real connections.

### Key Features

* **User Accounts & Authentication**

  * Email-based registration and login with verification code
  * Admin approval/verification before discovery (Registration FR-01; Admin FR-04)
  * Age-gate **18+** inferred from DoB; strong input validation
  * Session auth for web; **Bearer tokens** for the public API (Public API FR-01)
* **Guest Demo Mode**

  * View **5** predefined demo profiles in random order (Guest FR01)
  * “Connect (demo)” opens a mock chat preview
  * Registration prompt after viewing all 5 or pressing Connect (Guest FR03)
  * Demo filters are UI-only and do **not** affect results (Guest FR01-d)
* **Profile Creation & Editing**

  * Upload **4–6 photos** (≥ **1080×1080**, ≤ **5MB**); **at least one** must clearly show the user’s face (FR-01/FR-04)
  * Choose **3–5 prompts** from a catalog; responses ≤ **70 chars** (FR-03)
  * Fields include: display name, location, occupation, sexuality, ethnicity; preferences (dropdowns incl. age range)
  * Self-view matches what others see (FR-02)
* **Discovery & Actions**

  * Tap **Connect** to create a chat when there is a mutual like (User Workflow FR01)
  * **Reject** removes the profile from recommendations and loads the next (User Workflow FR02)
  * **Report** with reason; target is removed from your recommendations and queued for admin review (User Workflow FR03)
* **Messaging**

  * **Matched-only** conversations (unmatched chats do not appear)
  * Real-time updates for sender & receiver (Chats FR02), timestamps, delivery states
  * Validation: non-empty, **1–1000 chars**; guest/unmatched cannot send (Chats FR01)
  * Offline queueing + resend on reconnect; user-friendly failure messages (Chats FR05)
  * Notifications for new messages with user preference checks (Chats FR04)
* **Admin Panel**

  * Access control for Admin role with HTTPS + CSRF + audit logging (Admin FR-01, FR-12)
  * Users list/search/filter (FR-02), user detail (FR-03)
  * Approve/Reject/Verify (FR-04); Flag/Unflag (FR-05); Deactivate/Reactivate (FR-06)
  * Photo moderation remove/restore (FR-07)
  * Reports queue & resolve (dismiss/warn/remove/deactivate), bulk actions (FR-08/FR-09/FR-10)
  * Role management (grant/revoke Admin) (FR-11)
* **Public REST API** (self-service for logged-in users)

  * Auth: Bearer token required; **60 req/min** rate limit (Public API FR-01)
  * **/profile** GET/PUT with strict field validation (Public API FR-02)
  * **/photos** GET/POST/DELETE with ownership checks (Public API FR-03)
  * **/prompts** GET/PUT with catalog validation (Public API FR-04)
 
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

**2. Frontend Lead & System Integration Engineer** – *Nupur*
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
