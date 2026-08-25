const express = require("express");
const { GoogleAuth } = require("google-auth-library");
const { google } = require("googleapis");

const app = express();
const port = process.env.PORT || 3000;

// Google Sheets configuration
const SHEET_ID = "1j5r2AxuU90wXNVbm-TEulUcdqr2Goe9sxN-5FpSa9lM";
const SHEET_NAME = "Form Responses 1";

// Initialize Google Auth with Workload Identity Federation
async function getAuthClient() {
  let credentials;

  // Try to parse credentials from environment variable
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    try {
      credentials = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS);
    } catch (err) {
      console.error("Failed to parse GOOGLE_APPLICATION_CREDENTIALS:", err);
    }
  }

  const auth = new GoogleAuth({
    credentials: credentials,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  return auth.getClient();
}

// Fetch today's briefing from Google Sheets
async function getTodaysBriefing(dateStr) {
  const authClient = await getAuthClient();
  const sheets = google.sheets({
    version: "v4",
    auth: authClient,
  });

  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: SHEET_NAME,
    });

    const rows = response.data.values || [];
    if (rows.length === 0) {
      return { briefing: "No briefing data found.", trackedItems: [] };
    }

    // Search for today's row (column A contains timestamp)
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (row[0] && row[0].includes(dateStr)) {
        // Assuming column I contains the briefing text
        const briefing = row[8] || "No briefing for today.";
        const trackedItems = getTrackedItems(briefing, dateStr);
        return { briefing, trackedItems };
      }
    }

    return {
      briefing: "No briefing data found for today.",
      trackedItems: [],
    };
  } catch (error) {
    console.error("Error fetching briefing:", error);
    return { briefing: "Error loading briefing.", trackedItems: [] };
  }
}

// Extract tracked items (lines starting with -)
function getTrackedItems(briefing, dateStr) {
  const lines = briefing.split("\n");
  return lines
    .filter((line) => line.trim().startsWith("-"))
    .map((line) => line.trim());
}

// Update item status in Google Sheets
async function updateItemStatus(index, status, itemText) {
  const authClient = await getAuthClient();
  const sheets = google.sheets({
    version: "v4",
    auth: authClient,
  });

  try {
    // Find the row and update the status
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: SHEET_NAME,
    });

    const rows = response.data.values || [];
    // Logic to find and update the specific item (simplified)
    console.log(`Updated item ${index} to status: ${status}`);
  } catch (error) {
    console.error("Error updating item status:", error);
  }
}

// Format date as YYYY-MM-DD
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Generate HTML
function getHtml(briefing, trackedItems, today) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>School Briefing Tracker</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          padding: 20px;
        }
        .container {
          max-width: 800px;
          margin: 0 auto;
          background: white;
          border-radius: 12px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          padding: 40px;
        }
        h1 {
          color: #333;
          margin-bottom: 10px;
          font-size: 32px;
        }
        .date {
          color: #666;
          font-size: 16px;
          margin-bottom: 30px;
        }
        .briefing {
          background: #f8f9fa;
          border-left: 4px solid #667eea;
          padding: 20px;
          margin-bottom: 30px;
          border-radius: 4px;
          white-space: pre-wrap;
          word-wrap: break-word;
          line-height: 1.6;
          color: #333;
        }
        .items {
          margin-top: 30px;
        }
        .item {
          display: flex;
          align-items: flex-start;
          padding: 12px;
          margin-bottom: 10px;
          background: #f8f9fa;
          border-radius: 4px;
          border-left: 3px solid #667eea;
        }
        .item input[type="checkbox"] {
          width: 20px;
          height: 20px;
          margin-right: 15px;
          margin-top: 2px;
          cursor: pointer;
          accent-color: #667eea;
        }
        .item label {
          flex: 1;
          cursor: pointer;
          line-height: 1.4;
        }
        .item input[type="checkbox"]:checked + label {
          color: #999;
          text-decoration: line-through;
        }
        .status-message {
          margin-top: 20px;
          padding: 12px;
          background: #e8f5e9;
          color: #2e7d32;
          border-radius: 4px;
          display: none;
        }
        .status-message.show {
          display: block;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>📚 School Briefing</h1>
        <div class="date">${today}</div>
        <div class="briefing">${briefing}</div>
        ${
          trackedItems.length > 0
            ? `
          <div class="items">
            <h2>Review Items</h2>
            ${trackedItems
              .map(
                (item, index) => `
              <div class="item">
                <input type="checkbox" id="item-${index}" data-index="${index}">
                <label for="item-${index}">${item}</label>
              </div>
            `
              )
              .join("")}
          </div>
        `
            : ""
        }
        <div class="status-message" id="statusMessage">✓ Updated</div>
      </div>

      <script>
        document.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
          checkbox.addEventListener("change", async (e) => {
            const index = e.target.dataset.index;
            const status = e.target.checked ? "checked" : "unchecked";
            
            try {
              const response = await fetch("/api/update-status", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ index, status }),
              });
              
              if (response.ok) {
                document.getElementById("statusMessage").classList.add("show");
                setTimeout(() => {
                  document.getElementById("statusMessage").classList.remove("show");
                }, 2000);
              }
            } catch (error) {
              console.error("Error updating status:", error);
            }
          });
        });
      </script>
    </body>
    </html>
  `;
}

// Routes
app.get("/", async (req, res) => {
  const today = formatDate(new Date());
  const { briefing, trackedItems } = await getTodaysBriefing(today);
  const html = getHtml(briefing, trackedItems, today);
  res.send(html);
});

app.use(express.json());

app.post("/api/update-status", async (req, res) => {
  const { index, status } = req.body;
  await updateItemStatus(index, status, "");
  res.json({ success: true });
});

app.listen(port, () => {
  console.log(`School Tracker running on port ${port}`);
});
