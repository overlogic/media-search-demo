# Search Demo

A media search application built with Next.js and Orama full-text search. Allows searching media items by keyword, credit, and date.

## Tech Stack

- Next.js 16 (App Router, React Compiler enabled)
- React 19
- Orama (full-text search)
- Tailwind CSS
- TypeScript

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) runtime

### Install dependencies

```sh
bun install
```

### Run the development server

```sh
bun run dev
```

To run with initial data:

```sh
INITIAL_ITEMS=./data/media-items.json bun run dev
```

### Build for production

```sh
bun run build
bun run start
```
