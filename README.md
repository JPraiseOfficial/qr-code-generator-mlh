# QR-Generate

Turn any link into a crisp PNG or SVG QR code.

## Preview

![App preview](./preview.png)

## Features

- PNG and SVG output
- Size (100–1000 px), margin, and error correction
- Custom foreground and background colors
- Download the generated image in the browser

## Tech Stack

- Frontend: Vite, React, TypeScript, and plain CSS
- Backend: NestJS, class-validator, and the `qrcode` package

## Run Locally

```bash
npm install --prefix backend
npm install --prefix frontend
npm run start:dev --prefix backend
npm run dev --prefix frontend
```

The backend listens on port 3000. The frontend listens on port 5173 and reads `VITE_API_URL` from `frontend/.env`, falling back to `http://localhost:3000`.
