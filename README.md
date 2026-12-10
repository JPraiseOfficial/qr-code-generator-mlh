# QR Code Generator

Type a link, generate a QR code, and download it as a PNG.

The React app posts `{ "content": "<link>" }` to the NestJS API. The API returns `{ "image": "<base64 data URL>" }`, and the page shows that image with a Download PNG button.

## Run locally

```bash
npm install --prefix backend
npm install --prefix frontend
npm run start:dev --prefix backend
npm run dev --prefix frontend
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3000
- `POST /api/qr` with `{ "content": "https://example.com" }`

The frontend reads `VITE_API_URL` from `frontend/.env` and falls back to `http://localhost:3000`.
