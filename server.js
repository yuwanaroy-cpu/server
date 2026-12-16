
const express = require("express");

const app = express();
app.use(express.json({ limit: "1mb" }));

const OWNER = "yuwanaroy-cpu";
const REPO = "server";
const PATH = "user.json";
const BRANCH = "main";

const TOKEN = process.env.GITHUB_TOKEN;
const API_KEY = process.env.API_KEY;

const GH_URL =
  `https://api.github.com/repos/${OWNER}/${REPO}/contents/${PATH}`;

async function githubRequest(method, body) {
  const response = await fetch(GH_URL, {
    method,
    headers: {
      "Authorization": `Bearer ${TOKEN}`,
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "GitHub API error");
  }

  return result;
}

app.get("/", (req, res) => {
  res.json({ status: "CIMANGCU SERVER ONLINE" });
});

app.get("/api/github/contents", async (req, res) => {
  try {
    const result = await githubRequest("GET");

    const content = Buffer.from(
      result.content,
      "base64"
    ).toString("utf8");

    res.type("application/json").send(content);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put("/api/github/contents", async (req, res) => {
  try {
    if (!API_KEY ||
        req.headers["x-api-key"] !== API_KEY) {
      return res.status(401).json({
        error: "Unauthorized"
      });
    }

    const current = await githubRequest("GET");

    const content = Buffer.from(
      JSON.stringify(req.body, null, 2)
    ).toString("base64");

    const result = await githubRequest("PUT", {
      message: "Update user.json via CIMANGCU API",
      content,
      sha: current.sha,
      branch: BRANCH
    });

    res.json({
      success: true,
      sha: result.content.sha
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("CIMANGCU SERVER running on " + PORT);
});
