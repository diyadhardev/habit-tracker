# Mission: Production Database Wiring for Next.js on Vercel

## Why
Deploy `habit-tracker` from a local-only MongoDB setup (`127.0.0.1:27017`) to production on Vercel with a cloud-hosted MongoDB database, while understanding how environment-based configuration and serverless database connections work so you can ship and troubleshoot production apps independently.

## Success looks like
- Explain why `127.0.0.1` fails in Vercel and how `process.env.MONGODB_URI` decouples code from environment.
- Provision a MongoDB Atlas cluster (or via the Vercel Marketplace integration) with a database user and network access configured for Vercel's dynamic IPs.
- Configure `MONGODB_URI`, `MONGODB_DB`, and `SESSION_SECRET` as Vercel Environment Variables (without committing `.env` to Git) and verify `/api/health` in production.
- Explain why `src/lib/mongodb.ts` caches the Mongoose connection on `globalThis` in a serverless runtime.

## Constraints
- Keep local development working seamlessly against local MongoDB (or a separate dev database) without changing application code between environments.
- Free-tier friendly (MongoDB Atlas `M0` Free cluster + Vercel Hobby/Pro).

## Out of scope
- Database sharding, multi-region replication, or VPC private endpoints (until traffic or compliance requires them).
- Migrating away from MongoDB/Mongoose to another database engine.
