const express = require("express");
const { createClient } = require("@supabase/supabase-js");

const app = express();
const port = process.env.PORT || 3000;

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb' }));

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

app.get("/", async (req, res) => {
  try {
    const { data: responses } = await supabase.from("form_responses").select("*").order("timestamp", { ascending: false });
    const { data: actionItems } = await supabase.from("action_items").select("*").eq("status", "Pending").order("target_date", { ascending: true });
    
    const today = new Date().toISOString().split('T')[0];
    const todayBriefings = (responses || []).filter(r => r.briefed && r.timestamp.startsWith(today));
    
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>School Tracker K-12</title><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#f5f5f5}header{background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:white;padding:20px;text-align:center;position:relative}h1{font-size:28px}header .settings{position:absolute;top:20px;right:20px;font-size:24px;cursor:pointer}.tabs{display:flex;background:white;box-shadow:0 2px 4px rgba(0,0,0,0.1)}.tab-btn{flex:1;padding:15px;text-align:center;cursor:pointer;border:none;font-size:16px;font-weight:bold;background:white;color:#333;border:none}.tab-btn.active{background:#667eea;color:white;border-radius:20px 20px 0 0;margin:10px}.container{max-width:900px;margin:0 auto;padding:20px 10px}.tab-content{display:none}.tab-content.active{display:block}.card{background:white;border-radius:8px;padding:20px;margin-bottom:15px;box-shadow:0 2px 8px rgba(0,0,0,0.1);display:flex;justify-content:space-between;align-items:center}.card-left{flex:1}.student-name{font-size:18px;font-weight:bold;color:#333;margin-bottom:5px}.topic{font-size:16px;color:#666;margin-bottom:8px}.timestamp{font-size:12px;color:#999}.status-badge{padding:6px 12px;border-radius:20px;font-size:12px;font-weight:bold}.briefed{background:#c8e6c9;color:#2e7d32}.not-briefed{background:#e0e0e0;color:#666}.action-item{background:#fff3cd;border-left:4px solid #ff9800;padding:15px;margin-bottom:10px;border-radius:4px}.action-type{font-weight:bold;font-size:12px;color:#ff9800;text-transform:uppercase}.fab{position:fixed;bottom:30px;right:30px;width:60px;height:60px;background:#667eea;color:white;border:none;border-radius:50%;font-size:30px;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.2)}.fab:hover{background:#764ba2}</style></head><body><header><h1>📚 School Tracker K-12</h1><div class="settings">⚙️</div></header><div class="tabs"><button class="tab-btn active" onclick="switchTab('daily')">Daily Update</button><button class="tab-btn" onclick="switchTab('trackers')">Trackers</button></div><div class="container"><div id="daily" class="tab-content active"><h2 style="margin-bottom:15px;color:#333">Today's Briefing</h2>${todayBriefings.length > 0 ? todayBriefings.map(r => `<div class="card"><div class="card-left"><div class="student-name">${r.student}</div><div class="topic">${r.topic || 'General'}</div><div class="timestamp">${new Date(r.timestamp).toLocaleString()}</div></div><div class="status-badge briefed">Briefed</div></div>`).join('') : '<div style="color:#999;padding:20px">No briefing updates for today.</div>'}<h2 style="margin-top:30px;margin-bottom:15px;color:#333">Action Items (${actionItems.length})</h2>${actionItems.length > 0 ? actionItems.map(a => `<div class="action-item"><div class="action-type">${a.type}</div><div style="font-weight:bold;margin:8px 0">${a.student}: ${a.title}</div>${a.target_date ? '<div style="font-size:12px;color:#666">Due: ' + new Date(a.target_date).toLocaleDateString() + '</div>' : ''}</div>`).join('') : '<div style="color:#999">No pending action items.</div>'}</div><div id="trackers" class="tab-content"><h2 style="margin-bottom:15px;color:#333">All Entries</h2>${(responses || []).map(r => `<div class="card"><div class="card-left"><div class="student-name">${r.student}</div><div class="topic">${r.topic || 'General'}</div><div class="timestamp">${new Date(r.timestamp).toLocaleString()}</div></div><div class="status-badge ${r.briefed ? 'briefed' : 'not-briefed'}">${r.briefed ? 'Briefed' : 'Not briefed'}</div></div>`).join('')}</div></div><button class="fab" onclick="location.href='/admin'">+</button><script>function switchTab(t){document.querySelectorAll('.tab-content').forEach(e=>e.classList.remove('active'));document.querySelectorAll('.tab-btn').forEach(e=>e.classList.remove('active'));document.getElementById(t).classList.add('active');event.target.classList.add('active')}</script></body></html>`;
    res.send(html);
  } catch (error) {
    res.status(500).send(`<h1>Error</h1><p>${error.message}</p>`);
  }
});

app.get("/admin", (req, res) => {
  res.send(`<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>New Tracker</title><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#f5f5f5;padding:20px}header{background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:white;padding:15px;text-align:center;margin:-20px -20px 20px -20px}.container{max-width:600px;margin:0 auto;background:white;border-radius:12px;padding:30px;box-shadow:0 2px 8px rgba(0,0,0,0.1)}h1{color:#333;font-size:24px;margin-bottom:25px}h2{color:#666;font-size:14px;font-weight:600;margin-top:20px;margin-bottom:10px}.form-group{margin-bottom:20px}label{display:block;margin-bottom:8px;color:#666;font-weight:500;font-size:14px}input[type="text"],input[type="url"],select,textarea{width:100%;padding:12px;border:1px solid #ddd;border-radius:6px;font-size:14px;font-family:inherit;background:white}input[type="text"]:focus,select:focus,textarea:focus{outline:none;border-color:#667eea;box-shadow:0 0 0 3px rgba(102,126,234,0.1)}textarea{min-height:100px;resize:vertical}.helper-text{font-size:12px;color:#999;margin-top:5px}.button-group{display:flex;gap:10px;margin-top:30px}.btn{flex:1;padding:14px;border:none;border-radius:6px;font-weight:bold;cursor:pointer;font-size:16px}.btn-cancel{background:#e0e0e0;color:#333}.btn-save{background:#667eea;color:white}.btn-save:hover{background:#764ba2}.toggle-buttons{display:flex;gap:10px;margin-top:10px}.toggle-btn{flex:1;padding:12px;border:1px solid #ddd;background:white;border-radius:6px;cursor:pointer;font-weight:500;color:#666;display:flex;align-items:center;justify-content:center;gap:5px}.toggle-btn.active{background:#667eea;color:white;border-color:#667eea}</style></head><body><header><h1>📚 School Tracker K-12</h1></header><div class="container"><h1 style="color:#333;font-size:24px;margin-bottom:25px">New Tracker</h1><form id="form"><div class="form-group"><label>Student</label><select id="student" required><option>Mikaeo</option><option>Koa</option><option>Other</option></select></div><div class="form-group"><label>Topic</label><select id="topic" required><option>Homework</option><option>Syllabus</option><option>Orientation Document</option><option>General Question</option><option>Other</option></select><div class="helper-text">Enter one topic per entry — create a separate entry for each topic.</div></div><div class="form-group"><div style="display:flex;gap:10px;margin-bottom:10px"><button type="button" class="toggle-btn active" onclick="selectType('question')">? Question</button><button type="button" class="toggle-btn" onclick="selectType('url')">🔗 URL</button><button type="button" class="toggle-btn" onclick="selectType('documents')">📄 Documents</button></div><input type="hidden" id="type" value="question"></div><div id="questionSection" class="form-group"><label>Question to ask</label><textarea id="question" placeholder="What question do you need to ask your student?"></textarea></div><div id="urlSection" class="form-group" style="display:none"><label>Newsletter URL</label><input type="url" id="url" placeholder="Paste the URL here"></div><div id="documentsSection" class="form-group" style="display:none"><label>Documents</label><input type="text" id="documents" placeholder="Add document links"></div><div class="form-group"><label>Notes / context</label><textarea id="notes" placeholder="Any relevant notes or context"></textarea></div><div class="button-group"><button type="button" class="btn btn-cancel" onclick="location.href='/\'">Cancel</button><button type="submit" class="btn btn-save">Save</button></div></form></div><script>function selectType(t){document.querySelectorAll('.toggle-btn').forEach(e=>e.classList.remove('active'));event.target.classList.add('active');document.getElementById('type').value=t;document.getElementById('questionSection').style.display=t==='question'?'block':'none';document.getElementById('urlSection').style.display=t==='url'?'block':'none';document.getElementById('documentsSection').style.display=t==='documents'?'block':'none'}document.getElementById('form').onsubmit=async(e)=>{e.preventDefault();const type=document.getElementById('type').value;let data={student:document.getElementById('student').value,topic:document.getElementById('topic').value,question:document.getElementById('question').value,notes:document.getElementById('notes').value,newsletter_url:document.getElementById('url').value,briefed:false};const r=await fetch('/api/form-responses',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(r.ok){alert('Saved!');location.href='/'}else{alert('Error saving')}}</script></body></html>`);
});

app.listen(port, () => console.log(`Running on ${port}`));
