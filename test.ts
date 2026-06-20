import { db } from './src/db/index.js';
import { schedules, programs } from './src/db/schema.js';
import { eq, and, lte, gte, asc } from 'drizzle-orm';

async function test() {
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);

  try {
    const todaySchedules = await db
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
      .where(and(gte(schedules.startTime, startOfDay), lte(schedules.startTime, endOfDay)))
      .orderBy(asc(schedules.startTime));

    console.log(JSON.stringify(todaySchedules, null, 2));
  } catch (e) {
    console.error(e);
  }
  process.exit();
}

test();
