const get=(k,d)=>JSON.parse(localStorage.getItem(k)||JSON.stringify(d));
const set=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let students=get('ghps_students',[]);
let assessments=get('ghps_assessments',[]);

function showPage(id){
 document.querySelectorAll('.page').forEach(x=>x.classList.remove('active'));
 document.getElementById(id).classList.add('active');
 refresh();
}
function refresh(){
 document.getElementById('studentCount').textContent=students.length;
 document.getElementById('assessmentCount').textContent=assessments.length;
 renderStudents(); renderStudentSelect(); renderReports();
}
document.getElementById('studentForm').addEventListener('submit',e=>{
 e.preventDefault();
 students.push({id:Date.now(),name:name.value.trim(),className:className.value,roll:roll.value.trim()});
 set('ghps_students',students); e.target.reset(); refresh(); alert('ವಿದ್ಯಾರ್ಥಿ ಸೇರಿಸಲಾಗಿದೆ');
});
function renderStudents(){
 const q=(studentSearch.value||'').toLowerCase();
 const box=document.getElementById('studentList');
 box.innerHTML=students.filter(s=>s.name.toLowerCase().includes(q)).map(s=>`
 <div class="item"><button class="delete" onclick="removeStudent(${s.id})">ಅಳಿಸಿ</button>
 <b>${esc(s.name)}</b><div class="small">ತರಗತಿ: ${s.className} | ಕ್ರಮ ಸಂಖ್ಯೆ: ${esc(s.roll||'-')}</div></div>`).join('')||'<p>ವಿದ್ಯಾರ್ಥಿಗಳು ಇಲ್ಲ.</p>';
}
function removeStudent(id){
 if(confirm('ವಿದ್ಯಾರ್ಥಿಯನ್ನು ಅಳಿಸಬೇಕೇ?')){
  students=students.filter(s=>s.id!==id); assessments=assessments.filter(a=>a.studentId!==id);
  set('ghps_students',students);set('ghps_assessments',assessments);refresh();
 }
}
function renderStudentSelect(){
 const sel=document.getElementById('studentSelect');
 sel.innerHTML='<option value="">ವಿದ್ಯಾರ್ಥಿ ಆಯ್ಕೆಮಾಡಿ</option>'+students.map(s=>`<option value="${s.id}">${esc(s.name)} - ${s.className}</option>`).join('');
}
document.getElementById('assessmentForm').addEventListener('submit',e=>{
 e.preventDefault();
 assessments.push({id:Date.now(),studentId:Number(studentSelect.value),reading:reading.value,writing:writing.value,numeracy:numeracy.value,date:new Date().toLocaleDateString('en-IN')});
 set('ghps_assessments',assessments);e.target.reset();refresh();alert('ಮೌಲ್ಯಮಾಪನ ಉಳಿಸಲಾಗಿದೆ');
});
function renderReports(){
 const q=(reportSearch.value||'').toLowerCase();
 const box=document.getElementById('reportList');
 const rows=assessments.map(a=>{const s=students.find(x=>x.id===a.studentId);return s?{a,s}:null}).filter(x=>x&&x.s.name.toLowerCase().includes(q));
 box.innerHTML=rows.map(({a,s})=>`<div class="item"><b>${esc(s.name)}</b>
 <div class="small">ತರಗತಿ: ${s.className} | ದಿನಾಂಕ: ${a.date}</div>
 <div>Reading: ${a.reading} | Writing: ${a.writing} | Numeracy: ${a.numeracy}</div>
 <button class="print" onclick="printReport(${a.id})">🖨️ Print</button></div>`).join('')||'<p>ವರದಿಗಳು ಇಲ್ಲ.</p>';
}
function printReport(id){
 const a=assessments.find(x=>x.id===id),s=students.find(x=>x.id===a.studentId);
 const w=window.open('','_blank');w.document.write(`<html><head><title>FLN Report</title></head><body style="font-family:Arial;padding:30px">
 <h1 style="text-align:center">GHPS KARLAKOPPA</h1><h2 style="text-align:center">FLN Assessment Report</h2>
 <hr><p><b>Student:</b> ${esc(s.name)}</p><p><b>Class:</b> ${s.className}</p><p><b>Roll No:</b> ${esc(s.roll||'-')}</p><p><b>Date:</b> ${a.date}</p>
 <table border="1" cellpadding="10" cellspacing="0" width="100%"><tr><th>Area</th><th>Level</th></tr>
 <tr><td>Reading</td><td>${a.reading}</td></tr><tr><td>Writing</td><td>${a.writing}</td></tr><tr><td>Numeracy</td><td>${a.numeracy}</td></tr></table>
 <br><br><p>Teacher Signature: ____________________</p></body></html>`);w.document.close();w.print();
}
function esc(v){return String(v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
refresh();
