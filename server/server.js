import https from "https";
import fs from "fs";
import app from "./app.js";
import { env } from './utils/env.js';

const port = env.PORT || 3000;

const options = {
  key: fs.readFileSync("localhost-key.pem"),
  cert: fs.readFileSync("localhost.pem"),
};

https.createServer(options, app).listen(port, () => {
  console.log(`HTTPS server running on https://localhost:${port}`);
});
