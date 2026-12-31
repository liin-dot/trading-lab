// Store only view coordinates in browser history. Notes and grades always come from the current data.
let usingHistory=!!window.history?.pushState;
function viewHash(){
  if(page==='primer')return '#primer/'+s.primer.at;
  if(page==='jianghe')return jhHash(s.jh);
  if(page==='workshop')return '#workshop/'+(s.workshop.step+1);
  if(page==='start')return '#start/'+(s.start.at+1);
  if(['field','sample','seminar'].includes(page))return '#'+page+'/'+s.field.theme+(page==='field'?'/'+(s.field.variant+1):'');
  if(page==='study')return '#topic/'+s.library.current;
  if(page==='course')return '#course/'+(s.week+1)+'/'+(s.tab+1);
  if(page==='chart')return '#chart/'+labels[s.caseId];
  if(page==='library'){
    const b=s.library.browse;
    if(b.mode==='all'&&b.category)return '#category/'+b.category;
    return '#library/'+b.mode;
  }
  return '#'+page;
}
function recordView(push=false){
  if(!usingHistory)return;
  const {theme,variant,mode,symbol,horizon,thin}=s.field;
  const state={labView:true,view:page,primerIndex:s.primer.at,jhView:jhCoordinates(s.jh),workshopStep:s.workshop.step,basicIndex:s.start.at,studyView:{theme,variant,mode,symbol,horizon,thin},browse:{...s.library.browse},returnToStudy:s.library.returnToStudy,
    current:s.library.current,week:s.week,tab:s.tab,caseId:s.caseId,four,scroll:window.scrollY};
  if(page==='jianghe'&&s.jh.mode==='conditions')state.conditions=cnView(s.jh.conditions);
  try{
    if(push&&location.hash!==viewHash())history.pushState(state,'',viewHash());
    else history.replaceState(state,'',viewHash());
  }catch{usingHistory=false}
}
function rememberScroll(){
  if(!usingHistory||!history.state?.labView)return;
  try{history.replaceState({...history.state,scroll:window.scrollY},'')}catch{usingHistory=false}
}
function useLocation(state){
  if(state?.labView){
    // A history entry may come from a previous build. Validate its navigation fields just like a backup.
    try{
      const {view,week,tab,caseId,four:priorFour,current,browse,returnToStudy,studyView}=state;
      if(view==='jianghe'){
        const nav={...jhDefault(),...state.jhView};
        if(nav.mode==='conditions')nav.conditions={...cnDefault(),...state.conditions};
        jhValidate(nav);
        Object.assign(s.jh,jhCoordinates(nav));
        if(nav.mode==='conditions')Object.assign(s.jh.conditions,cnView(nav.conditions));
        jhPoint=0;
      }
      if(['field','sample','seminar'].includes(view)){
        const nav={...emptyField(),...studyView};validateField(nav);
        if(view!==nav.mode)throw Error('Mismatched field view');
        const {theme,variant,mode,symbol,horizon,thin}=nav;
        Object.assign(s.field,{theme,variant,mode,symbol,horizon,thin});
      }
      const valid=readBackup(JSON.stringify({...empty(),view,week,tab,caseId,field:['field','sample','seminar'].includes(view)?{...emptyField(),...studyView}:emptyField(),
        library:{...emptyLibrary(),current,browse,returnToStudy}}));
      page=resumeView(valid);
      if(page==='primer'&&validPrimerIndex(state.primerIndex))s.primer.at=state.primerIndex;
      if(page==='workshop'&&Number.isInteger(state.workshopStep)&&workshopSteps[state.workshopStep])s.workshop.step=state.workshopStep;
      if(['start','screen'].includes(page)&&Number.isInteger(state.basicIndex)&&basics[state.basicIndex])s.start.at=state.basicIndex;
      Object.assign(s,{week,tab,caseId});Object.assign(s.library,{current,browse,returnToStudy});
      four=priorFour===true;bar=-1;
      return;
    }catch{/* Fall back to the publicly readable hash below. */}
  }
  const [type,key,panel]=location.hash.slice(1).split('/');
  if(type==='home'||type==='primer'){
    page='home';
    if(type==='primer'&&validPrimerIndex(Number(key))){
      page='primer';s.primer.at=Number(key);
    }
  }else if(type==='jianghe'){
    page='jianghe';jhLocation(s.jh,key,panel);jhPoint=0;
  }else if(type==='workshop'){
    page='workshop';if(/^[1-5]$/.test(key))s.workshop.step=Number(key)-1;
  }else if(type==='start'){
    page='start';
    if(Number.isInteger(Number(key))&&basics[Number(key)-1])s.start.at=Number(key)-1;
  }else if(type==='topic'&&Object.hasOwn(catalog,key)){
    if(s.library.current!==key||s.library.browse.mode==='categories'){
      s.library.browse={...defaultBrowse(),mode:'all',category:catalog[key].category.id};
    }
    page='study';s.library.current=key;visitTopic(key);
  }else if(type==='category'&&categories.some(c=>c.id===key)){
    page='library';s.library.browse={...defaultBrowse(),mode:'all',category:key};
  }else if(type==='library'){
    page='library';s.library.browse={...defaultBrowse(),mode:Object.hasOwn(libraryModes,key)?key:'categories'};
  }else if(type==='course'){
    page='course';
    if(/^(?:[1-9]|1[0-2])$/.test(key)){s.week=Number(key)-1;s.tab=/^[1-4]$/.test(panel)?Number(panel)-1:0}
  }else if(type==='chart'&&key?.length===1&&labels.includes(key)){
    page='chart';s.caseId=labels.indexOf(key);bar=-1;
  }else if(['field','sample','seminar'].includes(type)&&caseKeys.includes(key)&&(type!=='seminar'||hasSeminar(key))){
    page=type;
    if(type==='seminar')Object.assign(s.field,{symbol:'BTC',horizon:4,thin:false});
    else if(s.field.theme!==key)s.field.symbol=studyCases[key][0];
    Object.assign(s.field,{theme:key,mode:type,variant:panel==='2'?1:0});
  }else if(type==='book'||type==='log'||type==='screen')page=type;
  else if(type)page='library';
}
function startReader(){
  restoreProgress();
  useLocation(usingHistory?history.state:null);
  render();recordView();
  if(!usingHistory)return;
  history.scrollRestoration='manual';
  window.addEventListener('popstate',event=>{
    document.querySelectorAll('dialog[open]').forEach(d=>d.close());
    useLocation(event.state);render();
    window.scrollTo(0,event.state?.scroll||0);
    if(!event.state?.labView||location.hash!==viewHash())recordView();
  });
}
