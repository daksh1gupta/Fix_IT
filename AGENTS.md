# FixIt - Development Guidelines

## Project Overview

FixIt is an AI-powered issue reporting and resolution
management system designed for educational institutions.

## Project Decisions

- Maintain a consistent FixIt brand identity across all pages.
- Keep Student, Administrator, and Staff portals connected
  through shared complaint management workflows.
- Use browser localStorage for mock data persistence.
- Keep authentication and AI features simulated during
  the frontend development phase.
- Do not integrate backend services until the next
  development phase.

## Development Guidelines

- Use React, TypeScript, Tailwind CSS, and TanStack Router.
- Maintain reusable and modular components.
- Follow consistent naming conventions.
- Maintain responsive and accessible user interfaces.
- Preserve existing functionality when modifying components.
- Do not manually modify automatically generated files.
- Test changes before committing them.

## Security Guidelines

- Never expose API keys or sensitive credentials.
- Do not commit secret values to the repository.
- Treat frontend authentication as demonstration functionality,
  not production-level security.

## Git and Version Control

- Use meaningful commit messages.
- Keep the main branch in a working state.
- Avoid force pushing or rewriting published commit history.
- Do not commit node_modules or unnecessary build files.