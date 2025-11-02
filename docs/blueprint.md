# **App Name**: CineScope

## Core Features:

- Popular Movies Display: Fetches and displays a list of popular movies on initial load.
- Movie Search: Allows users to search for movies by title.
- Movie Card: Displays a movie's poster, title, year, and rating in a card format.
- Detailed Movie Modal: Displays detailed information about a selected movie, including overview, cast, and crew. Displays loading indicator while retrieving info.
- Concurrent Data Fetching: Utilizes Promise.all to fetch movie details and credits concurrently to speed up loading.
- Responsive Design: Ensures the application is responsive and looks good on various screen sizes.

## Style Guidelines:

- Primary color: Deep indigo (#4F46E5) to create a modern, immersive viewing experience.
- Background color: Dark gray (#1F2937) for a dark theme as specified in the user's instructions.
- Accent color: Teal (#008080) for interactive elements to draw the user's eye.
- Font: 'Inter', a sans-serif font, for both headlines and body text, giving a modern and clean look.
- Use minimalist icons for UI elements such as search and filter.
- Grid-based layout for movie cards, with a focus on responsive design.
- Subtle fade-in animations when loading movie data and transitioning between views.