import { existsSync } from "node:fs";
import { createServer } from "node:http";
import cors from "cors";
import express from "express";
import { Server } from "socket.io";
import {
  createAlarmDetector,
  createProcessAlarmDetector,
  createProcessSimulator,
  createSimulator,
} from "./simulator.js";

if (existsSync(".env")) process.loadEnvFile(".env");

const PORT = process.env.PORT ?? 4000;

// 6회차 · CORS 허용 명단. "https://*.vercel.app"처럼 별표를 쓸 수 있다.
const allowed = (process.env.ALLOWED_ORIGINS ?? "http://localhost:3000")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean)
  .map((s) => new RegExp(`^${s.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replaceAll("*", "[a-z0-9-]+")}$`, "i"));

const corsOptions = {
  // origin이 없는 요청(터미널, 서버끼리)은 CORS 대상이 아니다
  origin: (origin, done) => done(null, !origin || allowed.some((re) => re.test(origin))),
};

const app = express();
app.use(cors(corsOptions));

const server = createServer(app);
const io = new Server(server, {
  cors: corsOptions,
  // WebSocket에는 브라우저의 CORS 검사가 없어서 서버가 직접 명단을 확인한다
  allowRequest: (req, done) => {
    const { origin } = req.headers;
    done(null, !origin || allowed.some((re) => re.test(origin)));
  },
});

const next = createSimulator();
const detect = createAlarmDetector();
const nextProcess = createProcessSimulator();
const detectProcess = createProcessAlarmDetector();
let latest = next();
let latestProcess = nextProcess();

app.get("/", (_req, res) => res.json({ ok: true, clients: io.engine.clientsCount }));
app.get("/metrics", (_req, res) => res.json(latest)); // CORS 시연용 주소
app.get("/process-metrics", (_req, res) => res.json(latestProcess)); // PR #5 확정 규격 조회용

io.on("connection", (socket) => {
  socket.emit("metrics", latest);
  socket.emit("process-metrics", latestProcess);
});

setInterval(() => {
  latest = next();
  io.emit("metrics", latest);
  for (const alarm of detect(latest)) {
    io.emit("alarm", alarm);
    console.log(`[알람] ${alarm.message} ${alarm.value}℃`);
  }

  latestProcess = nextProcess();
  io.emit("process-metrics", latestProcess);
  for (const alarm of detectProcess(latestProcess)) {
    io.emit("process-alarm", alarm);
    console.log(`[공정알람:${alarm.level}] ${alarm.message}`);
  }
}, 1000);

server.listen(PORT, () => console.log(`데이터 서버: http://localhost:${PORT}`));
