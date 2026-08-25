const express = require("express");
const { createClient } = require("@supabase/supabase-js");

const app = express();
const port = process.env.PORT || 3000;

// Initialize Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb' }));

// ==================== FORM RESPONSES ====================

app.get("/api/form-responses", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("form_responses")
      .select("*")
      .order("timestamp", { ascending: false });
    if (error) return res.status(400).json({ error });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/form-responses/:id", async (req, res) => {
  try {
    const { data: response, error: respError } = await supabase
      .from("form_responses")
      .select("*")
      .eq("id", req.params.id)
      .single();
    
    if (respError) return res.status(400).json({ error: respError });
    
    const { data: photos, error: photoError } = await supabase
      .from("photos")
      .select("*")
      .eq("form_response_id", req.params.id);
    
    if (photoError) return res.status(400).json({ error: photoError });
    
    res.json({ ...response, photos });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/form-responses", async (req, res) => {
  try {
    const { student, topic, question, notes, newsletter_url, new_student, briefed } = req.body;
    
    const { data, error } = await supabase
      .from("form_responses")
      .insert([{
        student,
        topic,
        question,
        notes,
        newsletter_url,
        new_student: new_student || false,
        briefed: briefed || false
      }])
      .select();
    
    if (error) return res.status(400).json({ error });
    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/form-responses/:id", async (req, res) => {
  try {
    const { student, topic, question, notes, newsletter_url, new_student, briefed, newsletter_scanned } = req.body;
    
    const { data, error } = await supabase
      .from("form_responses")
      .update({
        student,
        topic,
        question,
        notes,
        newsletter_url,
        new_student: new_student || false,
        briefed: briefed || false,
        newsletter_scanned: newsletter_scanned || false,
        updated_at: new Date()
      })
      .eq("id", req.params.id)
      .select();
    
    if (error) return res.status(400).json({ error });
    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ACTION ITEMS ====================

app.get("/api/action-items", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("action_items")
      .select("*")
      .order("target_date", { ascending: true });
    
    if (error) return res.status(400).json({ error });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post(
cat > server.js << 'ENDOFFILE'
const express = require("express");
const { createClient } = require("@supabase/supabase-js");

const app = express();
const port = process.env.PORT || 3000;

// Initialize Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb' }));

// ==================== FORM RESPONSES ====================

app.get("/api/form-responses", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("form_responses")
      .select("*")
      .order("timestamp", { ascending: false });
    if (error) return res.status(400).json({ error });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/form-responses/:id", async (req, res) => {
  try {
    const { data: response, error: respError } = await supabase
      .from("form_responses")
      .select("*")
      .eq("id", req.params.id)
      .single();
    
    if (respError) return res.status(400).json({ error: respError });
    
    const { data: photos, error: photoError } = await supabase
      .from("photos")
      .select("*")
      .eq("form_response_id", req.params.id);
    
    if (photoError) return res.status(400).json({ error: photoError });
    
    res.json({ ...response, photos });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/form-responses", async (req, res) => {
  try {
    const { student, topic, question, notes, newsletter_url, new_student, briefed } = req.body;
    
    const { data, error } = await supabase
      .from("form_responses")
      .insert([{
        student,
        topic,
        question,
        notes,
        newsletter_url,
        new_student: new_student || false,
        briefed: briefed || false
      }])
      .select();
    
    if (error) return res.status(400).json({ error });
    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/form-responses/:id", async (req, res) => {
  try {
    const { student, topic, question, notes, newsletter_url, new_student, briefed, newsletter_scanned } = req.body;
    
    const { data, error } = await supabase
      .from("form_responses")
      .update({
        student,
        topic,
        question,
        notes,
        newsletter_url,
        new_student: new_student || false,
        briefed: briefed || false,
        newsletter_scanned: newsletter_scanned || false,
        updated_at: new Date()
      })
      .eq("id", req.params.id)
      .select();
    
    if (error) return res.status(400).json({ error });
    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ACTION ITEMS ====================

app.get("/api/action-items", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("action_items")
      .select("*")
      .order("target_date", { ascending: true });
    
    if (error) return res.status(400).json({ error });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/action-items", async (req, res) => {
  try {
    const { student, type, title, details, target_date, status, source } = req.body;
    
    const { data, error } = await supabase
      .from("action_items")
      .insert([{
        student,
        type,
        title,
        details,
        target_date,
        status: status || 'Pending',
        source
      }])
      .select();
    
    if (error) return res.status(400).json({ error });
    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/action-items/:id", async (req, res) => {
  try {
    const { student, type, title, details, target_date, status, link, source } = req.body;
    
    const { data, error } = await supabase
      .from("action_items")
      .update({
        student,
        type,
        title,
        details,
        target_date,
        status,
        link,
        source,
        updated_at: new Date()
      })
      .eq("id", req.params.id)
      .select();
    
    if (error) return res.status(400).json({ error });
    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== PHOTOS ====================

app.post("/api/photos", async (req, res) => {
  try {
    const { form_response_id, photo_url, storage_type } = req.body;
    
    const { data, error } = await supabase
      .from("photos")
      .insert([{
        form_response_id,
        photo_url,
        storage_type: storage_type || 'google_drive'
      }])
      .select();
    
    if (error) return res.status(400).json({ error });
    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/photos/:id", async (req, res) => {
  try {
    const { error } = await supabase
      .from("photos")
      .delete()
      .eq("id", req.params.id);
    
    if (error) return res.status(400).json({ error });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== TODAY'S BRIEFING ====================

app.get("/", async (req, res) => {
  try {
    const { data: responses, error: respError } = await supabase
      .from("form_responses")
      .select("*")
      .eq("briefed", true)
      .order("timestamp", { ascending: false });
    
    if (respError) throw respError;
    
    const { data: actionItems, error: actionError } = await supabase
      .from("action_items")
      .select("*")
      .eq("status", "Pending")
      .order("target_date", { ascending: true });
    
    if (actionError) throw actionError;
    
    // Get photos for each response
    const responsesWithPhotos = await Promise.all(
      responses.map(async (r) => {
        const { data: photos } = await supabase
          .from("photos")
          .select("*")
          .eq("form_response_id", r.id);
        return { ...r, photos: photos || [] };
      })
    );
    
    const html = generateBriefingHTML(responsesWithPhotos, actionItems);
    res.send(html);
  } catch (error) {
    res.status(500).send(`<h1>Error loading briefing</h1><p>${error.message}</p>`);
  }
});

function generateBriefingHTML(responses, actionItems) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>School Briefing Tracker</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; padding: 20px; }
        .container { max-width: 900px; margin: 0 auto; background: white; border-radius: 12px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3); padding: 40px; }
        h1 { color: #333; margin-bottom: 10px; font-size: 32px; }
        .date { color: #666; font-size: 16px; margin-bottom: 30px; }
        h2 { color: #333; margin-top: 30px; margin-bottom: 15px; font-size: 20px; border-bottom: 2px solid #667eea; padding-bottom: 10px; }
        .entry { background: #f8f9fa; border-left: 4px solid #667eea; padding: 20px; margin-bottom: 15px; border-radius: 4px; }
        .student-name { font-weight: bold; color: #667eea; margin-bottom: 5px; font-size: 16px; }
        .topic { font-size: 14px; color: #999; margin-bottom: 8px; }
        .details { color: #333; line-height: 1.6; margin-bottom: 10px; }
        .photos { margin-top: 10px; }
        .photo-link { display: inline-block; background: #667eea; color: white; padding: 6px 12px; border-radius: 4px; text-decoration: none; font-size: 12px; margin-right: 5px; }
        .photo-link:hover { background: #764ba2; }
        .action-item { background: #fff3cd; border-left: 4px solid #ff9800; padding: 15px; margin-bottom: 10px; border-radius: 4px; }
        .action-type { font-weight: bold; font-size: 12px; color: #ff9800; text-transform: uppercase; }
        .action-title { font-weight: bold; color: #333; margin: 8px 0; }
        .action-date { font-size: 12px; color: #666; margin-top: 5px; }
        .no-data { color: #999; font-style: italic; }
        .admin-link { position: fixed; bottom: 20px; right: 20px; background: #667eea; color: white; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: bold; }
        .admin-link:hover { background: #764ba2; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>📚 School Briefing</h1>
        <div class="date">${new Date().toLocaleDateString()}</div>
        
        <h2>Today's Updates</h2>
        ${responses.length > 0 
          ? responses.map(r => `
            <div class="entry">
              <div class="student-name">${r.student}</div>
              ${r.topic ? `<div class="topic"><strong>Topic:</strong> ${r.topic}</div>` : ''}
              ${r.question ? `<div class="details"><strong>Q:</strong> ${r.question}</div>` : ''}
              ${r.notes ? `<div class="details">${r.notes}</div>` : ''}
              ${r.photos && r.photos.length > 0 ? `
                <div class="photos">
                  <strong>Photos (${r.photos.length}):</strong>
                  ${r.photos.map(p => `<a href="${p.photo_url}" target="_blank" class="photo-link">View Photo</a>`).join('')}
                </div>
              ` : ''}
            </div>
          `).join('')
          : '<div class="no-data">No briefing updates for today.</div>'
        }
        
        ${actionItems.length > 0 ? `
          <h2>Action Items (${actionItems.length})</h2>
          ${actionItems.map(a => `
            <div class="action-item">
              <div class="action-type">${a.type}</div>
              <div class="action-title">${a.student}: ${a.title}</div>
              ${a.details ? `<div style="margin-top: 5px; color: #333;">${a.details}</div>` : ''}
              ${a.target_date ? `<div class="action-date">Due: ${new Date(a.target_date).toLocaleDateString()}</div>` : ''}
              <div class="action-date" style="margin-top: 8px; color: #666; font-size: 11px;">Status: ${a.status}</div>
            </div>
          `).join('')
        ` : ''}
      </div>
      <a href="/admin" class="admin-link">+ Admin Panel</a>
    </body>
    </html>
  `;
}

// ==================== ADMIN PANEL ====================

app.get("/admin", (req, res) => {
  res.send(getAdminHTML());
});

function getAdminHTML() {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Admin Panel - School Briefing Tracker</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; padding: 20px; }
        .container { max-width: 1000px; margin: 0 auto; background: white; border-radius: 12px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3); padding: 40px; }
        h1 { color: #333; margin-bottom: 30px; }
        .tabs { display: flex; gap: 10px; margin-bottom: 30px; border-bottom: 2px solid #eee; }
        .tab { padding: 10px 20px; cursor: pointer; border: none; background: none; font-size: 16px; color: #666; }
        .tab.active { color: #667eea; border-bottom: 3px solid #667eea; }
        .tab-content { display: none; }
        .tab-content.active { display: block; }
        .form-group { margin-bottom: 20px; }
        label { display: block; margin-bottom: 5px; font-weight: bold; color: #333; }
        input, textarea, select { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; font-family: inherit; }
        textarea { min-height: 100px; resize: vertical; }
        button { background: #667eea; color: white; padding: 12px 24px; border: none; border-radius: 4px; font-weight: bold; cursor: pointer; }
        button:hover { background: #764ba2; }
        .button-group { display: flex; gap: 10px; }
        .list-item { background: #f8f9fa; padding: 15px; margin-bottom: 10px; border-radius: 4px; border-left: 4px solid #667eea; }
        .list-item-header { font-weight: bold; margin-bottom: 8px; }
        .list-item-content { font-size: 14px; color: #666; margin-bottom: 8px; }
        .list-item-buttons { display: flex; gap: 10px; }
        .btn-small { padding: 6px 12px; font-size: 12px; }
        .back-link { display: inline-block; margin-bottom: 20px; color: #667eea; text-decoration: none; }
        .back-link:hover { text-decoration: underline; }
      </style>
    </head>
    <body>
      <div class="container">
        <a href="/" class="back-link">← Back to Briefing</a>
        <h1>Admin Panel</h1>
        
        <div class="tabs">
          <button class="tab active" onclick="switchTab('responses')">Form Responses</button>
          <button class="tab" onclick="switchTab('actions')">Action Items</button>
        </div>
        
        <!-- Form Responses Tab -->
        <div id="responses" class="tab-content active">
          <h2 style="margin-bottom: 20px;">Add/Edit Form Response</h2>
          <form id="responseForm">
            <div class="form-group">
              <label>Student Name *</label>
              <input type="text" id="student" required>
            </div>
            <div class="form-group">
              <label>Topic</label>
              <input type="text" id="topic">
            </div>
            <div class="form-group">
              <label>Question</label>
              <textarea id="question"></textarea>
            </div>
            <div class="form-group">
              <label>Notes</label>
              <textarea id="notes"></textarea>
            </div>
            <div class="form-group">
              <label>Newsletter URL</label>
              <input type="url" id="newsletter_url">
            </div>
            <div class="form-group">
              <label><input type="checkbox" id="briefed"> Briefed</label>
              <label><input type="checkbox" id="new_student"> New Student</label>
            </div>
            <div class="button-group">
              <button type="submit">Save Response</button>
              <button type="button" onclick="clearResponseForm()">Clear</button>
            </div>
          </form>
          
          <h2 style="margin-top: 30px; margin-bottom: 20px;">Recent Responses</h2>
          <div id="responsesList"></div>
        </div>
        
        <!-- Action Items Tab -->
        <div id="actions" class="tab-content">
          <h2 style="margin-bottom: 20px;">Add/Edit Action Item</h2>
          <form id="actionForm">
            <div class="form-group">
              <label>Student Name *</label>
              <input type="text" id="actionStudent" required>
            </div>
            <div class="form-group">
              <label>Type *</label>
              <select id="actionType" required>
                <option value="">Select type</option>
                <option value="Reminder">Reminder</option>
                <option value="Email Draft">Email Draft</option>
              </select>
            </div>
            <div class="form-group">
              <label>Title *</label>
              <input type="text" id="actionTitle" required>
            </div>
            <div class="form-group">
              <label>Details</label>
              <textarea id="actionDetails"></textarea>
            </div>
            <div class="form-group">
              <label>Target Date</label>
              <input type="date" id="actionDate">
            </div>
            <div class="form-group">
              <label>Status</label>
              <select id="actionStatus">
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <div class="form-group">
              <label>Source</label>
              <input type="text" id="actionSource">
            </div>
            <div class="button-group">
              <button type="submit">Save Action Item</button>
              <button type="button" onclick="clearActionForm()">Clear</button>
            </div>
          </form>
          
          <h2 style="margin-top: 30px; margin-bottom: 20px;">Pending Items</h2>
          <div id="actionsList"></div>
        </div>
      </div>
      
      <script>
        async function switchTab(tab) {
          document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
          document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
          event.target.classList.add('active');
          document.getElementById(tab).classList.add('active');
          
          if (tab === 'responses') loadResponses();
          if (tab === 'actions') loadActionItems();
        }
        
        async function loadResponses() {
          const res = await fetch('/api/form-responses');
          const responses = await res.json();
          
          document.getElementById('responsesList').innerHTML = responses.map(r => `
            <div class="list-item">
              <div class="list-item-header">${r.student} - ${r.topic || 'No topic'}</div>
              <div class="list-item-content">${r.question || r.notes || 'No details'}</div>
              <div class="list-item-content">Briefed: ${r.briefed ? 'Yes' : 'No'}</div>
              <div class="list-item-buttons">
                <button class="btn-small" onclick="editResponse(${r.id})">Edit</button>
              </div>
            </div>
          `).join('');
        }
        
        async function loadActionItems() {
          const res = await fetch('/api/action-items');
          const items = await res.json();
          
          document.getElementById('actionsList').innerHTML = items.filter(i => i.status === 'Pending').map(a => `
            <div class="list-item">
              <div class="list-item-header">[${a.type}] ${a.student}: ${a.title}</div>
              <div class="list-item-content">Due: ${a.target_date || 'No date'}</div>
              <div class="list-item-buttons">
                <button class="btn-small" onclick="editAction(${a.id})">Edit</button>
              </div>
            </div>
          `).join('');
        }
        
        document.getElementById('responseForm').onsubmit = async (e) => {
          e.preventDefault();
          const data = {
            student: document.getElementById('student').value,
            topic: document.getElementById('topic').value,
            question: document.getElementById('question').value,
            notes: document.getElementById('notes').value,
            newsletter_url: document.getElementById('newsletter_url').value,
            briefed: document.getElementById('briefed').checked,
            new_student: document.getElementById('new_student').checked
          };
          
          const res = await fetch('/api/form-responses', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          
          if (res.ok) {
            alert('Response saved!');
            clearResponseForm();
            loadResponses();
          }
        };
        
        document.getElementById('actionForm').onsubmit = async (e) => {
          e.preventDefault();
          const data = {
            student: document.getElementById('actionStudent').value,
            type: document.getElementById('actionType').value,
            title: document.getElementById('actionTitle').value,
            details: document.getElementById('actionDetails').value,
            target_date: document.getElementById('actionDate').value,
            status: document.getElementById('actionStatus').value,
            source: document.getElementById('actionSource').value
          };
          
          const res = await fetch('/api/action-items', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          
          if (res.ok) {
            alert('Action item saved!');
            clearActionForm();
            loadActionItems();
          }
        };
        
        function clearResponseForm() {
          document.getElementById('responseForm').reset();
        }
        
        function clearActionForm() {
          document.getElementById('actionForm').reset();
        }
        
        function editResponse(id) {
          alert('Edit functionality coming soon');
        }
        
        function editAction(id) {
          alert('Edit functionality coming soon');
        }
        
        loadResponses();
      </script>
    </body>
    </html>
  `;
}

app.listen(port, () => {
  console.log(`School Tracker running on port ${port}`);
});
