# LymanAi on Vercel
1. Get a key: https://aistudio.google.com/apikey
2. Upload everything in this folder to a GitHub repository (keep the api, lib and public folders).
3. vercel.com > Add New > Project > import the repository. Framework Preset: Other.
4. Add the environment variable GEMINI_API_KEY, then Deploy.
5. Project > Storage > add Upstash Redis (Marketplace) and connect it to the project.
6. Deployments > latest > Redeploy.

Notes: groups are deleted after 30 days without messages. Anyone with a group link can read and post.
Limits: 10 AI messages per minute per visitor, 500 per day in total (DAILY_AI_LIMIT).
Never put your API key in a file.
