const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const escapeHTML=(value)=>String(value).replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const toast=(message)=>{const t=$('.toast');if(!t)return;t.textContent=message;t.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove('show'),3000)};
const now=new Date();if($('time'))$('time').textContent=new Intl.DateTimeFormat('en',{weekday:'short',day:'numeric',month:'short',year:'numeric'}).format(now);
const menuToggle=$('.menu-toggle'),sidebar=$('.sidebar');
menuToggle?.addEventListener('click',()=>{const isOpen=sidebar.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(isOpen))});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&sidebar?.classList.contains('open')){sidebar.classList.remove('open');menuToggle?.setAttribute('aria-expanded','false');menuToggle?.focus()}});
document.addEventListener('click',event=>{if(window.innerWidth<=600&&sidebar?.classList.contains('open')&&!sidebar.contains(event.target)&&!menuToggle?.contains(event.target)){sidebar.classList.remove('open');menuToggle?.setAttribute('aria-expanded','false')}});
$$('[data-demo]').forEach(b=>b.addEventListener('click',()=>toast(b.dataset.demo)));
$$('input[name="type"]').forEach(r=>r.addEventListener('change',()=>$('.international').hidden=$('input[name="type"]:checked').value!=='International'));
const form=$('#travel-form');form?.addEventListener('submit',e=>{e.preventDefault();const d=form.elements.namedItem('departure').value,ret=form.elements.namedItem('return').value;if(ret<d){form.elements.namedItem('return').setCustomValidity('Return date must be on or after departure.');form.elements.namedItem('return').reportValidity();form.elements.namedItem('return').addEventListener('change',()=>form.elements.namedItem('return').setCustomValidity(''),{once:true});return}toast('Review step preview. No request was submitted or saved.');});
$('#reconcile-form')?.addEventListener('submit',e=>{e.preventDefault();toast('Closeout draft preview. Nothing was saved.');});
const table=$('#requests');function filterRequests(){if(!table)return;const q=($('[data-search="requests"]')?.value||'').toLowerCase(),status=$('[data-filter="requests"]')?.value||'all';$$('tbody tr',table).forEach(row=>{const match=row.innerText.toLowerCase().includes(q),statusOk=status==='all'||row.innerText.includes(status);row.hidden=!(match&&statusOk)})} $('[data-search="requests"]')?.addEventListener('input',filterRequests);$('[data-filter="requests"]')?.addEventListener('change',filterRequests);
function reportRows(){
  const t=$('#reportTable');
  if(!t)return[];
  const q=($('#reportSearch')?.value||'').toLowerCase(),type=$('#reportType')?.value||'all',status=$('#reportStatus')?.value||'all',from=$('#fromDate')?.value||'',to=$('#toDate')?.value||'';
  const rows=$$('tbody tr',t).filter(r=>{const match=r.innerText.toLowerCase().includes(q),typeOk=type==='all'||r.dataset.type===type,statusOk=status==='all'||r.dataset.status===status,date=r.dataset.date;return match&&typeOk&&statusOk&&(!from||date>=from)&&(!to||date<=to)});
  $$('tbody tr',t).forEach(r=>r.hidden=!rows.includes(r));
  $('#total').textContent=rows.length;
  const statuses=['Pending approval','Approved','In administration','Reconciliation due','Closed'];
  const statusCount=(name)=>rows.filter(row=>row.dataset.status.toLowerCase()===name.toLowerCase()).length;
  const counts=statuses.map(statusCount),maxCount=Math.max(1,...counts);
  $$('.bar-chart label').forEach((label,index)=>{
    const count=counts[index]||0;
    const countNode=[...label.childNodes].reverse().find(node=>node.nodeType===Node.TEXT_NODE&&node.textContent.trim());
    if(countNode)countNode.textContent=` ${count}`;
    const bar=label.querySelector('i b');
    if(bar)bar.style.width=`${count/maxCount*100}%`;
  });
  $('#awaitingApproval').textContent=statusCount('Pending approval');
  $('#upcomingTrips').textContent=rows.filter(row=>row.dataset.date>=new Date().toISOString().slice(0,10)).length;
  $('#reconciliationDue').textContent=statusCount('Reconciliation Due');
  const domestic=rows.filter(row=>row.dataset.type==='Domestic').length;
  const international=rows.filter(row=>row.dataset.type==='International').length;
  const totalTypes=domestic+international;
  const domesticShare=totalTypes?domestic/totalTypes*100:0;
  const donut=$('.tripmix .donut');
  donut.style.background=`conic-gradient(var(--teal) 0 ${domesticShare}%, #d9d7ee ${domesticShare}% 100%)`;
  $('#mixTotal').textContent=totalTypes;
  $('#mixLegend').textContent=`● Domestic ${domestic}　 ● International ${international}`;
  return rows;
}
['reportSearch','reportType','reportStatus','fromDate','toDate'].forEach(id=>$('#'+id)?.addEventListener(id==='reportSearch'?'input':'change',reportRows));$('#clearReport')?.addEventListener('click',()=>{['fromDate','toDate'].forEach(id=>$('#'+id).value='');$('#reportType').value='all';$('#reportStatus').value='all';reportRows()});
$('#exportCsv')?.addEventListener('click',()=>{const rows=reportRows(),table=$('#reportTable'),head=$$('thead th',table).map(x=>x.innerText),quote=x=>'"'+String(x).replaceAll('"','""')+'"',csv=[head,...rows.map(r=>$$('td',r).map(c=>c.innerText))].map(r=>r.map(quote).join(',')).join('\r\n'),url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='kent-travel-register.csv';a.click();URL.revokeObjectURL(url);toast(`Exported ${rows.length} sample records.`)});
$('#markRead')?.addEventListener('click',()=>{$$('.notifications article').forEach(a=>a.classList.add('read'));toast('Notifications marked as read.')});

// Role-aware, sample-data travel calendar.
const calendarGrid = $('#calendarGrid');
if (calendarGrid) {
  const trips = [
    { id: 'TR-2026-0148', employee: 'Ahmed Rahman', destination: 'Singapore', project: 'PRJ-1042', start: '2026-11-28', end: '2026-12-02', status: 'Pending approval', purpose: 'Project delivery' },
    { id: 'TR-2026-0142', employee: 'Pooja Malusare', destination: 'Doha', project: 'PRJ-2310', start: '2026-12-04', end: '2026-12-06', status: 'Approved', purpose: 'Client workshop' },
    { id: 'TR-2026-0136', employee: 'Pooja Malusare', destination: 'Dubai', project: 'PRJ-1042', start: '2026-12-08', end: '2026-12-10', status: 'In administration', purpose: 'Team planning' },
    { id: 'TR-2026-0132', employee: 'Daniel Thomas', destination: 'London', project: 'PRJ-9981', start: '2026-12-12', end: '2026-12-17', status: 'Confirmed', purpose: 'Project mobilisation' },
    { id: 'TR-2026-0128', employee: 'Lina Joseph', destination: 'Abu Dhabi', project: 'PRJ-1042', start: '2026-12-15', end: '2026-12-16', status: 'Approved', purpose: 'Supplier meeting' },
    { id: 'TR-2026-0150', employee: 'Maya George', destination: 'Doha', project: 'PRJ-1042', start: '2026-12-15', end: '2026-12-18', status: 'Approved', purpose: 'Project workshop' },
    { id: 'TR-2026-0121', employee: 'Omar Haddad', destination: 'Muscat', project: 'PRJ-2310', start: '2026-11-27', end: '2026-11-29', status: 'Approved', purpose: 'Site visit' },
    { id: 'TR-2026-0119', employee: 'Sarah Khan', destination: 'Singapore', project: 'PRJ-1042', start: '2026-12-20', end: '2026-12-23', status: 'Approved', purpose: 'Regional planning' },
    { id: 'TR-2026-0116', employee: 'Ahmed Rahman', destination: 'Riyadh', project: 'PRJ-2310', start: '2026-12-22', end: '2026-12-24', status: 'Confirmed', purpose: 'Client review' }
  ];
  const dateValue = (value) => new Date(`${value}T12:00:00`);
  const today = new Date();
  const nextPersonalTrip = trips
    .filter((trip) => trip.employee === 'Pooja Malusare' && trip.end >= today.toISOString().slice(0, 10))
    .sort((a, b) => a.start.localeCompare(b.start))[0];
  let shownMonth = nextPersonalTrip ? dateValue(nextPersonalTrip.start) : new Date();
  shownMonth.setDate(1);
  const dateLabel = (value) => new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' }).format(dateValue(value));
  const role = () => $('#calendarRole').value;

  function getCalendarTrips() {
    const selectedRole = role();
    const employee = $('#calendarEmployee').value;
    const destination = $('#calendarDestination').value.trim().toLowerCase();
    const project = $('#calendarProject').value;
    const status = $('#calendarStatus').value;
    const from = $('#calendarFrom').value;
    const to = $('#calendarTo').value;
    return trips.filter((trip) => {
      const statusAllowed = ['Approved', 'Confirmed'].includes(trip.status);
      const roleAllowed = selectedRole === 'employee'
        ? trip.employee === 'Pooja Malusare'
        : selectedRole === 'manager'
          ? ['PRJ-1042', 'PRJ-2310'].includes(trip.project)
          : true;
      const employeeAllowed = selectedRole === 'employee' || employee === 'all' || trip.employee === employee;
      const destinationAllowed = !destination || trip.destination.toLowerCase().includes(destination);
      const projectAllowed = project === 'all' || trip.project === project;
      const selectedStatusAllowed = status === 'all' || trip.status === status;
      const dateAllowed = (!from || trip.end >= from) && (!to || trip.start <= to);
      return statusAllowed && roleAllowed && employeeAllowed && destinationAllowed && projectAllowed && selectedStatusAllowed && dateAllowed;
    });
  }

  function tripOverlaps(trip, others) {
    return others.some((other) => other.id !== trip.id && other.project === trip.project && trip.start <= other.end && other.start <= trip.end);
  }

  function renderOverlapWatch(matchingTrips) {
    const pairs = [];
    matchingTrips.forEach((trip, index) => matchingTrips.slice(index + 1).forEach((other) => {
      if (trip.project !== other.project) return;
      const overlapStart = trip.start > other.start ? trip.start : other.start;
      const overlapEnd = trip.end < other.end ? trip.end : other.end;
      if (overlapStart <= overlapEnd) pairs.push({ project: trip.project, start: overlapStart, end: overlapEnd, names: [trip.employee, other.employee], places: [trip.destination, other.destination] });
    }));
    const container = $('#overlapList');
    container.innerHTML = pairs.length
      ? pairs.slice(0, 4).map((item) => `<div class="overlap-item"><strong>${escapeHTML(item.project)} · ${dateLabel(item.start)} – ${dateLabel(item.end)}</strong><span>${escapeHTML(item.names[0])} (${escapeHTML(item.places[0])}) overlaps with ${escapeHTML(item.names[1])} (${escapeHTML(item.places[1])}).</span></div>`).join('')
      : '<div class="overlap-clear">No overlapping trips found for the current view.</div>';
  }

  function renderCalendar() {
    const matchingTrips = getCalendarTrips();
    const selectedRole = role();
    $('#employeeFilterWrap').hidden = selectedRole === 'employee';
    $('#calendarScope').textContent = selectedRole === 'employee'
      ? 'Showing Pooja Malusare’s approved and confirmed trips.'
      : selectedRole === 'manager'
        ? 'Showing approved and confirmed trips for your project team (PRJ-1042 and PRJ-2310).'
        : 'Showing approved and confirmed travel across the organization.';
    const year = shownMonth.getFullYear();
    const month = shownMonth.getMonth();
    const monthStart = new Date(year, month, 1);
    const offset = (monthStart.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = Math.ceil((offset + daysInMonth) / 7) * 7;
    const today = new Date();
    $('#monthLabel').textContent = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(shownMonth);
    calendarGrid.innerHTML = Array.from({ length: cells }, (_, index) => {
      const day = new Date(year, month, index - offset + 1);
      const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
      const dayTrips = matchingTrips.filter((trip) => trip.start <= key && trip.end >= key);
      const isToday = day.toDateString() === today.toDateString();
      const overlaps = dayTrips.some((trip) => tripOverlaps(trip, matchingTrips));
      const classes = ['calendar-day', day.getMonth() !== month ? 'outside' : '', isToday ? 'today' : '', overlaps ? 'overlap' : ''].filter(Boolean).join(' ');
      const events = dayTrips.slice(0, 2).map((trip) => `<a class="calendar-event ${trip.status.toLowerCase()} ${tripOverlaps(trip, matchingTrips) ? 'overlap-event' : ''}" href="request-detail.html" title="${escapeHTML(`${trip.employee} · ${trip.destination} · ${trip.status}`)}">${escapeHTML(trip.destination)} · ${escapeHTML(trip.employee.split(' ')[0])}</a>`).join('');
      const more = dayTrips.length > 2 ? `<span class="calendar-more">+${dayTrips.length - 2} more</span>` : '';
      return `<div class="${classes}" ${overlaps ? 'title="Project trips overlap on this date"' : ''}><span class="calendar-date">${day.getDate()}</span><div class="calendar-events">${events}${more}</div></div>`;
    }).join('');
    const rows = $('#calendarTripRows');
    rows.innerHTML = matchingTrips.map((trip) => `<tr><td><strong>${escapeHTML(trip.id)}</strong><small>${escapeHTML(trip.purpose)}</small></td><td>${escapeHTML(trip.employee)}</td><td>${escapeHTML(trip.destination)}</td><td>${escapeHTML(trip.project)}${tripOverlaps(trip, matchingTrips) ? '<small class="overlap-flag">Schedule overlap</small>' : ''}</td><td>${dateLabel(trip.start)} – ${dateLabel(trip.end)}</td><td><span class="calendar-status ${trip.status.toLowerCase()}">${escapeHTML(trip.status)}</span></td><td><a href="request-detail.html" aria-label="View ${escapeHTML(trip.id)}">→</a></td></tr>`).join('');
    $('#calendarEmpty').hidden = matchingTrips.length > 0;
    $('#calendarResultCount').textContent = `${matchingTrips.length} approved or confirmed trips in this view`;
    renderOverlapWatch(matchingTrips);
  }

  ['calendarRole', 'calendarEmployee', 'calendarDestination', 'calendarProject', 'calendarStatus', 'calendarFrom', 'calendarTo'].forEach((id) => {
    const element = $('#' + id);
    element.addEventListener(id === 'calendarDestination' ? 'input' : 'change', renderCalendar);
  });
  $('#prevMonth').addEventListener('click', () => { shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() - 1, 1); renderCalendar(); });
  $('#nextMonth').addEventListener('click', () => { shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + 1, 1); renderCalendar(); });
  $('#todayMonth').addEventListener('click', () => { shownMonth = new Date(); shownMonth.setDate(1); renderCalendar(); });
  $('#clearCalendarFilters').addEventListener('click', () => {
    ['calendarFrom', 'calendarTo'].forEach((id) => { $('#' + id).value = ''; });
    $('#calendarEmployee').value = 'all'; $('#calendarDestination').value = '';
    $('#calendarProject').value = 'all'; $('#calendarStatus').value = 'all'; renderCalendar();
  });
  renderCalendar();
}

// Simple people-directory role assignment preview (session-only demo state).
const simplePeopleTable=$('#simplePeopleTable');
if(simplePeopleTable){
  const simplePeople=[...simplePeopleTable.querySelectorAll('tbody tr')];
  const selectedPerson=$('#simpleSelectedPerson');
  const roleSelect=$('#simpleRoleSelect');
  const roleDescription=$('#simpleRoleDescription');
  let activePerson=simplePeople[0]||null;
  const elevatedRoles={
    ADMIN:{label:'Admin',description:'Manage role assignments for people in the directory.'},
    PROJECT_MANAGER:{label:'Project manager',description:'View travel connected to assigned projects.'},
    FINANCE_MANAGER:{label:'Finance manager',description:'Review permitted finance and reconciliation records.'},
    SYSTEM_ADMIN:{label:'System admin',description:'Manage system settings and application configuration.'},
    TRAVEL_ADMIN:{label:'Travel admin',description:'Coordinate assigned travel desk and booking work.'}
  };

  function getRoles(person){return (person?.dataset.roles||'').split(',').filter(Boolean)}
  function addRoleChip(container,code,person,removable){
    const chip=document.createElement('span');chip.className=`simple-role-chip ${code==='EMPLOYEE'?'default':''}`;
    const name=code==='EMPLOYEE'?'Employee':elevatedRoles[code]?.label||code;
    const text=document.createElement('span');text.textContent=name;chip.append(text);
    if(removable){const remove=document.createElement('button');remove.type='button';remove.dataset.simpleRemove=code;remove.setAttribute('aria-label',`Remove ${name} from ${person.dataset.name}`);remove.textContent='×';chip.append(remove)}
    container.append(chip);
  }
  function renderSimplePerson(person){
    const roles=getRoles(person),chips=$('.simple-role-chips',person);chips.replaceChildren();addRoleChip(chips,'EMPLOYEE',person,false);roles.forEach(role=>addRoleChip(chips,role,person,false));
  }
  function renderCurrentRoles(){
    if(!activePerson)return;
    const roles=getRoles(activePerson),container=$('#simpleAssignedRoles');container.replaceChildren();
    if(!roles.length){const note=document.createElement('p');note.className='simple-no-roles';note.textContent='No additional roles assigned.';container.append(note)}
    roles.forEach(role=>addRoleChip(container,role,activePerson,true));
    $('#simpleRoleCount').textContent=roles.length;
  }
  function choosePerson(person){
    if(!person)return;
    activePerson=person;simplePeople.forEach(row=>row.classList.toggle('selected',row===person));
    const identity=document.createElement('div');identity.className='simple-person';
    const initials=document.createElement('i');initials.textContent=person.querySelector('.simple-person i').textContent;
    const details=document.createElement('span'),name=document.createElement('strong'),email=document.createElement('small');
    name.textContent=person.dataset.name;email.textContent=`${person.dataset.email} · ${person.dataset.department}`;details.append(name,email);identity.append(initials,details);selectedPerson.replaceChildren(identity);
    roleSelect.value='';roleDescription.textContent='Select a role to see a short description.';renderCurrentRoles();
  }
  function filterSimplePeople(){
    const query=$('#simplePeopleSearch').value.trim().toLowerCase(),role=$('#simpleRoleFilter').value;let visible=0;
    simplePeople.forEach(person=>{
      const roles=getRoles(person),matches=(person.innerText+' '+person.dataset.email).toLowerCase().includes(query);
      const roleMatches=role==='all'||(role==='EMPLOYEE'?true:roles.includes(role));
      person.hidden=!(matches&&roleMatches);if(!person.hidden)visible++;
    });
    $('#simpleDirectoryCount').textContent=`${visible} ${visible===1?'person':'people'}`;$('#simpleDirectoryEmpty').hidden=visible>0;
  }
  simplePeople.forEach(person=>{renderSimplePerson(person);$('[data-simple-manage]',person).addEventListener('click',()=>choosePerson(person))});
  choosePerson(activePerson);filterSimplePeople();
  $('#simplePeopleSearch').addEventListener('input',filterSimplePeople);$('#simpleRoleFilter').addEventListener('change',filterSimplePeople);
  $('#clearSimplePeople').addEventListener('click',()=>{$('#simplePeopleSearch').value='';$('#simpleRoleFilter').value='all';filterSimplePeople()});
  roleSelect.addEventListener('change',()=>{const selected=elevatedRoles[roleSelect.value];roleDescription.textContent=selected?selected.description:'Select a role to see a short description.'});
  $('#simpleAssignRole').addEventListener('click',()=>{
    if(!activePerson)return;const role=roleSelect.value;if(!role){toast('Choose a role to assign.');roleSelect.focus();return}
    const roles=getRoles(activePerson);if(roles.includes(role)){toast('This role is already assigned.');return}
    roles.push(role);activePerson.dataset.roles=roles.join(',');renderSimplePerson(activePerson);renderCurrentRoles();filterSimplePeople();roleSelect.value='';roleDescription.textContent='Role assigned in this browser session only.';toast(`${elevatedRoles[role].label} assigned in this browser session only.`);
  });
  $('#simpleAssignedRoles').addEventListener('click',event=>{
    const button=event.target.closest('[data-simple-remove]');if(!button||!activePerson)return;
    const code=button.dataset.simpleRemove;activePerson.dataset.roles=getRoles(activePerson).filter(role=>role!==code).join(',');renderSimplePerson(activePerson);renderCurrentRoles();filterSimplePeople();toast(`${elevatedRoles[code].label} removed in this browser session only.`);
  });
}

// Booking and travel arrangements: browser-only draft state, keyed by request ID.
const arrangementGrid=$('#arrangementGrid');
if(arrangementGrid){
  const params=new URLSearchParams(location.search);
  const requestId=params.get('request')||'TR-2026-0136';
  const requestSamples={
    'TR-2026-0136':{traveler:'Pooja Malusare',email:'pooja.malusare@kent.example',destination:'Dubai, UAE',type:'Domestic travel',dates:'08–10 Dec 2026',purpose:'Project delivery · PRJ-1042',required:{flight:true,hotel:true,advance:true,visa:false,forex:false,insurance:true,ground:true}},
    'TR-2026-0132':{traveler:'Daniel Thomas',email:'daniel.thomas@kent.example',destination:'London, UK',type:'International travel',dates:'12–18 Dec 2026',purpose:'Client workshop · PRJ-2310',required:{flight:true,hotel:true,advance:true,visa:true,forex:true,insurance:true,ground:true}},
    'TR-2026-0128':{traveler:'Lina Joseph',email:'lina.joseph@kent.example',destination:'Abu Dhabi, UAE',type:'Domestic travel',dates:'15–17 Dec 2026',purpose:'Team planning · PRJ-1042',required:{flight:true,hotel:true,advance:false,visa:false,forex:false,insurance:true,ground:true}}
  };
  const trip=requestSamples[requestId]||requestSamples['TR-2026-0136'];
  const storageKey=`kent-travel-arrangements-${requestId}`;
  $('#bookingRequestId').textContent=requestSamples[requestId]?requestId:requestId;
  $('#bookingTraveler').textContent=trip.traveler;$('#bookingEmail').textContent=trip.email;
  $('#bookingDestination').textContent=trip.destination;$('#bookingTripType').textContent=trip.type;
  $('#bookingDates').textContent=trip.dates;$('#bookingPurpose').textContent=trip.purpose;
  const defaults={
    flight:{status:'Not started'},hotel:{status:'Not started'},advance:{status:'Not started'},
    visa:{required:trip.required.visa?'yes':'no',status:trip.required.visa?'Not started':'Not required'},
    forex:{required:trip.required.forex?'yes':'no',status:trip.required.forex?'Not started':'Not required'},
    insurance:{status:'Not started'},ground:{required:trip.required.ground?'yes':'no',status:trip.required.ground?'Not started':'Not required'}
  };
  if(requestId==='TR-2026-0136'){defaults.flight.status='In progress';defaults.advance.status='Booked / issued / paid';defaults.advance.requested='1500';defaults.advance.approved='1200';defaults.advance.currency='AED';defaults.advance.paymentDate='2026-11-26'}
  if(requestId==='TR-2026-0132'){defaults.visa.status='In progress';defaults.visa.application='Submitted'}
  let saved={};try{saved=JSON.parse(localStorage.getItem(storageKey)||'{}')}catch{}
  const cards=$$('.arrangement-card',arrangementGrid);
  function setRequired(card,required){card.dataset.required=String(required);const state=$('.arrangement-state',card);state.textContent=required?'Required':'Not required';state.classList.toggle('optional',!required)}
  function saveArrangements(){const data={};cards.forEach(card=>{data[card.dataset.arrangement]={};$$('[data-field]',card).forEach(field=>data[card.dataset.arrangement][field.dataset.field]=field.type==='checkbox'?field.checked:field.value)});try{localStorage.setItem(storageKey,JSON.stringify(data));$('#bookingSaveMessage').textContent='Saved in this browser · '+new Intl.DateTimeFormat('en',{hour:'numeric',minute:'2-digit'}).format(new Date())}catch{$('#bookingSaveMessage').textContent='Unable to save in this browser.'}}
  function updateReadiness(){
    const required=cards.filter(card=>card.dataset.required==='true');
    const complete=required.filter(card=>card.querySelector('[data-field="status"]')?.value==='Booked / issued / paid').length;
    const total=required.length,percent=total?Math.round(complete/total*100):100;
    $('#readinessBar').style.width=`${percent}%`;
    $('#readinessCount').textContent=`${complete} of ${total} required arrangements complete`;
    const allDone=complete===total;
    $('#readinessStatus').textContent=allDone?'Ready for travel':'In progress';
    $('#readinessStatus').classList.toggle('ready',allDone);
    $('#readinessCaption').textContent=allDone?'All required arrangements are marked complete.':'Complete required arrangements to prepare this traveler.';
    const stepper=$('#readinessSteps');stepper.replaceChildren();
    cards.forEach((card,index)=>{const status=card.querySelector('[data-field="status"]')?.value||'Not started',isRequired=card.dataset.required==='true',isComplete=status==='Booked / issued / paid';card.dataset.status=status;const state=$('.arrangement-state',card);state.textContent=isRequired?status:'Not required';state.classList.toggle('complete',isComplete);state.classList.toggle('optional',!isRequired);const step=document.createElement('div');step.className=`readiness-step ${isComplete?'complete':''} ${!isRequired?'optional':''} ${status==='In progress'?'current':''}`;step.setAttribute('aria-label',`${card.dataset.name}: ${!isRequired?'Not required':isComplete?'Complete':status}`);const circle=document.createElement('span');circle.className='readiness-step-circle';circle.textContent=isComplete?'✓':!isRequired?'–':String(index+1);const label=document.createElement('small');label.textContent=card.dataset.name;step.append(circle,label);stepper.append(step)});
  }
  cards.forEach(card=>{
    const key=card.dataset.arrangement,values={...(defaults[key]||{}),...(saved[key]||{})};
    $$('[data-field]',card).forEach(field=>{if(Object.hasOwn(values,field.dataset.field)){if(field.type==='checkbox')field.checked=Boolean(values[field.dataset.field]);else field.value=values[field.dataset.field]}});
    const returnToggle=card.querySelector('[data-field="returnIncluded"]'),returnFields=card.querySelector('[data-return-fields]');
    if(returnToggle&&returnFields){returnFields.hidden=!returnToggle.checked;returnToggle.addEventListener('change',()=>{returnFields.hidden=!returnToggle.checked;saveArrangements()})}
    const requiredField=card.querySelector('[data-field="required"]');
    if(requiredField){setRequired(card,requiredField.value==='yes');requiredField.addEventListener('change',()=>{setRequired(card,requiredField.value==='yes');const status=card.querySelector('[data-field="status"]');if(requiredField.value==='no')status.value='Not required';else if(status.value==='Not required')status.value='Not started';saveArrangements();updateReadiness()})}
    else if(card.dataset.required==='false')setRequired(card,false);
    if(card.querySelector('[data-field="status"]')?.value==='Not required')setRequired(card,false);
    $$('[data-field]',card).forEach(field=>field.addEventListener('input',()=>{saveArrangements();updateReadiness()}));
    $$('select[data-field]',card).forEach(field=>field.addEventListener('change',()=>{if(field.dataset.field==='status'){if(field.value==='Not required')setRequired(card,false);else if(!requiredField||requiredField.value==='yes')setRequired(card,true)}saveArrangements();updateReadiness()}));
  });
  updateReadiness();
  const selectedItem=params.get('item');
  if(selectedItem){const selected=$('#arrangement-'+selectedItem);if(selected){selected.classList.add('arrangement-focused');setTimeout(()=>selected.scrollIntoView({behavior:'smooth',block:'center'}),150)}}
  $('#resetBookingDemo').addEventListener('click',()=>{localStorage.removeItem(storageKey);location.reload()});
}

// Summarize arrangements per request in the travel-admin queue.
const requestSummaryDefaults={
  'TR-2026-0136':{flight:'In progress',hotel:'Not started',advance:'Booked / issued / paid'},
  'TR-2026-0132':{visa:'In progress',forex:'Not started'},
  'TR-2026-0128':{insurance:'Booked / issued / paid',ground:'Not started'}
};
$$('[data-admin-request-summary]').forEach(row=>{
  const request=row.dataset.request,key=`kent-travel-arrangements-${request}`;let stored={};try{stored=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
  const ids=row.dataset.items.split(','),statuses=ids.map(id=>stored[id]?.status||requestSummaryDefaults[request]?.[id]||'Not started'),required=statuses.filter(status=>status!=='Not required'),complete=required.filter(status=>status==='Booked / issued / paid').length,ready=complete===required.length;
  const readiness=row.querySelector('[data-request-readiness]'),count=row.querySelector('[data-request-count]');readiness.textContent=ready?'Ready':'In progress';readiness.className=`admin-readiness-pill ${ready?'ready':'progress'}`;count.textContent=`${complete} of ${required.length} complete`;
});

// Employee read-only booking view, reached from an item in My requests.
const employeeBookingList=$('#employeeBookingList');
if(employeeBookingList){
  const requestId=new URLSearchParams(location.search).get('request')||'TR-2026-0136';
  const employeeRequests={
    'TR-2026-0148':{destination:'Singapore, Singapore',dates:'28 Nov – 02 Dec 2026',purpose:'Project delivery · PRJ-1042',status:'Pending approval',approved:false,required:{flight:true,hotel:true,advance:true,visa:true,forex:true,insurance:true,ground:true}},
    'TR-2026-0142':{destination:'Doha, Qatar',dates:'04 – 06 Dec 2026',purpose:'Client workshop · PRJ-2310',status:'Approved',approved:true,required:{flight:true,hotel:true,advance:true,visa:true,forex:true,insurance:true,ground:true}},
    'TR-2026-0136':{destination:'Dubai, UAE',dates:'08 – 10 Dec 2026',purpose:'Project delivery · PRJ-1042',status:'In administration',approved:true,required:{flight:true,hotel:true,advance:true,visa:false,forex:false,insurance:true,ground:true}},
    'TR-2026-0121':{destination:'Muscat, Oman',dates:'20 – 23 Nov 2026',purpose:'Site visit · PRJ-1042',status:'Reconciliation due',approved:true,required:{flight:true,hotel:true,advance:true,visa:true,forex:true,insurance:true,ground:true}},
    'TR-2026-0118':{destination:'Riyadh, Saudi Arabia',dates:'16 – 19 Nov 2026',purpose:'Client review · PRJ-2310',status:'Closed',approved:true,required:{flight:true,hotel:true,advance:true,visa:true,forex:true,insurance:true,ground:true}}
  };
  const request=employeeRequests[requestId]||employeeRequests['TR-2026-0136'];
  const names={flight:'Flight tickets',visa:'Visa status',insurance:'Travel insurance',hotel:'Hotel',advance:'Advance payment',forex:'Forex card',ground:'Ground transport'};
  const fieldLabels={airline:'Outbound airline',itinerary:'Outbound itinerary',ticket:'Outbound ticket number',reference:'Booking reference',returnAirline:'Return airline',returnFlight:'Return flight number',returnItinerary:'Return itinerary',returnTicket:'Return ticket number',returnReference:'Return PNR / reference',hotel:'Hotel',location:'Location',checkin:'Check-in',checkout:'Check-out',requested:'Requested amount',approved:'Approved amount',currency:'Currency',paymentDate:'Payment date',application:'Application status',applicationDate:'Application date',issueDate:'Issue date',expiryDate:'Expiry date',amount:'Amount',loadDate:'Load date',provider:'Provider',policy:'Policy number',coverageStart:'Coverage starts',coverageEnd:'Coverage ends',coverage:'Coverage',pickupTime:'Pickup time',pickup:'Pickup',dropoff:'Drop-off',notes:'Notes'};
  const demoStatuses={
    'TR-2026-0136':{flight:'In progress',hotel:'Not started',advance:'Booked / issued / paid',visa:'Not required',forex:'Not required',insurance:'Not started',ground:'Not started'},
    'TR-2026-0142':{flight:'Not started',hotel:'Not started',advance:'Not started',visa:'Not started',forex:'Not started',insurance:'Not started',ground:'Not started'},
    'TR-2026-0121':{flight:'Booked / issued / paid',hotel:'Booked / issued / paid',advance:'Booked / issued / paid',visa:'Booked / issued / paid',forex:'Booked / issued / paid',insurance:'Booked / issued / paid',ground:'Booked / issued / paid'},
    'TR-2026-0118':{flight:'Booked / issued / paid',hotel:'Booked / issued / paid',advance:'Booked / issued / paid',visa:'Booked / issued / paid',forex:'Booked / issued / paid',insurance:'Booked / issued / paid',ground:'Booked / issued / paid'}
  };
  const key=`kent-travel-arrangements-${requestId}`;let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
  $('#employeeRequestId').textContent=requestId;$('#employeeDestination').textContent=request.destination;$('#employeeDates').textContent=request.dates;$('#employeePurpose').textContent=request.purpose;$('#employeeRequestStatus').textContent=request.status;
  const notApproved=!request.approved;$('#employeeApprovalNotice').hidden=!notApproved;employeeBookingList.hidden=notApproved;$('.employee-readiness').hidden=notApproved;
  if(!notApproved){
    const order=['flight','visa','insurance','hotel','advance','forex','ground'];let complete=0,total=0;const employeeStepper=$('#employeeReadinessSteps');employeeStepper.replaceChildren();
    order.forEach((id,index)=>{
      const item={...(saved[id]||{})};const status=item.status||demoStatuses[requestId]?.[id]||'Not started';
      const requiredField=item.required;let required=requiredField!==undefined?requiredField==='yes':request.required[id];if(status==='Not required')required=false;
      if(required){total++;if(status==='Booked / issued / paid')complete++}
      const step=document.createElement('div');step.className=`readiness-step ${status==='Booked / issued / paid'?'complete':''} ${!required?'optional':''} ${status==='In progress'?'current':''}`;step.setAttribute('aria-label',`${names[id]}: ${!required?'Not required':status==='Booked / issued / paid'?'Complete':status}`);const stepCircle=document.createElement('span');stepCircle.className='readiness-step-circle';stepCircle.textContent=status==='Booked / issued / paid'?'✓':!required?'–':String(index+1);const stepName=document.createElement('small');stepName.textContent=names[id];step.append(stepCircle,stepName);employeeStepper.append(step);
      const card=document.createElement('article');card.className='card employee-booking-card';
      const head=document.createElement('div');head.className='employee-booking-head';
      const icon=document.createElement('span');icon.className=`employee-arrangement-icon tone-${index%4}`;icon.textContent=['✈','▤','＋','⌂','¤','◉','↗'][index];
      const title=document.createElement('strong');title.textContent=names[id];
      const statusPill=document.createElement('span');statusPill.className='employee-booking-status';statusPill.textContent=status==='Booked / issued / paid'?({flight:'Booked',visa:'Issued',insurance:'Issued',hotel:'Booked',advance:'Paid',forex:'Issued',ground:'Booked'}[id]):status;statusPill.classList.add(status==='Booked / issued / paid'?'complete':status==='In progress'?'progress':!required?'optional':'pending');
      head.append(icon,title,statusPill);card.append(head);
      const relevant=Object.entries(item).filter(([field,value])=>field!=='status'&&field!=='required'&&field!=='returnIncluded'&&(item.returnIncluded||!field.startsWith('return'))&&fieldLabels[field]&&String(value||'').trim());
      if(item.returnIncluded){const fields=['returnAirline','returnFlight','returnItinerary','returnTicket','returnReference'];fields.forEach(field=>{if(item[field]&&!relevant.some(([key])=>key===field))relevant.push([field,item[field]])})}
      if(relevant.length){const details=document.createElement('dl');details.className='employee-booking-details';relevant.forEach(([field,value])=>{const wrap=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=fieldLabels[field]||field;dd.textContent=value;wrap.append(dt,dd);details.append(wrap)});card.append(details)}
      else{const empty=document.createElement('p');empty.className='employee-booking-empty';empty.textContent=required?'The travel desk has not added booking details yet.':'No arrangement is currently required for this trip.';card.append(empty)}
      employeeBookingList.append(card);
    });
    const percent=total?Math.round(complete/total*100):100,ready=complete===total;
    $('#employeeReadiness').textContent=ready?'Ready for travel':'In progress';$('#employeeReadinessText').textContent=ready?'All required travel arrangements are marked complete.':'The travel desk is updating your arrangements.';$('#employeeProgressBar').style.width=`${percent}%`;$('#employeeProgressCount').textContent=`${complete} of ${total} required arrangements complete`;
  }
}

// Two-stage, line-item approval preview: assigned PM first, then assigned FM.
const approvalDemoItems=[
  {id:'LI-0148-FLIGHT',request:'TR-2026-0148',type:'International',destination:'Singapore',traveler:'Ahmed Rahman',employeeId:'E-10482',email:'ahmed.rahman@kent.example',designation:'Project Engineer',dates:'28 Nov – 02 Dec 2026',project:'PRJ-1042 · TASK-08',projectCode:'PRJ-1042',manager:'Ahmed Rahman',submitted:'24 Nov 2026',purpose:'Project delivery',purposeDetail:'Project delivery and commissioning support.',lineItem:'Flight tickets',category:'Air travel',amount:'AED 4,800',service:'Economy return flight',justification:'Required to attend the project delivery workshop at the client site.',pmOwner:'Ahmed Rahman',fmOwner:'Omar Haddad',pmStatus:'Pending',fmStatus:'Pending'},
  {id:'LI-0148-HOTEL',request:'TR-2026-0148',type:'International',destination:'Singapore',traveler:'Ahmed Rahman',employeeId:'E-10482',email:'ahmed.rahman@kent.example',designation:'Project Engineer',dates:'28 Nov – 02 Dec 2026',project:'PRJ-1042 · TASK-08',projectCode:'PRJ-1042',manager:'Ahmed Rahman',submitted:'24 Nov 2026',purpose:'Project delivery',purposeDetail:'Project delivery and commissioning support.',lineItem:'Hotel accommodation',category:'Accommodation',amount:'AED 2,250',service:'4 nights · standard business hotel',justification:'Accommodation near the client site for the duration of the assignment.',pmOwner:'Ahmed Rahman',fmOwner:'Omar Haddad',pmStatus:'Pending',fmStatus:'Pending'},
  {id:'LI-0142-FLIGHT',request:'TR-2026-0142',type:'International',destination:'Doha',traveler:'Pooja Malusare',employeeId:'E-20416',email:'pooja.malusare@kent.example',designation:'Project Coordinator',dates:'04 – 06 Dec 2026',project:'PRJ-2310 · TASK-12',projectCode:'PRJ-2310',manager:'Lina Joseph',submitted:'23 Nov 2026',purpose:'Client workshop',purposeDetail:'Attend a client planning workshop and confirm project delivery milestones.',lineItem:'Flight tickets',category:'Air travel',amount:'AED 2,650',service:'Economy return flight',justification:'Travel is required to attend the customer workshop in person.',pmOwner:'Lina Joseph',fmOwner:'Sarah Khan',pmStatus:'Approved',fmStatus:'Pending',pmNote:'Dates and project need confirmed.'},
  {id:'LI-0142-ADVANCE',request:'TR-2026-0142',type:'International',destination:'Doha',traveler:'Pooja Malusare',employeeId:'E-20416',email:'pooja.malusare@kent.example',designation:'Project Coordinator',dates:'04 – 06 Dec 2026',project:'PRJ-2310 · TASK-12',projectCode:'PRJ-2310',manager:'Lina Joseph',submitted:'23 Nov 2026',purpose:'Client workshop',purposeDetail:'Attend a client planning workshop and confirm project delivery milestones.',lineItem:'Travel advance',category:'Advance payment',amount:'AED 1,200',service:'Requested travel advance',justification:'Advance requested for meals and local incidentals during the workshop.',pmOwner:'Lina Joseph',fmOwner:'Sarah Khan',pmStatus:'Approved',fmStatus:'Approved',pmNote:'Approved for project delivery.',fmNote:'Amount is within the project budget.'},
  {id:'LI-0136-FLIGHT',request:'TR-2026-0136',type:'Domestic',destination:'Dubai',traveler:'Pooja Malusare',employeeId:'E-20416',email:'pooja.malusare@kent.example',designation:'Project Coordinator',dates:'08 – 10 Dec 2026',project:'PRJ-1042 · TASK-03',projectCode:'PRJ-1042',manager:'Ahmed Rahman',submitted:'20 Nov 2026',purpose:'Team planning',purposeDetail:'Project team planning and coordination meetings.',lineItem:'Flight tickets',category:'Air travel',amount:'AED 1,450',service:'Economy return flight',justification:'Travel between the employee’s home office and the project location.',pmOwner:'Maya George',fmOwner:'Priya Menon',pmStatus:'Approved',fmStatus:'Approved',pmNote:'Approved for the project planning session.',fmNote:'Budget confirmed.'}
];
const approvalStorageKey='kent-travel-approval-decisions';
function getApprovalStates(){let saved={};try{saved=JSON.parse(localStorage.getItem(approvalStorageKey)||'{}')}catch{}return Object.fromEntries(approvalDemoItems.map(item=>[item.id,{pmStatus:item.pmStatus,fmStatus:item.fmStatus,pmNote:item.pmNote||'',fmNote:item.fmNote||'',...(saved[item.id]||{})}]))}
function saveApprovalStates(states){try{localStorage.setItem(approvalStorageKey,JSON.stringify(states));return true}catch{return false}}
function approvalChip(status){const chip=document.createElement('span');chip.className=`approval-status-pill ${status.toLowerCase()}`;chip.textContent=status;return chip}
const approvalQueue=$('#approvalQueueTable');
if(approvalQueue){
  const roleSelect=$('#approvalRole'),approverSelect=$('#approvalApprover'),statusFilter=$('#approvalFilter');
  function fillApprovers(keep=true){const query=new URLSearchParams(location.search),previous=keep?approverSelect.value:query.get('approver')||'',role=roleSelect.value,admin=role==='admin',field=role==='pm'?'pmOwner':'fmOwner';$('#approvalApproverWrap').hidden=false;$('#approvalFilterWrap').hidden=false;$('.approval-control-fields').classList.remove('admin-overview');if(admin){const option=document.createElement('option');option.value='all';option.textContent='All values';const names=[...new Set(approvalDemoItems.flatMap(item=>[item.pmOwner,item.fmOwner]))];approverSelect.replaceChildren(option,...names.map(name=>{const itemOption=document.createElement('option');itemOption.value=name;itemOption.textContent=name;return itemOption}));approverSelect.value='all';statusFilter.value='all';$('#approvalProfileRole').textContent='All approvals';$('#pmFlowStep').classList.remove('active');$('#fmFlowStep').classList.remove('active');return}statusFilter.value='all';const names=[...new Set(approvalDemoItems.map(item=>item[field]))];approverSelect.replaceChildren(...names.map(name=>{const option=document.createElement('option');option.value=name;option.textContent=name;return option}));approverSelect.value=names.includes(previous)?previous:(role==='pm'?'Ahmed Rahman':'Omar Haddad');$('#approvalProfileRole').textContent=role==='pm'?'Project manager':'Finance manager';$('#pmFlowStep').classList.toggle('active',role==='pm');$('#fmFlowStep').classList.toggle('active',role==='fm')}
  const queueParams=new URLSearchParams(location.search);if(['pm','fm'].includes(queueParams.get('role')))roleSelect.value=queueParams.get('role');
  function currentApprovalStatus(item,state,role){if(role==='admin')return state.pmStatus==='Rejected'||state.fmStatus==='Rejected'?'Rejected':state.pmStatus==='Approved'&&state.fmStatus==='Approved'?'Approved':'Pending';if(role==='pm')return state.pmStatus;if(state.pmStatus==='Rejected')return 'Rejected';return state.pmStatus==='Approved'?state.fmStatus:'Pending'}
  function renderApprovalQueue(){
    const states=getApprovalStates(),role=roleSelect.value,approver=approverSelect.value,field=role==='pm'?'pmOwner':'fmOwner';
    const assigned=role==='admin'?approvalDemoItems.filter(item=>approver==='all'||item.pmOwner===approver||item.fmOwner===approver):approvalDemoItems.filter(item=>item[field]===approver),statusOf=item=>currentApprovalStatus(item,states[item.id],role);
    const visible=assigned.filter(item=>statusFilter.value==='all'||statusOf(item)===statusFilter.value);
    const actionable=assigned.filter(item=>role==='pm'?states[item.id].pmStatus==='Pending':role==='fm'?states[item.id].pmStatus==='Approved'&&states[item.id].fmStatus==='Pending':statusOf(item)==='Pending');
    $('#approvalPendingLabel').textContent=role==='admin'?'PENDING ITEMS':'PENDING WITH YOU';$('#approvalPendingCount').textContent=role==='admin'?assigned.filter(item=>statusOf(item)==='Pending').length:actionable.length;$('#approvalApprovedCount').textContent=assigned.filter(item=>role==='admin'?states[item.id].pmStatus==='Approved'&&states[item.id].fmStatus==='Approved':statusOf(item)==='Approved').length;$('#approvalRejectedCount').textContent=assigned.filter(item=>statusOf(item)==='Rejected').length;
    $('#approvalQueueTitle').textContent=role==='admin'?'All line items · All approval stages':`Assigned to ${approver} · ${role==='pm'?'Project Manager':'Finance Manager'}`;$('#approvalQueueCaption').textContent=role==='admin'?(approver==='all'&&statusFilter.value==='all'?'All approver values and statuses are selected.':'Queue values are narrowed by the selected approver or status.') :role==='fm'?'Items appear here only when they are assigned to you. PM approval is required before your decision.':'Items appear here only when the Project Manager assignment matches you.';
    $('#approvalVisibleCount').textContent=`${visible.length} ${visible.length===1?'item':'items'}`;
    const tbody=$('#approvalQueueRows');tbody.replaceChildren();
    visible.forEach(item=>{
      const state=states[item.id],ownStatus=statusOf(item),row=document.createElement('tr');
      const requestCell=document.createElement('td'),requestStrong=document.createElement('strong'),lineSmall=document.createElement('small');requestStrong.textContent=item.request;lineSmall.textContent=`${item.lineItem} · ${item.destination} · ${item.type}`;requestCell.append(requestStrong,lineSmall);
      const travelerCell=document.createElement('td');travelerCell.textContent=item.traveler;
      const projectCell=document.createElement('td');projectCell.textContent=item.projectCode;
      const amountCell=document.createElement('td');amountCell.textContent=item.amount;
      const pmCell=document.createElement('td');pmCell.append(approvalChip(state.pmStatus));
      const fmCell=document.createElement('td');fmCell.append(approvalChip(state.pmStatus==='Rejected'?'Rejected':state.pmStatus==='Approved'?state.fmStatus:'Pending'));
      if(role==='fm'&&state.pmStatus==='Pending'){const wait=document.createElement('small');wait.className='approval-wait-note';wait.textContent='Waiting for PM';fmCell.append(wait)}
      if(state.pmStatus==='Rejected'&&role==='fm'){const wait=document.createElement('small');wait.className='approval-wait-note';wait.textContent='Stopped at PM';fmCell.append(wait)}
      const pmAssigned=document.createElement('td');pmAssigned.textContent=item.pmOwner;
      const fmAssigned=document.createElement('td');fmAssigned.textContent=item.fmOwner;
      const overallCell=document.createElement('td');overallCell.append(approvalChip(currentApprovalStatus(item,state,'admin')));
      const actionCell=document.createElement('td'),link=document.createElement('a');link.className='button outline approval-open-button';link.textContent=role==='admin'?'View →':'Review →';link.href=`approval-review.html?item=${encodeURIComponent(item.id)}&role=${role}&approver=${encodeURIComponent(approver)}`;actionCell.append(link);
      row.append(requestCell,travelerCell,projectCell,amountCell,pmAssigned,pmCell,fmAssigned,fmCell,overallCell,actionCell);tbody.append(row);
    });
    $('#approvalQueueEmpty').hidden=visible.length>0;
  }
  fillApprovers(false);renderApprovalQueue();roleSelect.addEventListener('change',()=>{fillApprovers(false);renderApprovalQueue()});approverSelect.addEventListener('change',renderApprovalQueue);statusFilter.addEventListener('change',renderApprovalQueue);
}

const approvalReviewBody=$('#approvalReviewBody');
if(approvalReviewBody){
  const params=new URLSearchParams(location.search),item=approvalDemoItems.find(row=>row.id===params.get('item')),requestedRole=params.get('role'),role=['pm','fm','admin'].includes(requestedRole)?requestedRole:'pm',approver=params.get('approver')||'';
  const notFound=$('#approvalItemNotFound');
  if(!item){notFound.hidden=false;approvalReviewBody.hidden=true}
  else{
    const owner=role==='pm'?item.pmOwner:role==='fm'?item.fmOwner:'',stageLabel=role==='admin'?'All approvals':role==='pm'?'Project Manager':'Finance Manager';
    $('#reviewStageEyebrow').textContent=`${stageLabel.toUpperCase()} REVIEW`;$('#reviewPageTitle').textContent=`Review ${item.lineItem.toLowerCase()}`;$('#decisionStageLabel').textContent=`YOUR DECISION · ${stageLabel.toUpperCase()}`;$('#yourStageTitle').textContent=`${stageLabel} decision`;$('#reviewProfileRole').textContent=stageLabel;
    $('#backToApprovalQueue').href=`approvals.html?role=${role}&approver=${encodeURIComponent(approver)}`;
    const values={reviewRequestId:item.request,reviewDestination:item.destination,reviewTraveler:item.traveler,reviewLineItem:item.lineItem,detailTraveler:item.traveler,detailEmployeeId:item.employeeId,detailEmail:item.email,detailDesignation:item.designation,detailDates:item.dates,detailTripType:item.type,detailDestination:item.destination,detailProject:item.project,detailManager:item.manager,detailSubmitted:item.submitted,detailPurpose:item.purposeDetail,detailLineName:item.lineItem,detailCategory:item.category,detailAmount:item.amount,detailService:item.service,detailLineProject:item.projectCode,detailJustification:item.justification};Object.entries(values).forEach(([id,value])=>{const node=$('#'+id);if(node)node.textContent=value});$('#reviewRequestType').textContent=item.type;$('#reviewPmName').textContent=item.pmOwner;$('#reviewFmName').textContent=item.fmOwner;
    const roleAssigned=approver===owner;
    function renderReview(){
      const states=getApprovalStates(),state=states[item.id],pm=state.pmStatus,fm=state.fmStatus,overallStatus=pm==='Rejected'||fm==='Rejected'?'Rejected':pm==='Approved'&&fm==='Approved'?'Approved':'Pending',stageStatus=role==='admin'?overallStatus:role==='pm'?pm:(pm==='Rejected'?'Rejected':pm==='Approved'?fm:'Pending');
      const overall=pm==='Rejected'||fm==='Rejected'?'Rejected':pm==='Approved'&&fm==='Approved'?'Approved':'Pending';
      const pmStatus=$('#reviewPmStatus'),fmStatus=$('#reviewFmStatus'),overallChip=$('#reviewOverallStatus');
      [ [pmStatus,pm], [fmStatus,pm==='Rejected'?'Rejected':pm==='Approved'?fm:'Pending'] ].forEach(([node,status])=>{node.textContent=status;node.className=`approval-status-pill ${status.toLowerCase()}`});overallChip.textContent=overall;overallChip.className=`approval-status-pill ${overall.toLowerCase()}`;
      $('#reviewPmStep').className=`review-flow-step ${pm==='Approved'?'complete':pm==='Rejected'?'rejected':role==='pm'?'current':''}`;
      $('#reviewFmStep').className=`review-flow-step ${fm==='Approved'?'complete':fm==='Rejected'?'rejected':pm==='Approved'&&role==='fm'?'current':pm!=='Approved'?'locked':''}`;
      $('#reviewStageMessage').textContent=pm==='Rejected'?'This line item was rejected at the Project Manager stage.':pm!=='Approved'?'Project Manager approval is required before Finance Manager review.':fm==='Rejected'?'This line item was rejected by the Finance Manager.':fm==='Approved'?'Both approval stages are complete. The line item is approved.':'Project Manager approved. The assigned Finance Manager can now review this line item.';
      $('#yourStageStatus').textContent=stageStatus;$('#yourStageStatus').className=`approval-status-pill ${stageStatus.toLowerCase()}`;
      const canAct=role!=='admin'&&roleAssigned&&stageStatus==='Pending'&&(role==='pm'||pm==='Approved');
      $('#approvalDecisionActions').hidden=!canAct;$('#approvalDecisionNote').disabled=!canAct;$('#approvalDecisionLock').hidden=canAct;
      if(role==='admin')$('#approvalDecisionLock').textContent='This full queue view is read-only. Only the assigned Project Manager or Finance Manager can record a decision.';
      else if(!roleAssigned)$('#approvalDecisionLock').textContent=`This item is assigned to ${owner}. Only the assigned approver can record a decision.`;
      else if(role==='fm'&&pm!=='Approved')$('#approvalDecisionLock').textContent=pm==='Rejected'?'This item was rejected by the Project Manager. Finance review is closed.':'Locked until the assigned Project Manager approves this item.';
      else if(stageStatus!=='Pending')$('#approvalDecisionLock').textContent=`Your ${stageLabel} decision is ${stageStatus.toLowerCase()}.`;
      if(state.pmNote)$('#reviewPmName').title=state.pmNote;if(state.fmNote)$('#reviewFmName').title=state.fmNote;
    }
    function recordDecision(decision){
      const states=getApprovalStates(),state=states[item.id];
      if(role==='admin'){toast('This full queue view is read-only.');return}
      if(!roleAssigned){toast(`This item is assigned to ${owner}.`);return}
      if(role==='fm'&&state.pmStatus!=='Approved'){toast('Finance Manager approval is locked until PM approval.');return}
      const field=role==='pm'?'pmStatus':'fmStatus';if(state[field]!=='Pending'){toast('A decision has already been recorded for this stage.');return}
      const note=$('#approvalDecisionNote').value.trim();if(decision==='Rejected'&&!note){$('#approvalDecisionNote').focus();toast('Add a decision note before rejecting this line item.');return}
      state[field]=decision;state[role==='pm'?'pmNote':'fmNote']=note;states[item.id]=state;saveApprovalStates(states);renderReview();toast(`${stageLabel} marked this item ${decision.toLowerCase()}.`);
    }
    $('#approveLineItem').addEventListener('click',()=>recordDecision('Approved'));$('#rejectLineItem').addEventListener('click',()=>recordDecision('Rejected'));renderReview();
  }
}
