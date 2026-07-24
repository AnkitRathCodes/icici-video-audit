# Frontend PRD — Wipro × ICICI AI Video Audit

## Goal
Build a **single-page**, premium AI dashboard for an enterprise KYC Video Audit system.

Style inspiration:
- Vercel
- Linear
- Stripe
- OpenAI

The UI should feel like a real enterprise SaaS product, **not** a college project or traditional banking website.

---

# Tech Stack

- Next.js (App Router)
- Tailwind CSS
- Framer Motion
- Lucide React

Do **not** use Material UI, Bootstrap, or other UI libraries.

---

# Theme

- Dark premium theme
- Glassmorphism cards
- Soft shadows
- Rounded corners
- Animated gradient background
- ICICI Orange + subtle blue accents
- Plenty of whitespace
- Smooth, modern animations

---

# Page Layout

Single page containing:

1. Animated Background
2. Navbar
3. Hero
4. Upload Card
5. Processing Section
6. Results Section
7. Footer

---

# Navbar

- Wipro logo
- ICICI logo
- Title: **AI Video Audit**
- Small "Powered by AI" badge

Minimal and transparent.

---

# Hero

Large heading:

> AI-Powered Video KYC Audit

Subtitle describing:

- Face Detection
- Multiple Person Detection
- Audio Verification
- Signature Verification
- PAN Detection

Below it, animate these capabilities into view.

---

# Upload Card

Large centered glass card.

Contains:

- Drag & Drop area
- Upload button
- Selected filename
- Start Audit button

Hover effects and drag-over glow.

---

# Processing State

Instead of a spinner, show an animated AI scanning interface.

Cycle through messages like:

- Detecting faces...
- Counting people...
- Extracting speech...
- Detecting PAN...
- Verifying signature...
- Generating audit report...

Use smooth transitions.

---

# Results

After completion, animate result cards into view.

Cards:

- Face Verification
- Multiple People Detection
- Audio Verification
- PAN Detection
- Signature Verification
- Overall Result

Cards should lift slightly on hover and appear with staggered animations.

Overall Result card should be the largest.

---

# Backend Integration

Frontend will call:

```
POST /audit
```

using multipart/form-data.

Field:

```
video
```

---

# Expected Backend JSON

Hardcode the frontend around this structure.

```json
{
  "audit_status": "completed",
  "passed": true,
  "checks": {
    "multiple_people": {
      "max_people": 1,
      "flagged": false
    },
    "face_presence": {
      "passed": true,
      "frames_with_faces": 18
    },
    "same_person": {
      "passed": true,
      "identity_switches": 0
    },
    "audio": {
      "transcript": "My PAN number is ABCDE1234F",
      "pan_found": "ABCDE1234F",
      "speech_passed": true
    },
    "signature": {
      "passed": true,
      "quality_score": 0.94
    }
  }
}
```

---

# If Backend Fails

If the API call fails for any reason:

- Display a professional error message.
- Automatically load a hardcoded mock JSON response (same structure as above).
- Continue rendering the UI using that mock data.
- Never leave the screen blank.
- Show a small badge indicating "Demo Data".

This allows the frontend to be demonstrated even if the backend is unavailable.

---

# Folder Structure

```
components/
    Background
    Navbar
    Hero
    UploadCard
    Processing
    Results
    ResultCard
    Footer

lib/
    api.ts

types/
    audit.ts
```

Keep `page.tsx` clean by composing these components.

---

# Animations

Use Framer Motion throughout.

Include:

- Page fade-in
- Navbar slide-down
- Hero fade-up
- Floating upload card
- Button hover animations
- Staggered result cards
- Animated processing messages
- Smooth background motion

Animations should feel polished and subtle.

---

# Design Principles

- Minimal
- Spacious
- Consistent spacing
- Consistent corner radius
- Consistent shadows
- Modern typography
- Enterprise quality
- Responsive (desktop first)

The finished UI should look like a premium internal AI platform suitable for a banking or enterprise demo.