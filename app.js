const $ = (id) => document.getElementById(id);
let transactions = [], categories = [], budgets = [], chartInstance = null;
let currentType = "expense";
const money = (n) => new Intl.NumberFormat("th-TH",{style:"currency",currency:"THB"}).format(Number(n||0));
const todayISO = () => new Date().toLocaleDateString("en-CA");
const monthISO = () => todayISO().slice(0,7);
const thaiDate = (value) => value ? new Date(value+"T00:00:00").toLocaleDateString("th-TH",{day:"numeric",month:"short",year:"2-digit"}) : "-";
const monthRows = () => transactions.filter(t => String(t.transaction_date).slice(0,7)===monthISO());
const categoryName = (id) => categories.find(c=>c.id===id)?.name || "ไม่ระบุหมวดหมู่";
const categoryIcon = (id) => categories.find(c=>c.id===id)?.icon || "◈";
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600)}
function setPage(name){
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===`page-${name}`));
  document.querySelectorAll(".nav-link[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===name));
  const titles={overview:["ภาพรวม","จัดการเงินได้ทุกวัน"],activity:["รายการ","ประวัติรายรับและรายจ่ายของคุณ"],insights:["สรุปการใช้งาน","วิเคราะห์พฤติกรรมการใช้เงิน"],budgets:["งบประมาณ","ติดตามวงเงินแยกตามหมวดหมู่"]};
  $("page-title").textContent=titles[name][0];$("page-subtitle").textContent=titles[name][1];
}
function render(){
  const rows=monthRows(), income=rows.filter(t=>t.type==="income").reduce((s,t)=>s+Number(t.amount),0), expense=rows.filter(t=>t.type==="expense").reduce((s,t)=>s+Number(t.amount),0);
  $("balance-total").textContent=money(income-expense);$("income-total").textContent=money(income);$("expense-total").textContent=money(expense);
  $("income-stat").textContent=money(income);$("expense-stat").textContent=money(expense);
  $("insight-income").textContent=money(income);$("insight-expense").textContent=money(expense);
  $("month-label").textContent=new Date().toLocaleDateString("th-TH",{month:"short",year:"numeric"});
  renderList("recent-list",transactions.slice(0,5),false);filterAndRender();renderBudgets();renderChart();
}
function renderList(targetId,list,actions=true){
  const el=$(targetId);
  if(!list.length){el.innerHTML='<div class="empty-state">ยังไม่มีข้อมูลในส่วนนี้</div>';return}
  el.innerHTML=list.map(t=>`<div class="transaction-row">
    <div class="tx-icon">${escapeHTML(categoryIcon(t.category_id))}</div>
    <div class="tx-info"><b>${escapeHTML(t.description)}</b><small>${escapeHTML(categoryName(t.category_id))} · ${thaiDate(t.transaction_date)} · ${escapeHTML(t.payment_method||"ไม่ระบุ")}</small></div>
    <div class="tx-amount ${t.type}">${t.type==="income"?"+":"−"}${money(t.amount)}</div>
    ${actions?`<div class="tx-actions"><button class="icon-btn" data-edit="${t.id}">แก้ไข</button><button class="icon-btn" data-delete="${t.id}">ลบ</button></div>`:""}
  </div>`).join("");
}
function escapeHTML(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function filterAndRender(){
  const q=$("search-input").value.trim().toLowerCase(), type=$("type-filter").value, cat=$("category-filter").value;
  const list=transactions.filter(t=>(!q||`${t.description} ${categoryName(t.category_id)}`.toLowerCase().includes(q))&&(type==="all"||t.type===type)&&(cat==="all"||t.category_id===cat));
  $("activity-count").textContent=`ทั้งหมด ${list.length} รายการ`;renderList("all-list",list,true);
}
function populateCategories(){
  const opts=categories.map(c=>`<option value="${c.id}">${escapeHTML(c.icon||"")} ${escapeHTML(c.name)}</option>`).join("");
  $("category").innerHTML=opts;$("budget-category").innerHTML=categories.filter(c=>c.type==="expense").map(c=>`<option value="${c.id}">${escapeHTML(c.name)}</option>`).join("");
  $("category-filter").innerHTML='<option value="all">ทุกหมวดหมู่</option>'+opts;
}
function renderChart(){
  const grouped={};monthRows().filter(t=>t.type==="expense").forEach(t=>{grouped[t.category_id]=(grouped[t.category_id]||0)+Number(t.amount)});
  const entries=Object.entries(grouped).map(([id,value])=>({name:categoryName(id),value})).sort((a,b)=>b.value-a.value);
  $("category-breakdown").innerHTML=entries.length?entries.map(x=>`<div class="breakdown-item"><span>${escapeHTML(x.name)}</span><b>${money(x.value)}</b></div>`).join(""):'<div class="empty-state">ยังไม่มีรายจ่ายในเดือนนี้</div>';
  const canvas=$("category-chart");if(!canvas)return;
  if(chartInstance)chartInstance.destroy();
  if(typeof Chart!=="undefined")chartInstance=new Chart(canvas,{type:"bar",data:{labels:entries.map(x=>x.name),datasets:[{label:"รายจ่าย",data:entries.map(x=>x.value),backgroundColor:["#6238c5","#a58be8","#70a88c","#df916c","#c4b4e9"],borderRadius:9,maxBarThickness:42}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,grid:{color:"#f0edf3"}},x:{grid:{display:false}}}}});
}
function renderBudgets(){
  const host=$("budget-list");
  if(!budgets.length){host.innerHTML='<div class="empty-state">ยังไม่มีงบประมาณ กด “ตั้งงบประมาณ” เพื่อเริ่มต้น</div>';return}
  host.innerHTML=budgets.map(b=>{const used=monthRows().filter(t=>t.type==="expense"&&t.category_id===b.category_id).reduce((s,t)=>s+Number(t.amount),0),limit=Number(b.amount),pct=limit?Math.min(100,used/limit*100):0;
    return `<article class="budget-card"><div class="budget-head"><b>${escapeHTML(categoryName(b.category_id))}</b><button class="icon-btn" data-budget-delete="${b.id}">ลบ</button></div><div class="budget-amount">${money(limit)}</div><div class="progress"><span style="width:${pct}%"></span></div><div class="budget-meta"><span>ใช้ไป ${money(used)}</span><span>${pct.toFixed(0)}%</span></div><div class="budget-meta"><span>คงเหลือ</span><b>${money(Math.max(0,limit-used))}</b></div></article>`}).join("");
}
async function loadData(){
  if(!db){toast("กรุณาตั้งค่า Supabase URL และ anon key ใน js/supabase.js");return}
  const [c,t,b]=await Promise.all([
    db.from("categories").select("*").order("name"),
    db.from("transactions").select("*").order("transaction_date",{ascending:false}).order("created_at",{ascending:false}),
    db.from("budgets").select("*").eq("budget_month",monthISO()+"-01")
  ]);
  const error=c.error||t.error||b.error;if(error){console.error(error);toast("โหลดข้อมูลไม่สำเร็จ: "+error.message);return}
  categories=c.data||[];transactions=t.data||[];budgets=b.data||[];populateCategories();render();
}
function openTransaction(item=null){
  $("transaction-form").reset();$("transaction-id").value=item?.id||"";$("form-title").textContent=item?"แก้ไขรายการ":"บันทึกรายการ";
  setType(item?.type||"expense");$("amount").value=item?.amount||"";$("category").value=item?.category_id||$("category").options[0]?.value||"";
  $("description").value=item?.description||"";$("transaction-date").value=item?.transaction_date||todayISO();$("payment").value=item?.payment_method||"เงินสด";
  $("transaction-message").textContent="";$("transaction-dialog").showModal();
}
function setType(type){currentType=type;$("transaction-type").value=type;document.querySelectorAll(".segment").forEach(b=>b.classList.toggle("active",b.dataset.type===type));}
async function saveTransaction(e){
  e.preventDefault();if(!db){$("transaction-message").textContent="กรุณาตั้งค่า Supabase ก่อน";return}
  const id=$("transaction-id").value;
  const payload={type:currentType,amount:Number($("amount").value),category_id:$("category").value,description:$("description").value.trim(),transaction_date:$("transaction-date").value,payment_method:$("payment").value};
  if(!payload.category_id){$("transaction-message").textContent="กรุณาสร้างหมวดหมู่ใน Supabase ก่อน";return}
  const result=id?await db.from("transactions").update(payload).eq("id",id):await db.from("transactions").insert(payload);
  if(result.error){$("transaction-message").textContent=result.error.message;return}
  $("transaction-dialog").close();toast(id?"แก้ไขรายการแล้ว":"บันทึกรายการแล้ว");await loadData();
}
async function deleteTransaction(id){if(!confirm("ต้องการลบรายการนี้ใช่หรือไม่?"))return;const {error}=await db.from("transactions").delete().eq("id",id);if(error){toast(error.message);return}toast("ลบรายการแล้ว");await loadData()}
async function saveBudget(e){
  e.preventDefault();if(!db){$("budget-message").textContent="กรุณาตั้งค่า Supabase ก่อน";return}
  const payload={category_id:$("budget-category").value,amount:Number($("budget-limit").value),budget_month:$("budget-month").value+"-01"};
  const {error}=await db.from("budgets").upsert(payload,{onConflict:"category_id,budget_month"});
  if(error){$("budget-message").textContent=error.message;return}
  $("budget-dialog").close();toast("บันทึกงบประมาณแล้ว");await loadData();
}
async function deleteBudget(id){if(!confirm("ลบงบประมาณนี้ใช่หรือไม่?"))return;const {error}=await db.from("budgets").delete().eq("id",id);if(error){toast(error.message);return}await loadData()}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>setPage(b.dataset.page)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>setPage(b.dataset.goto)));
$("quick-add").addEventListener("click",()=>openTransaction());$("mobile-add").addEventListener("click",()=>openTransaction());
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>$(b.dataset.close).close()));
document.querySelectorAll(".segment").forEach(b=>b.addEventListener("click",()=>setType(b.dataset.type)));
$("transaction-form").addEventListener("submit",saveTransaction);$("budget-form").addEventListener("submit",saveBudget);
$("search-input").addEventListener("input",filterAndRender);$("type-filter").addEventListener("change",filterAndRender);$("category-filter").addEventListener("change",filterAndRender);
$("add-budget").addEventListener("click",()=>{$("budget-form").reset();$("budget-month").value=monthISO();$("budget-dialog").showModal()});
document.addEventListener("click",e=>{const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]"),bd=e.target.closest("[data-budget-delete]");if(edit){const item=transactions.find(t=>t.id===edit.dataset.edit);if(item)openTransaction(item)}if(del)deleteTransaction(del.dataset.delete);if(bd)deleteBudget(bd.dataset.budgetDelete)});
$("today-label").textContent=new Date().toLocaleDateString("th-TH",{weekday:"short",day:"numeric",month:"short",year:"numeric"});
$("transaction-date").value=todayISO();$("month-label").textContent=new Date().toLocaleDateString("th-TH",{month:"short",year:"numeric"});
loadData();
