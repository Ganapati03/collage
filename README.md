# Placement Application

This is a modern Placement Management and Interview Prep platform built with [Next.js](https://nextjs.org), MongoDB, and Tailwind CSS.

## Getting Started

First, install dependencies and run the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

---

## Scalability Report: Handling 150,000 Users on a Single Server

Handling **150,000 total users** (with potentially 5,000 - 15,000 concurrent users at peak times) on a single physical or virtual server is highly achievable with the right architectural optimizations. If you are operating on a single powerful VPS or Dedicated Server, here is how you make this application survive and thrive without crashing.

---

### Step 1: Maximize Node.js with PM2 Clustering

Node.js is single-threaded by default. A single Next.js server instance will only use 1 CPU core. To handle 150k users, you **must** use a process manager like PM2 in cluster mode to spawn a worker process for every CPU core on your server.

**How to implement:**
1. Install PM2 globally on your server: 
   ```bash
   npm install -g pm2
   ```
2. Build your Next.js application for production:
   ```bash
   npm run build
   ```
3. Start the application in cluster mode, which automatically utilizes all available CPU cores:
   ```bash
   pm2 start npm --name "placement-app" -i max -- start
   ```
4. Save the PM2 list so it restarts on server reboot:
   ```bash
   pm2 save
   pm2 startup
   ```

---

### Step 2: Aggressive Database Connection Pooling & Indexing (MongoDB)

Database bottlenecks are the #1 cause of server crashes under high load.

**How to implement:**
1. **Connection Pooling**: Open `src/lib/db.ts` and modify your Mongoose connection string to limit concurrent connections and prevent database flooding:
   ```javascript
   // Inside db.ts
   mongoose.connect(process.env.MONGODB_URI, {
     maxPoolSize: 100, // Maximum number of sockets the MongoDB driver will keep open for this connection
     minPoolSize: 10,
   });
   ```
2. **Indexing**: You must add indexes to fields you frequently query. For example, open your MongoDB shell or use a migration script to add indexes:
   ```javascript
   db.users.createIndex({ email: 1 }, { unique: true });
   db.users.createIndex({ role: 1 });
   db.studentprofiles.createIndex({ placementStatus: 1 });
   ```
3. **Lean Queries**: Whenever querying data to send as JSON, always append `.lean()`. This prevents Mongoose from attaching heavy document methods and saves massive amounts of RAM:
   ```javascript
   const students = await User.find({ role: 'student' }).lean();
   ```

---

### Step 3: Implement Redis for Caching & Rate Limiting

Do not query the database for data that rarely changes (like the list of top companies or static aptitude questions). 

**How to implement:**
1. Install Redis on your server: `sudo apt install redis-server`.
2. Install a Redis client in your project: `npm install ioredis`.
3. Create a `lib/redis.ts` file to establish the connection:
   ```javascript
   import Redis from 'ioredis';
   export const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
   ```
4. **Cache Heavy APIs**: Modify your GET routes to check Redis first:
   ```javascript
   const cached = await redis.get('aptitude_questions');
   if (cached) return NextResponse.json(JSON.parse(cached));
   
   const questions = await AptitudeQuestion.find().lean();
   await redis.set('aptitude_questions', JSON.stringify(questions), 'EX', 3600); // Cache for 1 hr
   ```
5. **Rate Limiting**: Use the `@upstash/ratelimit` or a custom Redis rate limiter middleware to block IP addresses that send more than 100 requests per minute to prevent DDoS attacks.

---

### Step 4: Next.js Caching & ISR (Incremental Static Regeneration)

Use Next.js built-in caching so your Node server doesn't re-render pages for every user.

**How to implement:**
1. For pages that don't need real-time data, use Static Generation. 
2. If data changes periodically (like a leaderboard), use ISR by adding a revalidation time to your fetch requests:
   ```javascript
   const res = await fetch('https://api.yoursite.com/leaderboard', {
     next: { revalidate: 60 } // Updates the cache every 60 seconds
   });
   ```
3. Use `export const revalidate = 60;` at the top of a page file to enforce periodic regeneration.

---

### Step 5: Offload Assets to a CDN (Cloudflare)

Never serve images, heavy CSS, or JS bundles directly from your Node.js server to 150,000 users.

**How to implement:**
1. Sign up for a free Cloudflare account.
2. Change your domain's nameservers to point to Cloudflare.
3. Enable **Proxy (Orange Cloud)** in your DNS settings.
4. Go to Caching Rules and set Cloudflare to aggressively cache all `/public` folder assets, images, and `/_next/static/*` files.
*Result: Cloudflare will absorb 90% of the traffic before it even touches your server.*

---

### Step 6: Offload Heavy AI / Background Tasks (Message Queues)

Features like generating Coding Questions via AI or sending bulk emails will block the Node thread and timeout if done synchronously during a high-traffic spike.

**How to implement:**
1. Install BullMQ: `npm install bullmq`.
2. Set up a queue utilizing your Redis server:
   ```javascript
   import { Queue } from 'bullmq';
   export const emailQueue = new Queue('bulk-emails', { connection: redis });
   ```
3. When the Admin clicks "Send Bulk Email", do not wait for nodemailer. Push a job:
   ```javascript
   await emailQueue.add('send-job', { recipients, body });
   return NextResponse.json({ status: 'Processing started' });
   ```
4. Run a separate background worker (`node worker.js`) to consume these jobs and send emails slowly without disrupting user traffic.

---

### Server Requirements Checklist for 150k Users
To run everything on *one* box smoothly:
- **CPU**: 16 to 32 Cores (e.g. AMD EPYC or Intel Xeon) - *Needed for PM2.*
- **RAM**: 32GB to 64GB - *Needed to hold Node clusters, MongoDB RAM cache, and Redis.*
- **Disk**: Fast NVMe SSDs - *Crucial for MongoDB read/write IOPS.*
- **Network**: 1 Gbps to 10 Gbps port
- **OS Setup**: Increase Linux file descriptor limits (`ulimit -n 65535`) to allow thousands of concurrent TCP connections.
