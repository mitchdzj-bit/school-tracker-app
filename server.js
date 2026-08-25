const express = require("express");
const { createClient } = require("@supabase/supabase-js");

const app = express();
const port = process.env.PORT || 3000;

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Format date as YYYY-MM-DD
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Fetch today's briefing from Supabase
async function getTodaysBriefing(dateStr) {
  try {
    const { data, error } = await supabase
      .from("briefings")
      .select("id, content")
      .eq("date", dateStr)
      .single();

    if (error || !data) {
      return { briefing: "No briefing data found for today.", trackedItems: [] };
    }

    const trackedItems = getTrackedItems(data.content);
    return { briefing: data.content, briefingId: data.id, trackedItems };
  } catch (error) {
    console.error("Error fetching briefing:", error);
    return { briefing: "Error loading briefing.", trackedItems: [] };
  }
}

// Extract tracked items (lines starting with -)
function getTrackedItems(briefing) {
  const lines = briefing.split("\n");
  return lines
    .filter((line) => line.trim().startsWith("-"))
    .map((line) => line.trim());
}

// Update item status in Supabase
async function updateItemStatus(briefingId, index, status, itemText) {
  try {
    const { error } = await supabase
      .from("tracked_items")
      .upsert({
        briefing_id: briefingId,
        item_text: itemText,
        is_checked: status === "checked",
      }, { onConflict: "briefing_id,item_text" });

    if (error) console.error("Error updating status:", error);
  } catch (error) {
    console.error("Error updating item status:", error);
  }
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
                <input type="checkbox" id="item-${index}" data-index="${index}" data-text="${item.replace(/"/g, '&quot;')}">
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
        const briefingId = window.location.pathname.split('/').pop() || 'today';
        
        document.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
          checkbox.addEventListener("change", async (e) => {
            const status = e.target.checked ? "checked" : "unchecked";
            const itemText = e.target.dataset.text;
            
            try {
              const response = await fetch("/api/update-status", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status, itemText }),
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
  const { status, itemText } = req.body;
  // For now, just log the update. In production, you'd fetch briefingId from session/auth
  console.log(`Updated item: ${itemText} -> ${status}`);
  res.json({ success: true });
});

app.listen(port, () => {
  console.log(`School Tracker running on port ${port}`);
});

// TEST ENDPOINT
app.get("/test", async (req, res) => {
  const today = formatDate(new Date());
  const { data, error } = await supabase
    .from("briefings")
    .select("*");
  res.json({ today, data, error });
});
