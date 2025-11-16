import { cacheQueue } from "../../jobs/queues/cacheQueue";

type Pattern = "products:*" | "posts:*" | "category/filter-type";

async function invalidateCache(pattern: Pattern) {
  await cacheQueue.add(
    "invalidate-product-cache",
    { pattern },
    {
      jobId: `invalidate-${Date.now()}`,
      priority: 1,
    }
  );
  await cacheQueue.close();
  process.exit(0);
}

invalidateCache("products:*");
