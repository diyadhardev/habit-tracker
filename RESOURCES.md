# Production MongoDB + Vercel Resources

## Knowledge

- [MongoDB Docs: Integrate MongoDB Atlas with Vercel](https://www.mongodb.com/docs/atlas/reference/partner-integrations/vercel/)
  Official guide for provisioning Atlas from Vercel Marketplace, automatic `MONGODB_URI` injection, and the `0.0.0.0/0` IP access list requirement for Vercel's dynamic IPs. Use for: quickest, lowest-friction production setup.
- [MongoDB Docs: Connect to a Cluster via Client Libraries](https://www.mongodb.com/docs/atlas/driver-connection/)
  Step-by-step reference for creating a database user, configuring the IP access list, and constructing `mongodb+srv://` connection strings (including URL-encoding special characters in passwords). Use for: manual Atlas setup or debugging auth errors.
- [Vercel Docs: Environment Variables](https://vercel.com/docs/environment-variables)
  Primary reference for Production, Preview, and Development scopes, Config vs. Secret variables, `.env.local` vs. Vercel Dashboard, and why changes require a redeploy. Use for: managing secrets safely across environments.
- [Vercel KB: Connection Pooling with Vercel Functions](https://vercel.com/kb/guide/connection-pooling-with-functions)
  Explains why serverless functions must initialize and reuse pools in global scope rather than per-request, and how `attachDatabasePool` handles idle connections. Use for: understanding `src/lib/mongodb.ts` and avoiding connection exhaustion.
- [MongoDB Docs: Manage Connections with Serverless Functions](https://www.mongodb.com/docs/atlas/manage-connections-aws-lambda/)
  Deep dive on connection reuse outside handlers, idle timeouts (`maxIdleTimeMS`), and security warnings when allowing `0.0.0.0/0`. Use for: tuning connection behavior under load.

## Wisdom (Communities)

- [MongoDB Community Forums](https://www.mongodb.com/community/forums/)
  Official practitioner forum with MongoDB engineers and experienced users. Use for: Atlas connection errors, driver edge cases, and schema/indexing feedback.
- [Vercel Community](https://community.vercel.com/)
  Official forum for Vercel deployments, serverless function timeouts, and Next.js environment variable issues. Use for: deployment troubleshooting and runtime behavior questions.
