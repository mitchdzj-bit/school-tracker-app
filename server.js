const express = require("express");
const { createClient } = require("@supabase/supabase-js");

const app = express();
const port = process.env.PORT || 3000;

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb' }));

// API Routes
app.get("/api/form-responses", async (req, res) => {
  try {
    const { data, error } = await supabase.from("form_responses").select("*").order("timestamp", { ascending: false });
    if (error) return res.status(400).json({ error });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/form-responses", async (req, res) => {
  try {
    const { student, topic, question, notes, newsletter_url, new_student, briefed } = req.body;
    const { data, error } = await supabase.from("form_responses").insert([{ student, topic, question, notes, newsletter_url, new_student: new_student || false, briefed: briefed || false }]).select();
    if (error) return res.status(400).json({ error });
    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/action-items", async (req, res) => {
  try {
    const { data, error } = await supabase.from("action_items").select("*").order("target_date", { ascending: true });
    if (error) return res.status(400).json({ error });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/action-items", async (req, res) => {
  try {
    const { student, type, title, details, target_date, status, source } = req.body;
    const { data, error } = await supabase.from("action_items").insert([{ student, type, title, details, target_date, status: status || 'Pending', source }]).select();
    if (error) return res.status(400).json({ error });
    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Main page with tabs
app.get("/", async (req, res) => {
  try {
    const { data: responses } = await supabase.from("form_responses").select("*").order("timestamp", { ascending: false });
    const { data: actionItems } = await supabase.from("action_items").select("*").eq("status", "Pending").order("target_date", { ascending: true });
    
    // Get today's briefed items
    const today = new Date().toISOString().split('T')[0];
    const todayBriefings = (responses || []).filter(r => r.briefed && r.timestamp.startsWith(today));
    
    // Group responses by date
    const groupedByDate = {};
    (responses || []).forEach(r => {
      const date = r.timestamp.split('T')[0];
      if (!groupedByDate[date]) groupedByDate[date] = [];
      groupedByDate[date].push(r);
    });
    
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>School Tracker K-12</title><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#f5f5f5}header{background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:white;padding:20px;text-align:center}h1{font-size:28px;margin-bottom:15px}.tabs{display:flex;gap:0;background:white;box-shadow:0 2px 4px rgba(0,0,0,0.1)}.tab-btn{flex:1;padding:15px;text-align:center;cursor:pointer;border:none;font-size:16px;font-weight:bold;background:white;color:#666;border-bottom:3px solid transparent}.tab-btn.active{color:#667eea;border-bottom-color:#667eea;background:#f9f9f9}.container{max-width:900px;margin:0 auto;padding:20px}.tab-content{display:none}.tab-content.active{display:block}.briefing-card{background:white;border-radius:8px;padding:20px;margin-bottom:15px;box-shadow:0 2px 8px rgba(0,0,0,0.1)}.briefing-date{color:#667eea;font-weight:bold;font-size:18px;margin-bottom:10px}.briefing-text{color:#333;line-height:1.6;font-size:15px}.action-item{background:#fff3cd;border-left:4px solid #ff9800;padding:15px;margin-bottom:10px;border-radius:4px}.action-type{font-weight:bold;font-size:12px;color:#ff9800;text-transform:uppercase}.admin-link{position:fixed;bottom:20px;right:20px;background:#667eea;color:white;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold;box-shadow:0 4px 12px rgba(0,0,0,0.2)}</style></head><body><header><h1>📚 School Tracker K-12</h1></header><div class="tabs"><button class="tab-btn active" onclick="switchTab('daily')">Daily Update</button><button class="tab-btn" onclick="switchTab('trackers')">Trackers</button></div><div class="container"><div id="daily" class="tab-content active"><h2 style="margin-bottom:20px">Today's Briefing</h2>${todayBriefings.length > 0 ? todayBriefings.map(r => `<div class="briefing-card"><div style="font-weight:bold;color:#667eea;margin-bottom:8px">${r.student}</div>${r.topic ? '<div style="font-size:12px;color:#999;margin-bottom:5px"><strong>Topic:</strong> ' + r.topic + '</div>' : ''}${r.question ? '<div style="margin-bottom:5px"><strong>Q:</strong> ' + r.question + '</div>' : ''}${r.notes ? '<div>' + r.notes + '</div>' : ''}</div>`).join('') : '<div class="briefing-card">No briefing updates for today.</div>'}<h2 style="margin-top:30px;margin-bottom:20px">Action Items (${actionItems.length})</h2>${actionItems.length > 0 ? actionItems.map(a => `<div class="action-item"><div class="action-type">${a.type}</div><div style="font-weight:bold;margin:8px 0">${a.student}: ${a.title}</div>${a.details ? '<div style="font-size:13px;color:#333">' + a.details + '</div>' : ''}${a.target_date ? '<div style="font-size:12px;color:#666;margin-top:5px">Due: ' + new Date(a.target_date).toLocaleDateString() + '</div>' : ''}</div>`).join('') : '<div style="color:#999">No pending action items.</div>'}</div><div id="trackers" class="tab-content"><h2 style="margin-bottom:20px">All Entries</h2>${Object.keys(groupedByDate).sort().reverse().map(date => `<div class="briefing-card"><div class="briefing-date">${date}</div>${groupedByDate[date].map(r => `<div style="margin-bottom:12px;padding-bottom:12px;border-bottom:1px solid #eee"><div style="font-weight:bold;color:#667eea">${r.student}</div>${r.topic ? '<div style="font-size:12px;color:#999">' + r.topic + '</div>' : ''}<div style="margin-top:5px;font-size:13px">${r.question || r.notes || 'No details'}</div><div style="font-size:11px;color:#999;margin-top:3px">Briefed: ${r.briefed ? 'Yes' : 'No'}</div></div>`).join('').replace(/<div style="margin-bottom:12px;padding-bottom:12px;border-bottom:1px solid #eee"><\/div>$/, '')}</div>`).join('')}</div></div><a href="/admin" class="admin-link">+ Admin</a><script>function switchTab(t){document.querySelectorAll('.tab-content').forEach(e=>e.classList.remove('active'));document.querySelectorAll('.tab-btn').forEach(e=>e.classList.remove('active'));document.getElementById(t).classList.add('active');document.querySelector('[onclick="switchTab(\\''+t+'\\')"]').classList.add('active')}</script></body></html>`;
    res.send(html);
  } catch (error) {
    res.status(500).send(`<h1>Error</h1><p>${error.message}</p>`);
  }
});

// Admin panel
app.get("/admin", (req, res) => {
  res.send(`<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Admin</title><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);min-height:100vh;padding:20px}.container{max-width:900px;margin:0 auto;background:white;border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,0.3);padding:40px}h1{color:#333;margin-bottom:30px}.tabs{display:flex;gap:10px;margin-bottom:30px;border-bottom:2px solid #eee}.tab{padding:10px 20px;cursor:pointer;border:none;background:none;font-size:16px;color:#666}.tab.active{color:#667eea;border-bottom:3px solid #667eea}.tab-content{display:none}.tab-content.active{display:block}.form-group{margin-bottom:20px}label{display:block;margin-bottom:5px;font-weight:bold;color:#333}input,textarea,select{width:100%;padding:10px;border:1px solid #ddd;border-radius:4px;font-family:inherit}button{background:#667eea;color:white;padding:12px 24px;border:none;border-radius:4px;font-weight:bold;cursor:pointer}button:hover{background:#764ba2}.back-link{display:inline-block;margin-bottom:20px;color:#667eea;text-decoration:none}</style></head><body><div class="container"><a href="/" class="back-link">← Back</a><h1>Admin Panel</h1><div class="tabs"><button class="tab active" onclick="switchTab('responses')">Add Response</button><button class="tab" onclick="switchTab('actions')">Add Action Item</button></div><div id="responses" class="tab-content active"><h2>New Form Response</h2><form id="responseForm"><div class="form-group"><label>Student Name *</label><input type="text" id="student" required></div><div class="form-group"><label>Topic</label><input type="text" id="topic"></div><div class="form-group"><label>Question</label><textarea id="question"></textarea></div><div class="form-group"><label>Notes</label><textarea id="notes"></textarea></div><div class="form-group"><label>Newsletter URL</label><input type="url" id="newsletter_url"></div><div class="form-group"><label><input type="checkbox" id="briefed"> Mark as Briefed</label></div><button type="submit">Save Response</button></form></div><div id="actions" class="tab-content"><h2>New Action Item</h2><form id="actionForm"><div class="form-group"><label>Student Name *</label><input type="text" id="actionStudent" required></div><div class="form-group"><label>Type *</label><select id="actionType" required><option>Reminder</option><option>Email Draft</option></select></div><div class="form-group"><label>Title *</label><input type="text" id="actionTitle" required></div><div class="form-group"><label>Details</label><textarea id="actionDetails"></textarea></div><div class="form-group"><label>Target Date</label><input type="date" id="actionDate"></div><button type="submit">Save Action Item</button></form></div></div><script>function switchTab(t){document.querySelectorAll('.tab').forEach(e=>e.classList.remove('active'));document.querySelectorAll('.tab-content').forEach(e=>e.classList.remove('active'));event.target.classList.add('active');document.getElementById(t).classList.add('active')}document.getElementById('responseForm').onsubmit=async(e)=>{e.preventDefault();const d={student:document.getElementById('student').value,topic:document.getElementById('topic').value,question:document.getElementById('question').value,notes:document.getElementById('notes').value,newsletter_url:document.getElementById('newsletter_url').value,briefed:document.getElementById('briefed').checked};const r=await fetch('/api/form-responses',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});if(r.ok){alert('Saved!');window.location.href='/'}};document.getElementById('actionForm').onsubmit=async(e)=>{e.preventDefault();const d={student:document.getElementById('actionStudent').value,type:document.getElementById('actionType').value,title:document.getElementById('actionTitle').value,details:document.getElementById('actionDetails').value,target_date:document.getElementById('actionDate').value};const r=await fetch('/api/action-items',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});if(r.ok){alert('Saved!');window.location.href='/'}}</script></body></html>`);
});

app.listen(port, () => console.log(`Running on ${port}`));
