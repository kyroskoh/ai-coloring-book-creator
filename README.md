# AI Coloring Book & Chatbot Creator

This interactive children's application leverages the Google Gemini API to generate personalized, printable coloring books and features a friendly, kid-safe chatbot.

## Screenshot

*A screenshot of the application's main interface, showing the fields for theme, name, and customization options.*

## Features

- **Personalized Coloring Books**: Create unique coloring books by specifying a theme (e.g., "space dinosaurs," "magical forest animals") and a child's name.
- **Customization Options**:
    - **Page Count**: Choose between 5 and 20 pages for your book.
    - **Cover Designs**: Select from three distinct cover styles: "Whimsical," "Bold & Fun," or "Storybook."
    - **Dedications**: Add an optional short dedication message to the cover page.
- **Educational Content**: Each coloring page includes a simple, related fun fact or vocabulary word to blend learning with creativity.
- **Printable PDF Output**: Download the complete coloring book as a high-quality PDF, perfectly formatted for A4 paper and ready for printing.
- **AI-Powered Chatbot**: A friendly chatbot assistant is available to answer questions in a simple, cheerful, and child-appropriate manner.

## How It Works

The application takes a user's chosen theme, name, and customization options to generate a series of prompts. These prompts are sent to the Google Gemini API. The `imagen-4.0-generate-001` model creates the black-and-white line art for the coloring pages, while the `gemini-2.5-flash` model generates educational fun facts and powers the chatbot. The generated images and text are then compiled client-side into a downloadable PDF using the jsPDF library.

## Technology Stack

- **Frontend**: React, TypeScript, Tailwind CSS
- **AI & Machine Learning**:
    - **Image Generation**: Google Gemini API (`imagen-4.0-generate-001`) for creating high-quality, black-and-white line art.
    - **Text & Chat**: Google Gemini API (`gemini-2.5-flash`) for generating fun facts and powering the chatbot.
- **PDF Generation**: jsPDF library for client-side PDF creation.

## Project Structure

- `index.html`: The main entry point of the application, loading necessary scripts and styles.
- `index.tsx`: The root of the React application.
- `App.tsx`: The main application component that lays out the header, generator, and chatbot.
- `components/`: Contains all React components.
    - `ColoringBookGenerator.tsx`: The core component for creating the coloring book, handling user input, API calls, and PDF generation.
    - `Chatbot.tsx`: Implements the floating chatbot window and its conversational logic.
    - `icons.tsx`: A collection of reusable SVG icons.
- `services/`: Contains modules for interacting with external APIs.
    - `geminiService.ts`: A dedicated service to handle all communication with the Google Gemini API for both image and text generation.
- `types.ts`: Defines shared TypeScript types and interfaces used throughout the application.
