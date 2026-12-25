import { app } from "./api";
app.listen(Number(process.env.PORT || 3000), process.env.HOST || "127.0.0.1");
