import dotenv from "dotenv";
dotenv.config();

import app from "./app";

const DEFAULT_PORT = 3001;
const PORT = process.env.PORT || DEFAULT_PORT;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
