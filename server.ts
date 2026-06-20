import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { requireAuth, AuthRequest } from "./src/middleware/auth.js";
import { getOrCreateUser, getUserRole } from "./src/db/users.js";
import { db } from "./src/db/index.js";
import { programs, schedules, tickers, ads } from "./src/db/schema.js";
import { eq, and, lte, gte, desc, asc } from "drizzle-orm";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Auth sync
  app.post("/api/auth/sync", requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = req.user!;
      const dbUser = await getOrCreateUser(user.uid, user.email || "");
      res.json({ user: dbUser });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Public Endpoints for Player
  app.get("/api/public/schedule", async (req, res) => {
    try {
      // Get today's schedule
      const now = new Date();
      const startOfDay = new Date(now.setHours(0, 0, 0, 0));
      const endOfDay = new Date(now.setHours(23, 59, 59, 999));

      const todaySchedules = await db
        .select({
          id: schedules.id,
          startTime: schedules.startTime,
          endTime: schedules.endTime,
          program: {
            id: programs.id,
            title: programs.title,
            description: programs.description,
            sourceUrl: programs.sourceUrl,
            category: programs.category,
            duration: programs.duration
          }
        })
        .from(schedules)
        .innerJoin(programs, eq(schedules.programId, programs.id))
        .where(and(gte(schedules.startTime, startOfDay), lte(schedules.startTime, endOfDay)))
        .orderBy(asc(schedules.startTime));

      res.json(todaySchedules);
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: "Failed to load schedule" });
    }
  });

  app.get("/api/public/tickers", async (req, res) => {
    try {
      const activeTickers = await db
        .select()
        .from(tickers)
        .where(eq(tickers.isActive, true))
        .orderBy(desc(tickers.createdAt));
      res.json(activeTickers);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to load tickers" });
    }
  });

  // Admin Middleware Wrapper
  const requireAdmin = async (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
    const role = await getUserRole(req.user!.uid);
    if (role === 'admin' || role === 'manager' || role === 'editor') {
      next();
    } else {
      res.status(403).json({ error: "Forbidden" });
    }
  };

  // Admin: Programs
  app.get("/api/admin/programs", requireAuth, requireAdmin, async (req, res) => {
    try {
      const allPrograms = await db.select().from(programs).orderBy(desc(programs.createdAt));
      res.json(allPrograms);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to load programs" });
    }
  });

  app.post("/api/admin/programs", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { title, description, sourceUrl, category, duration } = req.body;
      const result = await db.insert(programs).values({
        title, description, sourceUrl, category, duration
      }).returning();
      res.json(result[0]);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to save program" });
    }
  });

  // Admin: Schedules
  app.get("/api/admin/schedules", requireAuth, requireAdmin, async (req, res) => {
    try {
      const allSchedules = await db
        .select({
          id: schedules.id,
          startTime: schedules.startTime,
          endTime: schedules.endTime,
          program: {
            id: programs.id,
            title: programs.title,
            sourceUrl: programs.sourceUrl
          }
        })
        .from(schedules)
        .innerJoin(programs, eq(schedules.programId, programs.id))
        .orderBy(desc(schedules.startTime));
      res.json(allSchedules);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to load schedules" });
    }
  });

  app.post("/api/admin/schedules", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { programId, startTime, endTime } = req.body;
      const result = await db.insert(schedules).values({
        programId: parseInt(programId),
        startTime: new Date(startTime),
        endTime: new Date(endTime)
      }).returning();
      res.json(result[0]);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to save schedule" });
    }
  });

  // Admin: Tickers
  app.post("/api/admin/tickers", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { message, isBreaking } = req.body;
      const result = await db.insert(tickers).values({
        message, 
        isBreaking: !!isBreaking, 
        isActive: true
      }).returning();
      res.json(result[0]);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to save ticker" });
    }
  });


  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
