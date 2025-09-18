<br />
<div align="center">
    <img src="docs/img/icon.png" alt="Logo" width="80">
    <h3 align="center">UnHinged</h3>
    <p align="center">
        Fri-13-16-11 · ELEC3609
    </p>
</div>

**UnHinged** is a web-based dating platform built exclusively for university students, designed to cut through the noise of traditional apps and foster genuine connections. 

Instead of endless swiping and performative one-liners, _UnHinged_ encourages authentic interactions through rich profiles, shared interests, and values-based matching. With real-time chat, instant notifications, and built-in safety features like reporting and moderation, it creates a secure, student-focused space where meaningful conversations can thrive. By addressing the shortcomings of existing platforms while keeping things simple, free, and relatable, _UnHinged_ empowers students to connect naturally with peers at the same stage of life.

## Getting Started

1. Using a version manager of your choice, install the Python version listed in `.python-version`, e.g:
```
pyenv install 
```

2. Create and activate a virtual environment:
```
python -m venv .virt
source .virt/bin/activate
```

3. Install dependencies:
```
pip install -r requirements.txt
```

4. Run migrations (on first launch):
```
python unhinged/backend/manage.py migrate
```

5. Start server:
```
python unhinged/backend/manage.py runserver
```

## Key Features

### Guest Users
- View up to 5 demo profiles without registering, displayed in random order (FR-01).
- Prompted to sign up after finishing demos or attempting to connect (FR-02).

### New Users
- Secure registration with university email verification, age check (18+), and 2FA (FR-03).
- Profile setup requires 6 photos, 3 text prompts, and personal details (FR-03).
- Edit anytime – update personal info like location, degree, or lifestyle choices (FR-04).
- Change photos & prompts while always maintaining 6 photos and 3 prompts (FR-05).
- Profile preview lets users see exactly how their profile looks to others (FR-06).

### Registered Users
- Dating preferences – filter by age, gender, lifestyle, and more (FR-07).
- Profile discovery – view recommended matches one at a time (FR-08).
- Instant connections – “Connect” opens a chat (FR-09), “Reject” skips to the next profile (FR-10).
- Report profiles with a reason, flagged for admin review (FR-11).
- Messaging – real-time text chat with matches, including timestamps (FR-12).

### Admin Portal
- Restricted access – only Admin-role accounts can log in (FR-13).
- User management – search, sort, and view all user accounts (FR-14).
- Account controls – deactivate/reactivate users with logged reasons (FR-15).
- Report handling – review and resolve reports, deactivate accounts if needed (FR-16).

### Public API
- Bearer token authentication for all API endpoints (FR-17).
- Profile data access – fetch your own profile (FR-18), prompts (FR-19), and photos (FR-20).
- Error handling with clear responses for invalid tokens, missing data, or server issues (FR-17 – 20).
 
## Technical Specifications

### Backend
- **Framework:** Django (Python)
- **Database:** PostgreSQL
- **Authentication:** Django authentication system with session management (cookies)  
- **Security:**
  - CSRF protection
  - XSS prevention with safe template rendering
  - ORM-based queries to prevent SQL injection

### Frontend
- **Framework:** React with JavaScript & CSS
- **AJAX:** Dynamic updates (likes, matches, messages) without page reload
- **Real-Time:** WebSockets for live chat and notifications
- **Responsive UI:** Clear and consistent styling for desktop use

### API
- **Type:** RESTful API (GET, PUT)
- **Authentication:** Bearer
- **Endpoints:** Profiles, Prompts, Photos

### Deployment
- **Platform:** AWS Learner Lab (Ubuntu VM)
- **Web Server:** nginx (reverse proxy) + Gunicorn (WSGI)
- **Fault Tolerance:** Auto-recovery after reboot
- **Security:** Firewall rules and secure configuration

## Data Model

<img src="docs/img/erd.png" alt="Logo" width="1000">

### Core Tables

- Core User Data
  - `user` table stores authentication, contact info, profile photo, and status.
  - `user_details` captures demographics (age, height, sexuality, ethnicity, etc.).
  - `user_preferences` defines dating filters (age range, lifestyle, university, religion, etc.).
- Social Interactions
  - `user_impression` logs likes, rejects, and other profile interactions.
  - `chat` and `message` handle one-to-one conversations with timestamps.
  - `blocked_user` ensures users can prevent unwanted interactions.
- Safety & Moderation
  - `report` records reports against users, linked with reasons and statuses.
  - `moderation_log` tracks admin actions and outcomes.
  - Admin-only controls support deactivating/reactivating accounts.
- Profile Content
  - `photos` stores user-uploaded images with metadata.
  - `prompt_response` links users to prompts and their answers.
  - Reference tables like `gender`, `ethnicity`, `religion`, `degree_type`, and `university` provide standardised options.
- Extensibility & Integrity
  - UUIDs used as primary keys across all tables.
  - Timestamps (`created_at`, `updated_at`) ensure auditability.
  - Normalised schema makes the system scalable, consistent, and secure.

## Team Roles 

**1. Project Manager & UX-Lead** – *Asmi*
- Oversee project timeline and deliverables
- Define MVP scope, roadmap, and user stories.
- Conduct user research and usability testing.
- Work closely with the designer and developers to ensure a smooth user experience.
- Manage AWS deployment backend setup

**2. Frontend Lead** – *Nupur*
- Build React SPA components for profile feed, matches, and messaging
- Implement AJAX requests to API
- Style UI with CSS and responsive design

**3. Real-Time & Notifications Developer** – *Tanya*
- Set up WebSocket server for chat and notifications
- Integrate live updates for messages, likes, and matches
- Optimise front-end state updates with React hooks or Redux

**4. Database & Backend Developer** – *Antriksh*
- Design and maintain PostgreSQL schema
- Write and optimise queries
- Implement API endpoints for swipes, matches, hobbies, prompts
- Ensure API security and validation

**5. Testing & DevOps Engineer** – *Aaron*
- Write unit, integration, and functional tests
- Set up CI/CD workflows with GitHub Actions
- Configure nginx, Gunicorn, and SSL on AWS
- Monitor logs and ensure deployment reliability

## Contact

```
| name           | SID       | Unikey   |
|----------------|-----------|----------|
| Antriksh Dhand | 510415022 | adha5655 |
| Tanya Russo    | 530372796 | trus5447 |
| Asmi Mitra     | 520466319 | amit0629 |
| Nupur Parmar   | 550935849 | npar0553 |
| Aaron Han      | 490415007 | ahan0692 |
```

_Created for ELEC3609: Internet Software Platforms at The University of Sydney in Semester Two, 2025._
