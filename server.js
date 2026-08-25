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

// Main briefing page
app.get("/", async (req, res) => {
  try {
    const { data: responses } = await supabase.from("form_responses").select("*").eq("briefed", true).order("timestamp", { ascending: false });
    const { data: actionItems } = await supabase.from("action_items").select("*").eq("status", "Pending").order("target_date", { ascending: true });
    
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>School Briefing</title><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);min-height:100vh;padding:20px}.container{max-width:900px;margin:0 auto;background:white;border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,0.3);padding:40px}h1{color:#333;margin-bottom:10px;font-size:32px}.date{color:#666;font-size:16px;margin-bottom:30px}h2{color:#333;margin-top:30px;margin-bottom:15px;font-size:20px;border-bottom:2px solid #667eea;padding-bottom:10px}.entry{background:#f8f9fa;border-left:4px solid #667eea;padding:20px;margin-bottom:15px;border-radius:4px}.student-name{font-weight:bold;color:#667eea;margin-bottom:5px;font-size:16px}.topic{font-size:14px;color:#999;margin-bottom:8px}.details{color:#333;line-height:1.6;margin-bottom:10px}.action-item{background:#fff3cd;border-left:4px solid #ff9800;padding:15px;margin-bottom:10px;border-radius:4px}.action-type{font-weight:bold;font-size:12px;color:#ff9800;text-transform:uppercase}.no-data{color:#999;font-style:italic}.admin-link{position:fixed;bottom:20px;right:20px;background:#667eea;color:white;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold}</style></head><body><div class="container"><h1>📚 School Briefing</h1><div class="date">${new Date().toLocaleDateString()}</div><h2>Today's Updates</h2>${responses && responses.length > 0 ? responses.map(r => `<div class="entry"><div class="student-name">${r.student}</div>${r.topic ? '<div class="topic"><strong>Topic:</strong> ' + r.topic + '</div>' : ''}${r.question ? '<div class="details"><strong>Q:</strong> ' + r.question + '</div>' : ''}${r.notes ? '<div class="details">' + r.notes + '</div>' : ''}</div>`).join('') : '<div class="no-data">No briefing updates for today.</div>'}<h2>Action Items</h2>${actionItems && actionItems.length > 0 ? actionItems.map(a => `<div class="action-item"><div class="action-type">${a.type}</div><div style="font-weight:bold">${a.student}: ${a.title}</div>${a.target_date ? '<div style="font-size:12px;color:#666;margin-top:5px">Due: ' + new Date(a.target_date).toLocaleDateString() + '</div>' : ''}</div>`).join('') : '<div class="no-data">No pending action items.</div>'}</div><a href="/admin" class="admin-link">+ Admin Panel</a></body></html>`;
    res.send(html);
  } catch (error) {
    res.status(500).send(`<h1>Error</h1><p>${error.message}</p>`);
  }
});

// Admin panel
app.get("/admin", (req, res) => {
  res.send(`<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Admin - School Briefing</title><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);min-height:100vh;padding:20px}.container{max-width:900px;margin:0 auto;background:white;border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,0.3);padding:40px}h1{color:#333;margin-bottom:30px}.tabs{display:flex;gap:10px;margin-bottom:30px;border-bottom:2px solid #eee}.tab{padding:10px 20px;cursor:pointer;border:none;background:none;font-size:16px;color:#666}.tab.active{color:#667eea;border-bottom:3px solid #667eea}.tab-content{display:none}.tab-content.active{display:block}.form-group{margin-bottom:20px}label{display:block;margin-bottom:5px;font-weight:bold;color:#333}input,textarea,select{width:100%;padding:10px;border:1px solid #ddd;border-radius:4px;font-family:inherit}textarea{min-height:80px}button{background:#667eea;color:white;padding:12px 24px;border:none;border-radius:4px;font-weight:bold;cursor:pointer}button:hover{background:#764ba2}.back-link{display:inline-block;margin-bottom:20px;color:#667eea;text-decoration:none}</style></head><body><div class="container"><a href="/" class="back-link">← Back</a><h1>Admin Panel</h1><div class="tabs"><button class="tab active" onclick="switchTab('responses')">Form Responses</button><button class="tab" onclick="switchTab('actions')">Action Items</button></div><div id="responses" class="tab-content active"><h2>Add Form Response</h2><form id="responseForm"><div class="form-group"><label>Student Name *</label><input type="text" id="student" required></div><div class="form-group"><label>Topic</label><input type="text" id="topic"></div><div class="form-group"><label>Question</label><textarea id="question"></textarea></div><div class="form-group"><label>Notes</label><textarea id="notes"></textarea></div><div class="form-group"><label>Newsletter URL</label><input type="url" id="newsletter_url"></div><div class="form-group"><label><input type="checkbox" id="briefed"> Briefed</label><br><label><input type="checkbox" id="new_student"> New Student</label></div><button type="submit">Save Response</button></form></div><div id="actions" class="tab-content"><h2>Add Action Item</h2><form id="actionForm"><div class="form-group"><label>Student Name *</label><input type="text" id="actionStudent" required></div><div class="form-group"><label>Type *</label><select id="actionType" required><option value="">Select</option><option value="Reminder">Reminder</option><option value="Email Draft">Email Draft</option></select></div><div class="form-group"><label>Title *</label><input type="text" id="actionTitle" required></div><div class="form-group"><label>Details</label><textarea id="actionDetails"></textarea></div><div class="form-group"><label>Target Date</label><input type="date" id="actionDate"></div><div class="form-group"><label>Status</label><select id="actionStatus"><option value="Pending">Pending</option><option value="Completed">Completed</option></select></div><button type="submit">Save Action Item</button></form></div></div><script>function switchTab(t){document.querySelectorAll('.tab').forEach(e=>e.classList.remove('active'));document.querySelectorAll('.tab-content').forEach(e=>e.classList.remove('active'));event.target.classList.add('active');document.getElementById(t).classList.add('active')}document.getElementById('responseForm').onsubmit=async(e)=>{e.preventDefault();const d={student:document.getElementById('student').value,topic:document.getElementById('topic').value,question:document.getElementById('question').value,notes:document.getElementById('notes').value,newsletter_url:document.getElementById('newsletter_url').value,briefed:document.getElementById('briefed').checked,new_student:document.getElementById('new_student').checked};const r=await fetch('/api/form-responses',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});if(r.ok){alert('Saved!');document.getElementById('responseForm').reset()}};document.getElementById('actionForm').onsubmit=async(e)=>{e.preventDefault();const d={student:document.getElementById('actionStudent').value,type:document.getElementById('actionType').value,title:document.getElementById('actionTitle').value,details:document.getElementById('actionDetails').value,target_date:document.getElementById('actionDate').value,status:document.getElementById('actionStatus').value};const r=await fetch('/api/action-items',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});if(r.ok){alert('Saved!');document.getElementById('actionForm').reset()}}</script></body></html>`);
});

app.listen(port, () => console.log(`Running on ${port}`));
