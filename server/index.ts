import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";
import { sql } from "drizzle-orm";
import { db } from "./db";

const app = express();
const httpServer = createServer(app);

// Create g5_notification table if it doesn't exist
async function ensureNotificationTable() {
  try {
    const createTableSQL = sql.raw(`CREATE TABLE IF NOT EXISTS g5_notification (
      idx INT AUTO_INCREMENT PRIMARY KEY,
      member_idx INT NOT NULL,
      title VARCHAR(200) NOT NULL DEFAULT '',
      body TEXT NOT NULL,
      is_read CHAR(1) NOT NULL DEFAULT 'N',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_member (member_idx)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    
    await db.execute(createTableSQL);
    console.log('✓ g5_notification 테이블 확인 완료');
  } catch (error) {
    console.error('g5_notification 테이블 생성 에러:', error);
  }
}

// Create g5_work table if it doesn't exist
async function ensureWorkTable() {
  try {
    const createTableSQL = sql.raw(`CREATE TABLE IF NOT EXISTS g5_work (
      idx INT AUTO_INCREMENT PRIMARY KEY,
      job INT NOT NULL DEFAULT '0',
      unid VARCHAR(50) NOT NULL DEFAULT '',
      userid VARCHAR(50) NOT NULL DEFAULT '',
      username VARCHAR(255) NOT NULL DEFAULT '',
      point VARCHAR(50) NOT NULL DEFAULT '',
      cdate VARCHAR(50) NOT NULL DEFAULT '',
      status VARCHAR(1) NOT NULL DEFAULT '',
      regdate DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      work_depart VARCHAR(50) NOT NULL DEFAULT '',
      eval VARCHAR(50) NOT NULL DEFAULT '0',
      memo VARCHAR(255) NOT NULL DEFAULT '',
      paymoney VARCHAR(50) NOT NULL DEFAULT '',
      ps VARCHAR(50) NOT NULL DEFAULT '',
      pc VARCHAR(50) NOT NULL DEFAULT '',
      INDEX idx_job (job),
      INDEX idx_userid (userid)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    
    await db.execute(createTableSQL);
    console.log('✓ g5_work 테이블 확인 완료');
    
    // Directly seed test data (upsert pattern - always insert regardless)
    console.log('g5_work 테이블에 테스트 데이터 처리...');
    const sampleWork = [
      "INSERT IGNORE INTO g5_work (job, unid, userid, username, status, eval) VALUES (3, 'N000002', 'user02', '테스트지원자1', 'S', '0')",
      "INSERT IGNORE INTO g5_work (job, unid, userid, username, status, eval) VALUES (3, 'N000003', 'user03', '테스트지원자2', 'S', '0')",
      "INSERT IGNORE INTO g5_work (job, unid, userid, username, status, eval) VALUES (4, 'N000005', 'user01', '홍길동11', 'S', '0')",
      "INSERT IGNORE INTO g5_work (job, unid, userid, username, status, eval) VALUES (5, 'N000002', 'user02', '테스트지원자1', 'S', '0')",
    ];

    for (const query of sampleWork) {
      try {
        await db.execute(sql.raw(query));
      } catch (err) {
        console.log('Insert 처리:', err);
      }
    }
    console.log('✓ g5_work 테스트 데이터 처리 완료');
  } catch (error) {
    console.error('g5_work 테이블 처리 에러:', error);
  }
}

// Create g5_license table if it doesn't exist
async function ensureLicenseTable() {
  try {
    const createTableSQL = sql.raw(`CREATE TABLE IF NOT EXISTS g5_license (
      idx INT AUTO_INCREMENT PRIMARY KEY,
      member_idx INT NOT NULL,
      documentType VARCHAR(30) NOT NULL DEFAULT '',
      licenseType VARCHAR(30) NOT NULL DEFAULT '',
      number VARCHAR(50) NOT NULL DEFAULT '',
      name VARCHAR(100) NOT NULL DEFAULT '',
      personalId VARCHAR(20) NOT NULL DEFAULT '',
      address VARCHAR(200) NOT NULL DEFAULT '',
      issueDate VARCHAR(10) NOT NULL DEFAULT '',
      authority VARCHAR(100) NOT NULL DEFAULT '',
      expiryDate VARCHAR(10) NOT NULL DEFAULT '',
      visaStatus VARCHAR(50) NOT NULL DEFAULT '',
      nationality VARCHAR(50) NOT NULL DEFAULT '',
      gender VARCHAR(1) NOT NULL DEFAULT '',
      birthDate VARCHAR(10) NOT NULL DEFAULT '',
      representative VARCHAR(50) NOT NULL DEFAULT '',
      businessType VARCHAR(50) NOT NULL DEFAULT '',
      businessCategory VARCHAR(50) NOT NULL DEFAULT '',
      openDate VARCHAR(10) NOT NULL DEFAULT '',
      trainingDate VARCHAR(10) NOT NULL DEFAULT '',
      trainingHours VARCHAR(20) NOT NULL DEFAULT '',
      imageUrl VARCHAR(255) NOT NULL DEFAULT '',
      confidence DECIMAL(5,2) NOT NULL DEFAULT '0.00',
      createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (member_idx) REFERENCES g5_member(idx)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    
    await db.execute(createTableSQL);
    console.log('✓ g5_license 테이블 확인 완료');
  } catch (error) {
    console.error('g5_license 테이블 생성 에러:', error);
  }
}

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false }));

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  await ensureWorkTable();
  await ensureLicenseTable();
  await ensureNotificationTable();
  await registerRoutes(httpServer, app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (process.env.NODE_ENV === "production") {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || "5000", 10);
  httpServer.listen(
    {
      port,
      host: "0.0.0.0",
      reusePort: true,
    },
    () => {
      log(`serving on port ${port}`);
    },
  );
})();
