This is a Skill Gap Finder app built with the [Next.js App Router](https://nextjs.org/docs/app), TypeScript, and Tailwind CSS.

## Features

- **Resume Analysis**: Upload PDF resumes and get instant analysis
- **Job Matching**: Compare resumes against job descriptions
- **AI-Powered Insights**: Uses Google's Gemini AI for intelligent skill gap detection
- **Match Scoring**: Get a percentage match score (0-100)
- **Detailed Feedback**: Receive strengths, gaps, and personalized advice
- **Modern UI**: Clean, responsive interface built with Tailwind CSS

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **AI**: Google Generative AI (Gemini)
- **PDF Processing**: pdf-parse
- **Deployment**: Ready for Vercel, Netlify, or any Node.js hosting

## How It Works

1. Upload a PDF resume
2. Paste the job description you're interested in
3. Click "Find Gaps" to analyze
4. Get a match score, identified strengths, missing skills, and advice

The app uses AI to:
- Extract text from PDF resumes
- Compare skills and experience against job requirements
- Calculate a compatibility score
- Identify matching strengths and skill gaps
- Provide actionable advice for improvement

## Getting Started

### Prerequisites

- Node.js 18+
- npm, yarn, pnpm, or bun
- Google Gemini API key (get one at [ai.google.dev](https://ai.google.dev))

### 1. Install dependencies

From the project root:

```bash
npm install
```

If you add dependencies manually, make sure you have at least:

```bash
npm install @google/generative-ai pdf-parse
```

### 2. Configure environment variables

Create a `.env.local` file in the project root (same level as `package.json`) and add:

```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/skillgap?schema=public
GEMINI_API_KEY=your_gemini_api_key_here
JWT_SECRET=your_long_random_jwt_secret
```

Restart the dev server after changing `.env.local`.

### 3. Run the development server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the app.

## Project Structure

```
skill-gap-finder/
├── app/
│   ├── api/analyze/route.ts    # AI analysis API endpoint
│   ├── globals.css             # Global styles
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # Main application page
├── public/                     # Static assets
├── types/                      # TypeScript type definitions
├── package.json                # Dependencies and scripts
├── next.config.ts              # Next.js configuration
├── tailwind.config.ts          # Tailwind CSS configuration
├── eslint.config.mjs           # ESLint configuration
└── tsconfig.json               # TypeScript configuration
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Docker Setup (App + PostgreSQL)

### 1. Environment variables for Docker

Create a `.env` file in the project root:

```bash
GEMINI_API_KEY=your_gemini_api_key_here
JWT_SECRET=your_long_random_jwt_secret
```

`DATABASE_URL` for Docker is already set in `docker-compose.yml` to use the `db` service.

### 2. Build image and start containers

```bash
docker compose build
docker compose up -d
```

App: [http://localhost:3000](http://localhost:3000)

### 3. Run Prisma migrations in container

After containers are up, apply migrations:

```bash
docker compose exec app npx prisma migrate deploy
```

If you need to create a new migration during development:

```bash
docker compose exec app npx prisma migrate dev --name your_migration_name
```

### 4. Useful Docker commands

```bash
docker compose logs -f app
docker compose logs -f db
docker compose down
docker compose down -v
```

## API Usage

The `/api/analyze` endpoint accepts POST requests with:
- `resume`: PDF file (multipart/form-data)
- `jobDescription`: Text string

Returns JSON with match score, strengths, gaps, and advice.

## Deployment

This app can be deployed to any platform that supports Next.js:

- **Vercel**: Connect your GitHub repo for automatic deployments
- **Netlify**: Use the Next.js build command
- **Railway/DigitalOcean**: Standard Node.js deployment

Remember to set the `GEMINI_API_KEY` environment variable in your deployment platform.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run `npm run lint` to ensure code quality
5. Submit a pull request

## License

This project is private and proprietary.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
- [Google AI Studio](https://aistudio.google.com/) - experiment with Gemini AI.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
