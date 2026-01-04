# OnLine Mechelen website

Fullstack website voor de kledingwinkel OnLine in Mechelen, met admin login, productbeheer en afhalen in de winkel.

## Backend

1. Ga naar de backend map:
   
   ```bash
   cd backend
   ```

2. Maak een `.env` aan:

   ```bash
   cp .env.example .env
   ```

3. Installeer dependencies en start:

   ```bash
   npm install
   npm run dev
   ```

De API draait standaard op `http://localhost:4000`.

**Admin login**
- Gebruik `ADMIN_EMAIL` en `ADMIN_PASSWORD` uit `backend/.env`.
- Wijzig dit meteen in productie.
- Stel ook `JWT_SECRET` in.
- Wil je de standaard kledingdata opnieuw laden? Verwijder `backend/data/online.sqlite`.

## Frontend

1. Ga naar de frontend map:

   ```bash
   cd frontend
   ```

2. (Optioneel) maak een `.env` met de API URL:

   ```bash
   echo "VITE_API_URL=http://localhost:4000" > .env
   ```

3. Installeer dependencies en start:

   ```bash
   npm install
   npm run dev
   ```

De site draait standaard op `http://localhost:5173`.

## Foto's en stijl

De `public/images` map bevat placeholders. Vervang ze met echte foto's van de winkel of voeg eigen URLs toe via de admin.

## Opmerkingen

- Geen levering: alle bestellingen zijn afhaling in de winkel.
- Talen: Nederlands en Frans, met een toggle in de header.
