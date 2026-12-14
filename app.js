(function(){
"use strict";

/* ================= Basics ================= */
var BUILTIN = window.LIFT_PROGRAMS || [];
var PROGRAMS = [];
var CFG = window.LIFT_CONFIG || {};
var RIR_HYPER = [3, 2, 1.5, 0.5, 3];

var $ = function(id){ return document.getElementById(id); };
function lsGet(k,d){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } }
function lsSet(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function lsDel(k){ try{ localStorage.removeItem(k); }catch(e){} }
function el(tag, attrs, kids){
  var n=document.createElement(tag);
  if(attrs) for(var k in attrs){
    if(attrs[k]==null) continue;
    if(k==="text") n.textContent=attrs[k];
    else if(k==="cls") n.className=attrs[k];
    else n.setAttribute(k,attrs[k]);
  }
  (kids||[]).forEach(function(c){ if(c==null) return; n.appendChild(typeof c==="string"?document.createTextNode(c):c); });
  return n;
}
function toast(msg, long){ var t=$("toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(toast._t); toast._t=setTimeout(function(){t.classList.remove("show");}, long?4200:2400); }
function newId(p){ return (p||"x")+Date.now().toString(36)+Math.random().toString(36).slice(2,7); }
function fmtDate(ts){ return new Date(ts).toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"}); }
function fmtTime(ts){ return new Date(ts).toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"}); }
function fmtWhen(ts){
  var d=new Date(ts), now=new Date(), y=new Date(now); y.setDate(now.getDate()-1);
  if(d.toDateString()===now.toDateString()) return "today at "+fmtTime(ts);
  if(d.toDateString()===y.toDateString()) return "yesterday at "+fmtTime(ts);
  return fmtDate(ts)+" at "+fmtTime(ts);
}
function ago(ts){
  var s=(Date.now()-ts)/1000;
  if(s<90) return "just now"; if(s<3600) return Math.round(s/60)+" min ago";
  if(s<86400) return Math.round(s/3600)+" h ago"; return Math.round(s/86400)+" d ago";
}
function validProgram(p){
  return p && typeof p.id==="string" && typeof p.name==="string" && Array.isArray(p.weeks) && p.weeks.length>0 &&
    p.weeks.every(function(w){ return w && Array.isArray(w.days) && w.days.length>0 && w.days.every(function(d){
      return d && typeof d.title==="string" && Array.isArray(d.ex) && d.ex.every(function(x){ return x && typeof x.n==="string" && Array.isArray(x.sets); }); }); });
}
function loadPrograms(){
  var extra=(lsGet("ll:programs",[])||[]).filter(validProgram).filter(function(p){ return !BUILTIN.some(function(b){ return b.id===p.id; }); });
  extra.forEach(function(p){ p.imported=true; if(!p.short) p.short=p.name; if(!p.blurb) p.blurb=""; });
  PROGRAMS.length=0; BUILTIN.concat(extra).forEach(function(p){ PROGRAMS.push(p); });
}
function importPrograms(text){
  var b; try{ b=JSON.parse(text); }catch(e){ toast("That file isn't a Lift Log program file"); return; }
  if(!b || b.app!=="lift-log-programs" || !Array.isArray(b.programs)){ toast("That file isn't a Lift Log program file"); return; }
  var good=b.programs.filter(validProgram); if(!good.length){ toast("No usable programs in that file"); return; }
  var have=lsGet("ll:programs",[])||[];
  good.forEach(function(p){ have=have.filter(function(x){ return x.id!==p.id; }); have.push(p); });
  lsSet("ll:programs",have); loadPrograms(); clampState(); renderAll();
  toast("Added "+good.length+" program"+(good.length>1?"s":"")+": "+good.map(function(p){ return p.short||p.name; }).join(", "), true);
}
function removeProgram(id){
  lsSet("ll:programs",(lsGet("ll:programs",[])||[]).filter(function(x){ return x.id!==id; }));
  loadPrograms(); clampState(); saveState(); renderAll();
}
/* A "How to" link per exercise, built from its name rather than stored, so
   every program gets one including imported ones, and no link can go stale.
   Abbreviations are expanded because "DB Rear Laterals" is a poor search. */
var HOWTO_WORDS={db:"dumbbell", bb:"barbell", ez:"EZ", rdl:"Romanian deadlift",
  rdls:"Romanian deadlifts", ohp:"overhead press", cg:"close grip"};
function howToQuery(n){
  return String(n||"").split(/\s+/).map(function(w){
    return HOWTO_WORDS[w.toLowerCase().replace(/[^a-z]/g,"")]||w;
  }).join(" ").replace(/\s+/g," ").trim();
}
/* Hand-picked form demos, keyed by normKey so one entry covers the name
   variants ("DB Rear Laterals" and "Dumbbell Rear Lateral Raise" are one key).
   Every id here was checked against YouTube's oembed endpoint, which returns
   the real title and channel, so none of them is a guess. Anything not listed
   falls through to the search below, so the map can grow a few at a time. */
var HOWTO_IDS = {
  "1 arm dumbbell row":                  "LpPh0zzw_8o",   /* How to Do a Perfect One-Arm Dumbbell Row */
  "45 incline dumbbell pres":            "OC7Qs_SAO2E",   /* How To Do Incline Dumbbell Press Correctly */
  "back squat":                          "-bJIpOq-LWk",   /* How to do a Barbell Back Squat */
  "band or cable pushdown":              "IBGvZUzoQiQ",   /* How to Do Tricep Pushdowns Correctly */
  "barbell back squat":                  "-bJIpOq-LWk",   /* How to do a Barbell Back Squat */
  "barbell bench pres":                  "CayG6UYqL8g",   /* How to do a Barbell Bench Press */
  "barbell bent over row":               "Lf4LUL3FeUM",   /* Barbell Bent-Over Row */
  "barbell curl":                        "oTkpQrzRVRo",   /* How to Do the Barbell Curl: Proper Form in 4 Steps */
  "barbell overhead pres":               "cGnhixvC8uA",   /* How to do a Barbell Overhead Press */
  "barbell rdl":                         "C1RXMGHTLJk",   /* How to Do a Romanian Deadlift (RDL) */
  "barbell romanian deadlift":           "C1RXMGHTLJk",   /* How to Do a Romanian Deadlift (RDL) */
  "barbell shrug":                       "q4x4syK-eXM",   /* Barbell Shrugs (How To, Grips, Coaching Tips) */
  "barbell standing overhead pres":      "cGnhixvC8uA",   /* How to do a Barbell Overhead Press */
  "barbell upright row":                 "MoFCAo_Dzk8",   /* Dumbbell Upright Row */
  "bench dip":                           "HLQXP1itiUE",   /* Tricep Dips On a Bench */
  "bench pres":                          "CayG6UYqL8g",   /* How to do a Barbell Bench Press */
  "cable or band pushdown":              "IBGvZUzoQiQ",   /* How to Do Tricep Pushdowns Correctly */
  "cable pullover":                      "QZlxP3evaOY",   /* Dumbbell Lat Pullover: How To */
  "chest supported 2 arm dumbbell row":  "9N-cDFWykcc",   /* Chest Supported Dumbbell Row */
  "chest supported 2 arm row":           "9N-cDFWykcc",   /* Chest Supported Dumbbell Row */
  "chest supported dumbbell row":        "9N-cDFWykcc",   /* Chest Supported Dumbbell Row */
  "chin ups":                            "53kV7Ou7oZo",   /* How to Do Chin Ups */
  "close stance leg pres":               "uRFWe2nOUjg",   /* Leg Press Machine Tutorial */
  "deadlift":                            "l5Ckg1lwVgE",   /* The PERFECT Conventional Deadlift (Complete Guide) */
  "dip":                                 "hsEKg3M45dc",   /* How To Do: Dips (Bench, Parallel Bar, Weighted) */
  "dip or bench dip":                    "HLQXP1itiUE",   /* Tricep Dips On a Bench */
  "dumbbell farmer walk":                "D1r4dzFMIsA",   /* Farmer's Walk (Exercise Library) */
  "dumbbell front raise":                "zkP0MsTcIVU",   /* How To Do A Dumbbell Front Raise */
  "dumbbell hammer curl":                "zC3nLlEvin4",   /* How To: Dumbbell Hammer Curl */
  "dumbbell incline":                    "OC7Qs_SAO2E",   /* How To Do Incline Dumbbell Press Correctly */
  "dumbbell lateral":                    "ssAo_xwFt5c",   /* How to Do Dumbbell Lateral Raises */
  "dumbbell lateral raise":              "ssAo_xwFt5c",   /* How to Do Dumbbell Lateral Raises */
  "dumbbell pullover":                   "QZlxP3evaOY",   /* Dumbbell Lat Pullover: How To */
  "dumbbell rdl":                        "C1RXMGHTLJk",   /* How to Do a Romanian Deadlift (RDL) */
  "dumbbell rear lateral":               "rnurxazbGHE",   /* Dumbbell Rear Lateral Raise */
  "dumbbell shrug":                      "xiLT85G_GuU",   /* Dumbbell Shrug (Proper Form) */
  "dumbbell side lateral":               "ssAo_xwFt5c",   /* How to Do Dumbbell Lateral Raises */
  "dumbbell upright row":                "MoFCAo_Dzk8",   /* Dumbbell Upright Row */
  "dumbbell walking lunge":              "3pekGdX2RcU",   /* DB Walking Lunges (Exercise Library) */
  "e z bar or barbell skullcrusher":     "GaK2da6B2zM",   /* EZ Bar Skull Crushers: How To */
  "e z bar or straight bar skullcrusher": "GaK2da6B2zM",   /* EZ Bar Skull Crushers: How To */
  "e z bar skull":                       "GaK2da6B2zM",   /* EZ Bar Skull Crushers: How To */
  "e z bar skullcrusher":                "GaK2da6B2zM",   /* EZ Bar Skull Crushers: How To */
  "ez bar skull crusher":                "GaK2da6B2zM",   /* EZ Bar Skull Crushers: How To */
  "front squat":                         "6PLvU0rjw18",   /* How To Front Squat */
  "incline dumbbell fly":                "OC7Qs_SAO2E",   /* How To Do Incline Dumbbell Press Correctly */
  "leg extension":                       "ECt7bZ9zc4c",   /* Seated Leg Extension: How To */
  "leg pres":                            "uRFWe2nOUjg",   /* Leg Press Machine Tutorial */
  "lying leg curl":                      "lUH80pneL5w",   /* How to do a Lying Leg Curl */
  "machine or bodyweight dip":           "hsEKg3M45dc",   /* How To Do: Dips (Bench, Parallel Bar, Weighted) */
  "one arm dumbbell row":                "LpPh0zzw_8o",   /* How to Do a Perfect One-Arm Dumbbell Row */
  "rear delt fly":                       "rQhdsa5QdVU",   /* Standing Rear Delt Raise / Reverse Dumbbell Fly */
  "rope tricep pushdown":                "IBGvZUzoQiQ",   /* How to Do Tricep Pushdowns Correctly */
  "seated calf raise":                   "I1uQtobaNRQ",   /* Seated Calf Raise */
  "slow strict chin up":                 "53kV7Ou7oZo",   /* How to Do Chin Ups */
  "standing calf raise":                 "4HQ8Am9IuME",   /* Standing Calf Raise (Proper Form) */
  "straight bar curl":                   "oTkpQrzRVRo",   /* How to Do the Barbell Curl: Proper Form in 4 Steps */
  "tricep pushdown":                     "IBGvZUzoQiQ",   /* How to Do Tricep Pushdowns Correctly */
  "weighted chin up":                    "qV7vOUcUfD4",   /* How To Do CHIN-UPS: Grip, Weighted Chin-Ups, Programming */
  "weighted lunge":                      "3pekGdX2RcU",   /* DB Walking Lunges (Exercise Library) */
  "weighted pull up or chin up":         "qV7vOUcUfD4",   /* How To Do CHIN-UPS: Grip, Weighted Chin-Ups, Programming */
};
function howToUrl(n){
  var id=HOWTO_IDS[normKey(n)];
  if(id) return "https://www.youtube.com/watch?v="+id;
  return "https://www.youtube.com/results?search_query="+encodeURIComponent(howToQuery(n)+" proper form technique");
}
var RM_LABEL={bench:"bench",squat:"back squat",dead:"deadlift"};
function pctMode(ex){ return !!ex.rm && ex.sets.some(function(s){ return s.pct; }); }
function progById(id){ return PROGRAMS.filter(function(p){ return p.id===id; })[0] || PROGRAMS[0]; }

/* ================= Profiles and state ================= */
var profiles, cur = {};   // cur: settings, sessions, st (program state)
function pk(k, pid){ return "ll:p:"+(pid||profiles.current)+":"+k; }
function saveProfiles(){ lsSet("ll:profiles",profiles); }

function loadProfiles(){
  profiles = lsGet("ll:profiles",null);
  if(!profiles || !profiles.list || !profiles.list.length){
    var id=newId("p");
    profiles={ list:[{id:id,name:"Me"}], current:id };
    var oldS=lsGet("ll:sessions",null), oldSet=lsGet("ll:settings",null), oldPos=lsGet("ll:pos",null);
    if(oldS) lsSet("ll:p:"+id+":sessions",oldS);
    if(oldSet) lsSet("ll:p:"+id+":settings",oldSet);
    if(oldPos) lsSet("ll:p:"+id+":pos",oldPos);
    saveProfiles();
  }
  if(!profiles.list.some(function(p){ return p.id===profiles.current; })) profiles.current=profiles.list[0].id;
}
function loadCurrent(){
  var st=lsGet(pk("settings"),{}); cur.settings={units:st.units||"lb", rm:st.rm||{}};
  cur.sessions=lsGet(pk("sessions"),[]);
  var s=lsGet(pk("state"),null);
  if(!s){
    var hadHistory = cur.sessions.length>0;
    var pos=lsGet(pk("pos"),null);
    s = hadHistory || pos ? {prog:"hyper4",cycle:1,week:(pos&&pos.week)||0,day:(pos&&pos.day)||0,newPrograms:true}
                          : {prog:PROGRAMS[0].id,cycle:1,week:0,day:0};
    lsSet(pk("state"),s);
  }
  cur.st=s; clampState();
}
function clampState(){
  var p=progById(cur.st.prog); cur.st.prog=p.id;
  if(cur.st.week>=p.weeks.length) cur.st.week=0;
  if(cur.st.day>=p.weeks[cur.st.week].days.length) cur.st.day=0;
}
function saveState(){ lsSet(pk("state"),cur.st); }
function saveSettings(){ lsSet(pk("settings"),cur.settings); }
function saveSessions(){ lsSet(pk("sessions"),cur.sessions); }
function curProg(){ return progById(cur.st.prog); }
function curWeek(){ return curProg().weeks[cur.st.week]; }
function curDay(){ return curWeek().days[cur.st.day]; }

/* ================= Exercise keys, units, rounding ================= */
var WORD_MAP = {db:"dumbbell", dumbell:"dumbbell", bb:"barbell", barbbelll:"barbell", ext:"extension", tricep:"triceps"};
function normKey(n){
  return String(n||"").toLowerCase().replace(/\(.*?\)/g," ").replace(/[^a-z0-9]+/g," ").trim().split(/\s+/)
    .map(function(w){ w=WORD_MAP[w]||w; return w.length>3 && /s$/.test(w) ? w.slice(0,-1) : w; }).join(" ");
}
function convert(w, from, to){ if(!from || from===to) return w; return from==="lb" ? w/2.2046 : w*2.2046; }
function step(){ return cur.settings.units==="kg"?2.5:5; }
function roundW(w){ var s=step(); return Math.max(s, Math.round(w/s)*s); }
function repRange(r){
  var m=/^(\d+)(?:\s*-\s*(\d+))?/.exec(String(r||"")); if(!m) return null;
  return {lo:+m[1], hi:m[2]?+m[2]:+m[1]};
}
function setLabel(s, i, sets){
  if(s.k==="w"){ var n=0; for(var j=0;j<=i;j++) if(sets[j].k==="w") n++; return "W"+n; }
  if(s.k==="d") return (s.groups>1?"D"+s.group+"."+s.drop:"D"+s.drop);
  var c=0; for(var q=0;q<=i;q++) if(sets[q].k!=="w" && sets[q].k!=="d") c++; return String(c);
}

/* ================= PRs ================= */
// Highest weight per exercise (ties broken by reps), best estimated 1RM, and best reps for bodyweight moves.
function computePRs(sessions){
  var map={};
  sessions.slice().sort(function(a,b){ return a.ts-b.ts; }).forEach(function(s){
    (s.entries||[]).forEach(function(e){
      var key=normKey(e.n); if(!key) return;
      (e.sets||[]).forEach(function(set){
        var w=parseFloat(set.w), r=parseFloat(set.r);
        if(!(r>0)) return;
        var p=map[key]||(map[key]={key:key,n:e.n});
        if(w>0){
          var wc=convert(w,s.units,cur.settings.units);
          if(!p.w || wc>p.w+0.01 || (Math.abs(wc-p.w)<=0.01 && r>p.r)){ p.w=wc; p.r=r; p.ts=s.ts; p.n=e.n; }
          if(r<=15){ var e1=wc*(1+r/30); if(!p.e1 || e1>p.e1){ p.e1=e1; p.e1ts=s.ts; } }
        } else {
          if(!p.bwReps || r>p.bwReps){ p.bwReps=r; p.bwTs=s.ts; p.n=e.n; }
        }
      });
    });
  });
  return map;
}
function newPRsIn(session, before){
  var out=[];
  (session.entries||[]).forEach(function(e){
    var key=normKey(e.n), prev=before[key], best=null, bestBw=0;
    (e.sets||[]).forEach(function(set){
      var w=parseFloat(set.w), r=parseFloat(set.r); if(!(r>0)) return;
      if(w>0){ if(!best || w>best.w || (w===best.w && r>best.r)) best={w:w,r:r}; }
      else if(r>bestBw) bestBw=r;
    });
    if(!prev) return; // first time logging this move: that's a baseline, not a PR
    if(best && prev.w && (best.w>prev.w+0.01 || (Math.abs(best.w-prev.w)<=0.01 && best.r>prev.r))) out.push({n:e.n,w:best.w,r:best.r,u:session.units});
    else if(best && !prev.w) out.push({n:e.n,w:best.w,r:best.r,u:session.units});
    else if(!best && bestBw && prev.bwReps && bestBw>prev.bwReps) out.push({n:e.n,w:0,r:bestBw,u:session.units});
  });
  return out;
}

/* ================= Suggestions (driven by last session and PRs) ================= */
function lastFor(key, sessions){
  var list=(sessions||cur.sessions).slice().sort(function(a,b){ return b.ts-a.ts; });
  for(var i=0;i<list.length;i++){
    var e=(list[i].entries||[]).filter(function(x){ return normKey(x.n)===key; })[0];
    if(e && e.sets && e.sets.some(function(s){ return s.w!==""||s.r!==""; })) return {s:list[i], e:e};
  }
  return null;
}
function suggestFor(ex, last, prs){
  if(ex.bw) return null;
  var key=normKey(ex.n), pr=prs[key], est=null, toppedOut=false;
  if(last){
    var rir = last.s.program==="hyper4" || !last.s.program ? (RIR_HYPER[last.s.week]!=null?RIR_HYPER[last.s.week]:2) : 1;
    var allTop=true, anyWork=false;
    last.e.sets.forEach(function(s){
      var w=parseFloat(s.w), r=parseFloat(s.r);
      if(s.k==="w" || s.k==="d") return;
      if(w>0 && r>0){
        anyWork=true;
        var e1=w*(1+(r+rir)/30); if(!est||e1>est) est=e1;
        var rr=repRange(s.t); if(!rr || r<rr.hi) allTop=false;
      }
    });
    if(est) est=convert(est,last.s.units,cur.settings.units);
    toppedOut = anyWork && allTop;
  }
  var fromPR=false;
  if(pr && pr.e1 && (!est || pr.e1>est)){ est=pr.e1; fromPR=true; }
  var p=curProg(), w=cur.st.week, src="";
  if(pctMode(ex)){
    var stored=parseFloat(cur.settings.rm[ex.rm]);
    var own=!!(ex.main||ex.rmOwn);           // only the lift itself can estimate or outgrow its max
    var base = stored>0 ? stored : (own?est:null);
    if(!base) return null;
    var out={main:true, base:base, fromMax:stored>0, weights:ex.sets.map(function(s){ return s.pct?roundW(base*s.pct/100):null; })};
    if(own && stored>0 && est && est>stored*1.03) out.outgrown=roundW(est);
    return out;
  }
  if(!est) return null;
  if(toppedOut) est*=1.025;
  var deload = p.hyper && w===4;
  var workRir = p.hyper ? RIR_HYPER[w] : 2;
  function forReps(R, r){ var x=est/(1+(R+r)/30); if(deload) x*=0.9; return x; }
  var firstWork=null, weights=[], dropBase=null;
  ex.sets.forEach(function(s){
    var rr=repRange(s.r), R=rr?Math.round((rr.lo+rr.hi)/2):null;
    if(s.k==="w"){ weights.push(null); return; }
    if(s.k==="d"){
      if(s.drop===1){ dropBase = R? forReps(R,0) : (firstWork||null); }
      weights.push(dropBase ? roundW(dropBase*[1,0.75,0.55][s.drop-1]) : null);
      return;
    }
    if(!R){ weights.push(null); return; }
    var x=forReps(R, s.k==="h"?Math.max(0,workRir-1):workRir);
    if(firstWork==null) firstWork=x;
    weights.push(roundW(x));
  });
  // warm-ups at roughly half the first working weight
  ex.sets.forEach(function(s,i){ if(s.k==="w" && firstWork) weights[i]=roundW(firstWork*0.5); });
  // always move up at least one plate when the range was topped last time
  if(toppedOut && last){
    var lastTop=0; last.e.sets.forEach(function(s){ var x=parseFloat(s.w); if(s.k!=="w"&&s.k!=="d"&&x>lastTop) lastTop=x; });
    lastTop=convert(lastTop,last.s.units,cur.settings.units);
    var mx=Math.max.apply(null,weights.filter(function(v){return v!=null;}).concat([0]));
    if(lastTop && mx<=lastTop){ var bump=lastTop+step()-mx; weights=weights.map(function(v,i){ return v==null||ex.sets[i].k==="w"?v:roundW(v+bump); }); }
  }
  return {weights:weights, toppedOut:toppedOut, fromPR:fromPR, pr:pr};
}

/* ================= Draft (unsaved inputs) ================= */
function draftKey(){ return pk("draft:"+cur.st.prog+":"+cur.st.week+":"+cur.st.day); }
function dayExercises(draft){
  var day=curDay(), list=day.ex.map(function(x,i){
    var o=Object.assign({},x);
    if(x.choices){ var c=draft&&draft.choice&&draft.choice[i]; o.label=x.n; o.n=c||x.choices[i===1&&x.choices.length>1?1:0]; }
    return o;
  });
  (draft&&draft.custom||[]).forEach(function(name){ list.push({n:name, sets:[{k:"x",r:"8-12"},{k:"x",r:"8-12"},{k:"x",r:"8-12"}], custom:true}); });
  return list;
}
function readForm(){
  var draft=lsGet(draftKey(),{}) || {};
  var exs=dayExercises(draft), entries=[];
  var choice={};
  Array.prototype.forEach.call(document.querySelectorAll("[data-choice]"),function(s){ choice[s.dataset.choice]=s.value; });
  draft.choice=choice;
  exs=dayExercises(draft);
  exs.forEach(function(ex,xi){
    var sets=ex.sets.map(function(s,i){
      return { k:s.k, t:s.r, w:(($("w-"+xi+"-"+i)||{}).value||""), r:(($("r-"+xi+"-"+i)||{}).value||"") };
    });
    entries.push({n:ex.n, sets:sets});
  });
  var checks=[]; Array.prototype.forEach.call(document.querySelectorAll("[data-check]"),function(c){ if(c.checked) checks.push(+c.dataset.check); });
  var m={}; ["dur","active","total","avgHr","maxHr"].forEach(function(k){ var x=$("m-"+k); if(x && x.value!=="") m[k]=x.value; });
  return { entries:entries, choice:choice, custom:draft.custom||[], checks:checks, metrics:m,
    cardio: curDay().cardio ? {result:($("c-res")||{}).value||"", notes:($("c-notes")||{}).value||""} : null,
    notes: ($("s-notes")||{}).value||"" };
}
function saveDraft(){ if($("workout") && $("workout").childNodes.length) lsSet(draftKey(), readForm()); }

/* ================= Render: Today ================= */
function renderPickers(){
  var p=curProg(), w=$("week"), d=$("day"); w.innerHTML=""; d.innerHTML="";
  p.weeks.forEach(function(wk,i){ var o=el("option",{value:i,text:wk.name}); if(i===cur.st.week) o.selected=true; w.appendChild(o); });
  curWeek().days.forEach(function(dy,i){ var o=el("option",{value:i,text:dy.title+(dy.sub?" ("+dy.sub+")":"")}); if(i===cur.st.day) o.selected=true; d.appendChild(o); });
  $("prog-name").textContent=p.short+" · Cycle "+cur.st.cycle;
}

function cycleDone(){
  var p=curProg(), lastW=p.weeks.length-1;
  if(cur.st.week!==lastW) return false;
  return p.weeks[lastW].days.every(function(dy,i){
    if(dy.optional) return true;
    return cur.sessions.some(function(s){ return (s.program||"hyper4")===p.id && (s.cycle||1)===cur.st.cycle && s.week===lastW && s.day===i; });
  });
}

function renderNotices(){
  var root=$("notices"); root.innerHTML="";
  // partner activity
  var unseen=unseenFeed();
  if(unseen.length){
    var s=unseen[0];
    var b=el("div",{cls:"banner partner",role:"status"},[
      el("div",{cls:"bt"},[el("b",{text:s.lifter_name}), " logged "+((s.data&&s.data.dayTitle)||"a workout")+" "+fmtWhen(s.ts)+(unseen.length>1?" (+"+(unseen.length-1)+" more)":"")]),
    ]);
    var go=el("button",{cls:"lnk",type:"button",text:"See feed"}); go.addEventListener("click",function(){ show("feed"); });
    var x=el("button",{cls:"x",type:"button","aria-label":"Dismiss",text:"×"}); x.addEventListener("click",function(){ markFeedSeen(); renderNotices(); renderTabs(); });
    b.appendChild(el("div",{cls:"ba"},[go,x])); root.appendChild(b);
  }
  if(cur.st.newPrograms){
    var n=el("div",{cls:"banner"},[el("div",{cls:"bt"},[el("b",{text:"New programs are ready. "}),"PPL Program 1 and Program 1 (7-day split) are in the app. Repeat your current plan or switch."])]);
    var c=el("button",{cls:"lnk",type:"button",text:"Choose"}); c.addEventListener("click",function(){ show("settings"); setTimeout(function(){ $("programs").scrollIntoView({behavior:"smooth"}); },60); });
    var x2=el("button",{cls:"x",type:"button","aria-label":"Dismiss",text:"×"}); x2.addEventListener("click",function(){ delete cur.st.newPrograms; saveState(); renderNotices(); });
    n.appendChild(el("div",{cls:"ba"},[c,x2])); root.appendChild(n);
  }
  if(cycleDone()){
    var cd=el("div",{cls:"banner done"},[el("div",{cls:"bt"},[el("b",{text:"Cycle "+cur.st.cycle+" complete. "}),"Run it again (suggestions build on this cycle's numbers) or switch programs."])]);
    var rep=el("button",{cls:"lnk",type:"button",text:"Repeat"}); rep.addEventListener("click",function(){ startProgram(cur.st.prog,true); });
    var sw=el("button",{cls:"lnk",type:"button",text:"Switch"}); sw.addEventListener("click",function(){ show("settings"); setTimeout(function(){ $("programs").scrollIntoView({behavior:"smooth"}); },60); });
    cd.appendChild(el("div",{cls:"ba"},[rep,sw])); root.appendChild(cd);
  }
}

function renderWorkout(){
  var p=curProg(), wk=curWeek(), day=curDay(), root=$("workout"); root.innerHTML="";
  var draft=lsGet(draftKey(),null);
  var prs=computePRs(cur.sessions);
  root.appendChild(el("div",{cls:"dayhead"},[
    el("div",{cls:"num",text:day.title}),
    el("p",{cls:"sub",text:[wk.name, day.sub].filter(Boolean).join(" · ")}),
    wk.focus ? el("p",{cls:"focus",text:wk.focus}) : null,
    day.tempo ? el("p",{cls:"tempo",text:day.tempo}) : null
  ]));

  var exs=dayExercises(draft);
  exs.forEach(function(ex,xi){
    var card=el("div",{cls:"ex"+(ex.ss?" ss":"")});
    var h=el("h3",{},[ex.n]); if(ex.ss) h.appendChild(el("span",{cls:"tag",text:"Superset "+ex.ss}));
    h.appendChild(el("a",{cls:"howto", href:howToUrl(ex.n), target:"_blank", rel:"noopener noreferrer",
      "aria-label":"How to do "+ex.n+", opens YouTube", text:"How to"}));
    card.appendChild(h);
    if(ex.choices){
      var sel=el("select",{"data-choice":String(xi),"aria-label":ex.label+" exercise"});
      ex.choices.forEach(function(c){ var o=el("option",{value:c,text:c}); if(c===ex.n) o.selected=true; sel.appendChild(o); });
      sel.addEventListener("change",function(){ saveDraft(); renderWorkout(); });
      card.appendChild(el("label",{cls:"note"},[ex.label+": ",sel]));
    }
    var key=normKey(ex.n), last=lastFor(key), sug=suggestFor(ex,last,prs), pr=prs[key];
    var noteTxt=ex.note||"";
    if(pctMode(ex)){
      var lab=RM_LABEL[ex.rm]||ex.rm;
      if(sug && sug.base) noteTxt = "Percentages are of your "+lab+" max ("+Math.round(sug.base)+" "+cur.settings.units+(sug.fromMax===false?", estimated from your log":"")+"). "+noteTxt;
      else noteTxt = "Add your "+lab+" max in Settings to get target weights. "+noteTxt;
    }
    if(noteTxt) card.appendChild(el("p",{cls:"note",text:noteTxt}));
    if(sug && sug.outgrown) card.appendChild(el("p",{cls:"note up",text:"Your recent sets point to a max of about "+sug.outgrown+" "+cur.settings.units+". Update it in Settings to raise these targets."}));
    var meta=[];
    if(last) meta.push(el("span",{},["Last ("+fmtDate(last.s.ts)+"): ", el("b",{text:fmtSets(last.e.sets,last.s.units)})]));
    if(pr && pr.w) meta.push(el("span",{cls:"prchip"},["PR ", el("b",{text:fmtNum(pr.w)+" × "+pr.r})]));
    else if(pr && pr.bwReps) meta.push(el("span",{cls:"prchip"},["PR ", el("b",{text:pr.bwReps+" reps"})]));
    if(meta.length) card.appendChild(el("p",{cls:"last"},meta));
    if(sug && sug.toppedOut) card.appendChild(el("p",{cls:"note up",text:"You hit the top of the rep range last time, so the targets went up."}));
    else if(sug && sug.fromPR && !pctMode(ex)) card.appendChild(el("p",{cls:"note up",text:"Targets are built from your PR."}));

    var g=el("div",{cls:"sets"});
    ["Set","Target",(ex.bw?"+ ":"")+cur.settings.units,"Reps"].forEach(function(t){ g.appendChild(el("span",{cls:"h",text:t})); });
    var inputs=[];
    ex.sets.forEach(function(s,i){
      var prev=draft&&draft.entries&&draft.entries[xi]&&draft.entries[xi].n===ex.n ? draft.entries[xi].sets[i] : null;
      var sw=sug?sug.weights[i]:null;
      g.appendChild(el("span",{cls:"n"+(s.k==="w"?" warm":""),text:setLabel(s,i,ex.sets)}));
      var t=el("span",{cls:"t"+(s.k==="d"?" drop":"")+(s.k==="h"?" heavy":"")+(s.k==="w"?" warm":"")},[
        (s.k==="w"?"Warm-up ":"")+(s.k==="h"?"Heavy ":"")+(s.k==="d"?"Drop "+s.drop+": ":"")+s.r+(s.pct?" @ "+s.pct+"%":"")+(s.extra?", "+s.extra:"")
      ]);
      if(sw!=null) t.appendChild(el("span",{cls:"sw",text:"@ "+sw+" "+cur.settings.units}));
      g.appendChild(t);
      var wi=el("input",{type:"number",inputmode:"decimal",step:"any",id:"w-"+xi+"-"+i,"aria-label":ex.n+" set "+(i+1)+" weight"});
      var lastSet=last&&last.e.sets[i];
      wi.placeholder = sw!=null ? String(sw) : (lastSet&&lastSet.w!==""?String(lastSet.w):"");
      if(prev) wi.value=prev.w;
      var ri=el("input",{type:"number",inputmode:"numeric",id:"r-"+xi+"-"+i,"aria-label":ex.n+" set "+(i+1)+" reps"});
      var rr=repRange(s.r); ri.placeholder=rr?String(rr.hi):"";
      if(prev) ri.value=prev.r;
      inputs.push({input:wi,w:sw});
      g.appendChild(wi); g.appendChild(ri);
    });
    card.appendChild(g);
    var row=el("div",{cls:"exbtns"});
    if(sug && sug.weights.some(function(v){ return v!=null; })){
      var fill=el("button",{cls:"fill",type:"button",text:"Fill suggested weights"});
      fill.addEventListener("click",function(){ inputs.forEach(function(o){ if(o.w!=null && o.input.value==="") o.input.value=o.w; }); saveDraft(); toast("Suggested weights filled in"); });
      row.appendChild(fill);
    }
    if(ex.custom){
      var rm=el("button",{cls:"fill",type:"button",text:"Remove"});
      rm.addEventListener("click",function(){ var f=readForm(); f.custom=f.custom.filter(function(n){ return n!==ex.n; }); f.entries=f.entries.filter(function(e){ return e.n!==ex.n; }); lsSet(draftKey(),f); renderWorkout(); });
      row.appendChild(rm);
    }
    if(row.childNodes.length) card.appendChild(row);
    root.appendChild(card);
  });

  if(day.custom){
    var dl=el("datalist",{id:"exnames"}); allExerciseNames().forEach(function(n){ dl.appendChild(el("option",{value:n})); });
    var inp=el("input",{type:"text",id:"add-ex",list:"exnames",placeholder:"Exercise name","aria-label":"Exercise to add"});
    var add=el("button",{cls:"btn ghost",type:"button",text:"Add exercise"});
    var addFn=function(){ var v=inp.value.trim(); if(!v) return; var f=readForm(); if(f.custom.indexOf(v)<0) f.custom.push(v); lsSet(draftKey(),f); renderWorkout(); };
    add.addEventListener("click",addFn); inp.addEventListener("keydown",function(e){ if(e.key==="Enter") addFn(); });
    root.appendChild(el("div",{cls:"ex"},[el("h3",{text:"Add exercise"}),el("p",{cls:"note",text:"Logs 3 sets of 8-12. Names you've used before keep their history and PRs."}),dl,el("div",{cls:"btnrow"},[inp,add])]));
  }

  if(day.checklist){
    var ck=el("div",{cls:"ex"},[el("h3",{text:"Session checklist"})]);
    if(day.info) ck.appendChild(el("p",{cls:"note",text:day.info}));
    var done=(draft&&draft.checks)||[];
    day.checklist.forEach(function(item,i){
      var c=el("input",{type:"checkbox","data-check":String(i),id:"ck-"+i}); if(done.indexOf(i)>=0) c.checked=true;
      ck.appendChild(el("label",{cls:"check","for":"ck-"+i},[c," "+item]));
    });
    root.appendChild(ck);
  }

  if(day.cardio){
    var dc=draft&&draft.cardio;
    var res=el("input",{type:"text",id:"c-res",placeholder:"Rounds done","aria-label":"Cardio result"});
    var nt=el("input",{type:"text",id:"c-notes",placeholder:"Notes (machine, effort)","aria-label":"Cardio notes"});
    if(dc){ res.value=dc.result||""; nt.value=dc.notes||""; }
    root.appendChild(el("div",{cls:"cardio"},[el("h3",{text:day.cardio.title}),el("p",{text:day.cardio.text}),el("div",{cls:"row2"},[res,nt])]));
  }

  // Apple Watch metrics
  var dm=(draft&&draft.metrics)||{};
  var mg=el("div",{cls:"metrics"});
  [["dur","Duration","min"],["active","Active cal","kcal"],["total","Total cal","kcal"],["avgHr","Avg HR","bpm"],["maxHr","Max HR","bpm"]].forEach(function(m){
    var i=el("input",{type:"number",inputmode:"numeric",id:"m-"+m[0],placeholder:m[2]}); if(dm[m[0]]) i.value=dm[m[0]];
    mg.appendChild(el("label",{},[m[1],i]));
  });
  root.appendChild(el("div",{cls:"ex watch"},[el("h3",{text:"Apple Watch"}),el("p",{cls:"note",text:"Optional. After ending the workout on your Watch, open Fitness on your iPhone, tap the workout, and copy these in."}),mg]));

  root.appendChild(el("label",{cls:"note","for":"s-notes",text:"Session notes"}));
  var sn=el("textarea",{id:"s-notes",placeholder:"How it felt, swaps, anything that hurt"}); if(draft&&draft.notes) sn.value=draft.notes;
  root.appendChild(sn);
}
function fmtNum(x){ return String(Math.round(x*10)/10); }
function fmtSets(sets, units){
  var parts=(sets||[]).filter(function(s){ return (s.w!==""||s.r!=="") && s.k!=="w"; })
    .map(function(s){ return (s.w!==""?s.w:"BW")+"×"+(s.r!==""?s.r:"-"); });
  return parts.join(", ")+(parts.length&&units?" "+units:"");
}
function allExerciseNames(){
  var set={};
  PROGRAMS.forEach(function(p){ p.weeks.forEach(function(w){ w.days.forEach(function(d){ d.ex.forEach(function(x){ (x.choices||[x.n]).forEach(function(n){ set[n]=1; }); }); }); }); });
  cur.sessions.forEach(function(s){ (s.entries||[]).forEach(function(e){ set[e.n]=1; }); });
  return Object.keys(set).sort();
}

/* ================= Save session ================= */
function saveSession(){
  var f=readForm();
  var any=f.entries.some(function(e){ return e.sets.some(function(s){ return s.w!==""||s.r!==""; }); })
    || f.checks.length || Object.keys(f.metrics).length || (f.cardio&&(f.cardio.result||f.cardio.notes));
  if(!any){ toast("Enter at least one set, checklist item or Watch number first"); return; }
  var before=computePRs(cur.sessions);
  var p=curProg(), day=curDay(), ts=Date.now();
  var s={ id:newId("s"), ts:ts, program:p.id, programName:p.short, cycle:cur.st.cycle, week:cur.st.week, day:cur.st.day,
    dayTitle:day.title, weekName:curWeek().name, units:cur.settings.units,
    entries:f.entries.map(function(e){ return {n:e.n, sets:e.sets.filter(function(x){ return x.w!==""||x.r!==""; })}; }).filter(function(e){ return e.sets.length; }),
    cardio:f.cardio, checks:f.checks, checklistTotal: day.checklist?day.checklist.length:0, metrics:f.metrics, notes:f.notes };
  s.prs=newPRsIn(s,before);
  cur.sessions.push(s); saveSessions(); lsDel(draftKey());
  pushSession(s);
  if(s.prs.length) toast("New PR"+(s.prs.length>1?"s":"")+": "+s.prs.map(function(x){ return x.n+" "+(x.w?fmtNum(x.w)+" × "+x.r:x.r+" reps"); }).join("; "), true);
  else toast("Session saved");
  // move to the next day
  var wk=curWeek();
  if(cur.st.day<wk.days.length-1) cur.st.day++;
  else if(cur.st.week<p.weeks.length-1){ cur.st.week++; cur.st.day=0; }
  while(curDay().optional && cur.st.day<curWeek().days.length-1) cur.st.day++;
  saveState(); renderPickers(); renderNotices(); renderWorkout(); window.scrollTo(0,0);
}

/* ================= Programs ================= */
function startProgram(id, repeat){
  saveDraft();
  if(repeat) cur.st={prog:id,cycle:(cur.st.cycle||1)+1,week:0,day:0};
  else {
    var past=cur.sessions.filter(function(s){ return (s.program||"hyper4")===id; }).reduce(function(m,s){ return Math.max(m,s.cycle||1); },0);
    cur.st={prog:id,cycle:past+1,week:0,day:0};
  }
  saveState(); renderAll(); show("log");
  toast((repeat?"Repeating ":"Started ")+progById(id).short+", cycle "+cur.st.cycle);
}
function renderPrograms(){
  var root=$("programs-list"); root.innerHTML="";
  PROGRAMS.forEach(function(p){
    var isCur=p.id===cur.st.prog;
    var done=cur.sessions.filter(function(s){ return (s.program||"hyper4")===p.id; }).length;
    var box=el("div",{cls:"prog"+(isCur?" cur":"")},[
      el("div",{cls:"pt"},[el("b",{text:p.name}), p.imported?el("span",{cls:"tag",text:"Imported"}):null, isCur?el("span",{cls:"cur",text:"Current · cycle "+cur.st.cycle}):null]),
      el("p",{text:p.blurb+" "+p.weeks.length+" week"+(p.weeks.length>1?"s":"")+"."+(done?" You've logged "+done+" session"+(done>1?"s":"")+" on it.":"")})
    ]);
    var b;
    if(isCur){ b=el("button",{cls:"btn ghost",type:"button",text:"Restart at Week 1 (new cycle)"}); b.addEventListener("click",function(){ if(confirm("Start "+p.short+" again from Week 1? Your history stays.")) startProgram(p.id,true); }); }
    else { b=el("button",{cls:"btn ghost",type:"button",text:"Switch to this program"}); b.addEventListener("click",function(){ if(confirm("Switch to "+p.short+"? Your history and PRs stay.")) startProgram(p.id,false); }); }
    box.appendChild(b);
    if(p.imported && !isCur){
      var rmv=el("button",{cls:"lnk",type:"button",text:"Remove from this phone"});
      rmv.addEventListener("click",function(){ if(confirm("Remove "+p.short+" from this phone? Logged sessions stay in History.")) removeProgram(p.id); });
      box.appendChild(rmv);
    }
    root.appendChild(box);
  });
}

/* ================= History ================= */
function renderHistory(){
  var root=$("history"); root.innerHTML="";
  var list=cur.sessions.slice().sort(function(a,b){ return b.ts-a.ts; });
  if(!list.length){ root.appendChild(el("p",{cls:"empty",text:"No sessions yet. Log today's workout and save it to see it here."})); return; }
  list.forEach(function(s){ root.appendChild(sessionCard(s,true)); });
}
function sessionTitle(s){
  if(s.dayTitle) return s.dayTitle;
  var h=progById("hyper4"); var d=h.weeks[0].days[s.day]; return d?d.title:"Workout";
}
function sessionCard(s, mine){
  var det=el("details",{cls:"hist"});
  var sub=[(s.programName||"Hypertrophy 4-Day"), s.weekName||(s.week!=null?"Week "+(s.week+1):"")].filter(Boolean).join(" · ");
  det.appendChild(el("summary",{},[
    el("span",{cls:"d",text:(mine?"":s.lifter_name+": ")+sessionTitle(s)}),
    el("span",{cls:"w",text:fmtDate(s.ts)+", "+fmtTime(s.ts)}),
    s.prs&&s.prs.length?el("span",{cls:"prchip",text:s.prs.length+" PR"+(s.prs.length>1?"s":"")}):null
  ]));
  var body=el("div",{cls:"body"},[el("p",{cls:"note",text:sub})]);
  (s.entries||[]).forEach(function(e){ var t=fmtSets(e.sets,s.units); if(t.trim()) body.appendChild(el("p",{},[el("b",{text:e.n+": "}),t])); });
  if(s.checks&&s.checks.length) body.appendChild(el("p",{},[el("b",{text:"Checklist: "}),s.checks.length+" of "+(s.checklistTotal||s.checks.length)+" done"]));
  if(s.cardio&&(s.cardio.result||s.cardio.notes)) body.appendChild(el("p",{},[el("b",{text:"Cardio: "}),[s.cardio.result,s.cardio.notes].filter(Boolean).join(" · ")]));
  var m=s.metrics||{}, mt=[];
  if(m.dur) mt.push(m.dur+" min"); if(m.active) mt.push(m.active+" active cal"); if(m.total) mt.push(m.total+" total cal");
  if(m.avgHr) mt.push("avg "+m.avgHr+" bpm"); if(m.maxHr) mt.push("max "+m.maxHr+" bpm");
  if(mt.length) body.appendChild(el("p",{},[el("b",{text:"Watch: "}),mt.join(", ")]));
  if(s.prs&&s.prs.length) body.appendChild(el("p",{},[el("b",{text:"PRs: "}),s.prs.map(function(x){ return x.n+" "+(x.w?fmtNum(x.w)+" × "+x.r+" "+(x.u||""):x.r+" reps"); }).join("; ")]));
  if(s.notes) body.appendChild(el("p",{},[el("b",{text:"Notes: "}),s.notes]));
  if(mine){
    var del=el("button",{cls:"btn danger",type:"button",text:"Delete session"});
    del.addEventListener("click",function(){
      if(!confirm("Delete the session from "+fmtDate(s.ts)+"?")) return;
      cur.sessions=cur.sessions.filter(function(x){ return x.id!==s.id; }); saveSessions(); deleteRemote(s.id);
      toast("Session deleted"); renderHistory();
    });
    body.appendChild(del);
  }
  det.appendChild(body); return det;
}

/* ================= PRs view ================= */
function renderPRs(){
  var root=$("prs"); root.innerHTML="";
  var map=computePRs(cur.sessions), list=Object.keys(map).map(function(k){ return map[k]; });
  if(!list.length){ root.appendChild(el("p",{cls:"empty",text:"No PRs yet. They fill in automatically from every session you save."})); return; }
  var recent=cur.sessions.slice().sort(function(a,b){ return b.ts-a.ts; }).filter(function(s){ return s.prs&&s.prs.length; }).slice(0,5);
  if(recent.length){
    var rb=el("div",{cls:"ex"},[el("h3",{text:"Latest PRs"})]);
    recent.forEach(function(s){ s.prs.forEach(function(x){ rb.appendChild(el("p",{cls:"note"},[el("b",{text:x.n+" "}),(x.w?fmtNum(x.w)+" × "+x.r+" "+(x.u||""):x.r+" reps")+", "+fmtDate(s.ts)])); }); });
    root.appendChild(rb);
  }
  var q=el("input",{type:"search",placeholder:"Filter exercises","aria-label":"Filter PRs",id:"pr-q"});
  root.appendChild(q);
  var tbl=el("div",{cls:"prlist"}); root.appendChild(tbl);
  function draw(){
    tbl.innerHTML=""; var f=q.value.toLowerCase();
    list.sort(function(a,b){ return a.n.localeCompare(b.n); }).filter(function(p){ return !f || p.n.toLowerCase().indexOf(f)>=0; }).forEach(function(p){
      var main = p.w ? fmtNum(p.w)+" "+cur.settings.units+" × "+p.r : p.bwReps+" reps";
      var sub = p.w ? (p.e1?"Est. 1RM "+Math.round(p.e1)+" "+cur.settings.units+" · ":"")+fmtDate(p.ts) : "Bodyweight · "+fmtDate(p.bwTs);
      tbl.appendChild(el("div",{cls:"prrow"},[el("div",{},[el("b",{text:p.n}),el("span",{cls:"note",text:sub})]),el("span",{cls:"prv",text:main})]));
    });
  }
  q.addEventListener("input",draw); draw();
}

/* ================= Settings ================= */
function renderSettings(){
  Array.prototype.forEach.call($("units").children,function(b){ b.setAttribute("aria-pressed", b.dataset.u===cur.settings.units?"true":"false"); });
  $("rm-bench").value=cur.settings.rm.bench||""; $("rm-squat").value=cur.settings.rm.squat||""; $("rm-dead").value=cur.settings.rm.dead||"";
  renderPrograms(); renderPeople(); renderBackupInfo(); renderSync();
}
function renderProfileMenu(){
  var sel=$("profile"); sel.innerHTML="";
  profiles.list.forEach(function(p){ var o=el("option",{value:p.id,text:p.name}); if(p.id===profiles.current) o.selected=true; sel.appendChild(o); });
  sel.appendChild(el("option",{value:"__add",text:"+ Add person"}));
}
function switchProfile(id){ saveDraft(); profiles.current=id; saveProfiles(); loadCurrent(); renderAll(); var p=profiles.list.filter(function(x){ return x.id===id; })[0]; toast("Now logging for "+(p?p.name:"new person")); }
function addProfile(name){ name=(name||"").trim(); if(!name){ toast("Type a name first"); return; } var id=newId("p"); profiles.list.push({id:id,name:name}); saveProfiles(); switchProfile(id); }
function renderPeople(){
  var root=$("plist"); root.innerHTML="";
  profiles.list.forEach(function(p){
    var inp=el("input",{type:"text",value:p.name,"aria-label":"Name for "+p.name});
    inp.addEventListener("change",function(){ var v=inp.value.trim(); if(!v){ inp.value=p.name; return; } p.name=v; saveProfiles(); renderProfileMenu(); toast("Renamed to "+v); });
    var row=el("div",{cls:"prow"},[inp]);
    if(p.id===profiles.current) row.appendChild(el("span",{cls:"cur",text:"Lifting now"}));
    if(profiles.list.length>1){
      var del=el("button",{cls:"btn danger",type:"button",text:"Remove"});
      del.addEventListener("click",function(){
        if(!confirm("Remove "+p.name+" and all of their logged sessions from this device? Export a backup first if you want to keep them.")) return;
        try{ for(var i=localStorage.length-1;i>=0;i--){ var k=localStorage.key(i); if(k&&k.indexOf("ll:p:"+p.id+":")===0) localStorage.removeItem(k); } }catch(e){}
        profiles.list=profiles.list.filter(function(x){ return x.id!==p.id; });
        if(profiles.current===p.id) profiles.current=profiles.list[0].id;
        saveProfiles(); loadCurrent(); renderAll(); toast(p.name+" removed");
      });
      row.appendChild(del);
    }
    root.appendChild(row);
  });
}

/* ================= Backup ================= */
function buildBackup(){
  return { app:"lift-log", version:4, exported:new Date().toISOString(), programs:lsGet("ll:programs",[]),
    profiles:profiles.list.map(function(p){ return { id:p.id, name:p.name, settings:lsGet("ll:p:"+p.id+":settings",{}), state:lsGet("ll:p:"+p.id+":state",null), sessions:lsGet("ll:p:"+p.id+":sessions",[]) }; }) };
}
function exportBackup(){
  var data=JSON.stringify(buildBackup(),null,1), name="lift-log-backup-"+new Date().toISOString().slice(0,10)+".json", file=null;
  try{ file=new File([data],name,{type:"application/json"}); }catch(e){}
  if(file && navigator.canShare && navigator.canShare({files:[file]})){
    navigator.share({files:[file],title:"Lift Log backup"}).then(function(){ toast("Backup exported"); }).catch(function(err){ if(err&&err.name==="AbortError") return; downloadBlob(data,name); });
    return;
  }
  downloadBlob(data,name);
}
function downloadBlob(data,name){
  var url=URL.createObjectURL(new Blob([data],{type:"application/json"}));
  var a=el("a",{href:url,download:name}); document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(url); },2000); toast("Backup saved as "+name);
}
function importBackup(text){
  var b; try{ b=JSON.parse(text); }catch(e){ toast("That file isn't a Lift Log backup"); return; }
  if(!b || b.app!=="lift-log" || !Array.isArray(b.profiles)){ toast("That file isn't a Lift Log backup"); return; }
  var added=0, people=0;
  if(Array.isArray(b.programs) && b.programs.length){
    var have=lsGet("ll:programs",[])||[];
    b.programs.filter(validProgram).forEach(function(p){ if(!have.some(function(x){ return x.id===p.id; })) have.push(p); });
    lsSet("ll:programs",have); loadPrograms();
  }
  b.profiles.forEach(function(ip){
    if(!ip || !Array.isArray(ip.sessions)) return;
    var p=profiles.list.filter(function(x){ return x.id===ip.id; })[0] || profiles.list.filter(function(x){ return x.name.toLowerCase()===String(ip.name||"").toLowerCase(); })[0];
    if(!p){ p={id:ip.id||newId("p"), name:ip.name||"Imported"}; profiles.list.push(p); people++; if(ip.settings) lsSet("ll:p:"+p.id+":settings",ip.settings); if(ip.state) lsSet("ll:p:"+p.id+":state",ip.state); }
    var cs=lsGet("ll:p:"+p.id+":sessions",[]), ids={}; cs.forEach(function(s){ ids[s.id]=1; });
    ip.sessions.forEach(function(s){ if(s&&s.id&&!ids[s.id]){ cs.push(s); ids[s.id]=1; added++; } });
    lsSet("ll:p:"+p.id+":sessions",cs);
  });
  saveProfiles(); loadCurrent(); renderAll(); pushPending();
  toast("Imported "+added+" session"+(added===1?"":"s")+(people?" and "+people+" new "+(people===1?"person":"people"):""));
}
function renderBackupInfo(){
  var total=0; profiles.list.forEach(function(p){ total+=lsGet("ll:p:"+p.id+":sessions",[]).length; });
  $("backup-info").textContent=total+" saved session"+(total===1?"":"s")+" across "+profiles.list.length+" "+(profiles.list.length===1?"person":"people")+" on this device.";
}

/* ================= Sync (Supabase) and partner feed ================= */
var sb=null, sbUser=null, me=null, members=[], syncMsg="", lastPull=0;
var feed=lsGet("ll:feed",[]);
function syncConfigured(){ return !!(CFG.supabaseUrl && CFG.supabaseAnonKey); }
function linkedProfile(){ return lsGet("ll:sync:profile",null); }
function unseenFeed(){
  var seen=lsGet("ll:feedSeen",0), cutoff=Date.now()-3*86400000;
  return feed.filter(function(s){ return s.ts>seen && s.ts>cutoff; }).sort(function(a,b){ return b.ts-a.ts; });
}
function markFeedSeen(){ var mx=feed.reduce(function(m,s){ return Math.max(m,s.ts); },0); lsSet("ll:feedSeen",Math.max(mx,Date.now())); }

function loadScript(src){ return new Promise(function(res,rej){ var s=document.createElement("script"); s.src=src; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
function initSync(){
  if(!syncConfigured()){ renderSync(); return; }
  var ready = window.supabase ? Promise.resolve() : loadScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2");
  ready.then(function(){
    sb=window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {auth:{persistSession:true, autoRefreshToken:true, detectSessionInUrl:false}});
    return sb.auth.getSession();
  }).then(function(r){
    sbUser = r && r.data && r.data.session ? r.data.session.user : null;
    if(sbUser) return afterLogin();
    renderSync();
  }).catch(function(){ syncMsg="Couldn't reach the sync service. Logs are still saved on this phone."; renderSync(); });
}
function afterLogin(){
  return sb.from("lifters").select("*").eq("user_id",sbUser.id).maybeSingle().then(function(r){
    if(r.error) throw r.error;
    me=r.data||null;
    if(!me){ renderSync(); return; }
    if(!linkedProfile()) lsSet("ll:sync:profile",profiles.current);
    sb.from("lifters").update({last_seen:new Date().toISOString()}).eq("user_id",sbUser.id).then(function(){});
    return pull().then(pushPending);
  }).catch(function(e){ syncMsg="Sync error: "+((e&&e.message)||"unknown")+". Logs are still saved on this phone."; renderSync(); });
}
function pull(){
  if(!sb||!me) return Promise.resolve();
  lastPull=Date.now();
  return Promise.all([
    sb.from("sessions").select("id,user_id,lifter_name,ts,program,data").order("ts",{ascending:false}).limit(500),
    sb.from("lifters").select("user_id,display_name,last_seen")
  ]).then(function(rs){
    if(rs[0].error) throw rs[0].error;
    var rows=rs[0].data||[]; members=(rs[1].data||[]);
    feed=rows.filter(function(x){ return x.user_id!==sbUser.id; }).map(function(x){ return {id:x.id,lifter_name:x.lifter_name,ts:Number(x.ts),data:x.data}; });
    lsSet("ll:feed",feed);
    if(lsGet("ll:feedSeen",null)==null) lsSet("ll:feedSeen",Date.now()-86400000);
    // merge my own sessions from other devices into the linked profile
    var lp=linkedProfile(); if(lp){
      var key="ll:p:"+lp+":sessions", local=lsGet(key,[]), ids={}; local.forEach(function(s){ ids[s.id]=1; });
      var add=rows.filter(function(x){ return x.user_id===sbUser.id && !ids[x.id] && x.data; }).map(function(x){ return x.data; });
      if(add.length){ local=local.concat(add); lsSet(key,local); if(lp===profiles.current) cur.sessions=local; }
      remoteIds={}; rows.forEach(function(x){ if(x.user_id===sbUser.id) remoteIds[x.id]=1; });
    }
    syncMsg="Synced "+fmtTime(Date.now())+".";
    renderNotices(); renderTabs(); renderSync();
    if(!$("view-feed").hidden) renderFeed();
    if(!$("view-history").hidden) renderHistory();
  }).catch(function(e){ syncMsg="Sync error: "+((e&&e.message)||"unknown")+"."; renderSync(); });
}
var remoteIds={};
function rowFor(s){ return {id:s.id, household:me.household, lifter_name:me.display_name, ts:s.ts, program:s.program||"hyper4", data:s}; }
function pushSession(s){
  if(!sb||!me||linkedProfile()!==profiles.current) return;
  sb.from("sessions").upsert(rowFor(s)).then(function(r){ if(r.error){ syncMsg="Couldn't upload the last session: "+r.error.message; renderSync(); } else remoteIds[s.id]=1; });
}
function pushPending(){
  if(!sb||!me) return;
  var lp=linkedProfile(); if(!lp) return;
  var pend=lsGet("ll:p:"+lp+":sessions",[]).filter(function(s){ return !remoteIds[s.id]; });
  if(!pend.length) return;
  sb.from("sessions").upsert(pend.map(rowFor)).then(function(r){ if(!r.error){ pend.forEach(function(s){ remoteIds[s.id]=1; }); syncMsg="Uploaded "+pend.length+" earlier session"+(pend.length>1?"s":"")+"."; renderSync(); } });
}
function deleteRemote(id){ if(sb&&me&&remoteIds[id]) sb.from("sessions").delete().eq("id",id).then(function(){ delete remoteIds[id]; }); }

function renderSync(){
  var root=$("sync"); if(!root) return; root.innerHTML="";
  var p=function(t){ return el("p",{text:t}); };
  if(!syncConfigured()){ root.appendChild(p("Not set up yet. Add your Supabase details to config.js in the repo (see the README) and this section turns on.")); return; }
  if(syncMsg) root.appendChild(el("p",{cls:"note",text:syncMsg}));
  if(!sb){ root.appendChild(p("Connecting...")); return; }
  if(!sbUser){
    var em=el("input",{type:"email",id:"sb-email",placeholder:"you@example.com",autocomplete:"email","aria-label":"Email"});
    var pw=el("input",{type:"password",id:"sb-pass",placeholder:"Password (6+ characters)",autocomplete:"current-password","aria-label":"Password"});
    var si=el("button",{cls:"btn primary",type:"button",text:"Sign in"});
    var su=el("button",{cls:"btn ghost",type:"button",text:"Create account"});
    var busy=function(b){ si.disabled=su.disabled=b; };
    var creds=function(){ var v=em.value.trim(), p=pw.value; if(!v||p.length<6){ toast("Enter your email and a password of 6+ characters"); return null; } return {email:v,password:p}; };
    si.addEventListener("click",function(){
      var c=creds(); if(!c) return; busy(true);
      sb.auth.signInWithPassword(c).then(function(r){ busy(false); if(r.error){ toast(r.error.message,true); return; } sbUser=r.data.user; afterLogin(); });
    });
    su.addEventListener("click",function(){
      var c=creds(); if(!c) return; busy(true);
      sb.auth.signUp(c).then(function(r){
        busy(false); if(r.error){ toast(r.error.message,true); return; }
        if(!r.data.session){ syncMsg="Account created, but Supabase is waiting for an email confirmation. In Supabase turn off Confirm email (Authentication, Sign In / Providers, Email), then tap Sign in."; renderSync(); return; }
        sbUser=r.data.user; afterLogin();
      });
    });
    root.appendChild(p("Sign in so your sessions sync and you can see each other's workouts. First time on this account? Tap Create account. Each person uses their own email."));
    root.appendChild(el("div",{cls:"settings-grid"},[em,pw]));
    root.appendChild(el("div",{cls:"btnrow"},[si,su]));
    return;
  }
  if(!me){
    var nm=el("input",{type:"text",id:"sb-name",placeholder:"Your name","aria-label":"Your name"});
    var cur0=profiles.list.filter(function(x){ return x.id===profiles.current; })[0]; if(cur0&&cur0.name!=="Me") nm.value=cur0.name;
    var hh=el("input",{type:"text",id:"sb-hh",placeholder:"Shared household code","aria-label":"Household code",autocapitalize:"none"});
    var sv=el("button",{cls:"btn ghost",type:"button",text:"Save"});
    sv.addEventListener("click",function(){
      var n=nm.value.trim(), h=hh.value.trim().toLowerCase(); if(!n||h.length<6){ toast("Add your name and a household code of 6+ characters"); return; }
      sb.from("lifters").upsert({user_id:sbUser.id, display_name:n, household:h, last_seen:new Date().toISOString()}).then(function(r){
        if(r.error){ toast(r.error.message,true); return; }
        lsSet("ll:sync:profile",profiles.current); afterLogin();
      });
    });
    root.appendChild(p("Signed in as "+(sbUser.email||"you")+". Pick the name your partner will see, and a household code. Use the exact same code on both phones; anyone who knows it can see your logs, so make it hard to guess."));
    root.appendChild(el("div",{cls:"settings-grid"},[nm,hh])); root.appendChild(sv);
    return;
  }
  var lp=linkedProfile(), lpName=(profiles.list.filter(function(x){ return x.id===lp; })[0]||{}).name||"(removed)";
  root.appendChild(p("Signed in as "+me.display_name+" ("+(sbUser.email||"")+"). Sessions logged under the \""+lpName+"\" profile on this phone sync to your account."));
  if(lp!==profiles.current){
    var ln=el("button",{cls:"btn ghost",type:"button",text:"Sync the current profile instead"});
    ln.addEventListener("click",function(){ lsSet("ll:sync:profile",profiles.current); remoteIds={}; pull().then(pushPending); });
    root.appendChild(ln);
  }
  var others=members.filter(function(m){ return m.user_id!==sbUser.id; });
  if(others.length) root.appendChild(p("In your household: "+others.map(function(m){ return m.display_name; }).join(", ")+"."));
  else root.appendChild(p("Nobody else has joined your household yet. Have your partner sign in on her phone with the same household code."));
  var out=el("button",{cls:"btn danger",type:"button",text:"Sign out"});
  out.addEventListener("click",function(){ sb.auth.signOut().then(function(){ sbUser=null; me=null; feed=[]; lsSet("ll:feed",[]); renderAll(); }); });
  root.appendChild(out);
}

function renderFeed(){
  var root=$("feed"); root.innerHTML="";
  if(!syncConfigured() || !sbUser || !me){
    root.appendChild(el("p",{cls:"empty",text:"Sign in under Settings, Sync and partner, to see each other's workouts here."}));
    var b=el("button",{cls:"btn ghost",type:"button",text:"Go to sign-in"}); b.addEventListener("click",function(){ show("settings"); setTimeout(function(){ $("sync").scrollIntoView({behavior:"smooth"}); },60); });
    root.appendChild(el("div",{cls:"center"},[b])); return;
  }
  var others=members.filter(function(m){ return m.user_id!==sbUser.id; });
  others.forEach(function(m){ root.appendChild(el("p",{cls:"note",text:m.display_name+" last opened the app "+(m.last_seen?ago(Date.parse(m.last_seen)):"never")+"."})); });
  var list=feed.slice().sort(function(a,b){ return b.ts-a.ts; });
  if(!list.length){ root.appendChild(el("p",{cls:"empty",text:"No partner workouts yet."})); return; }
  var seen=lsGet("ll:feedSeen",0);
  list.forEach(function(x){
    var s=Object.assign({},x.data||{}, {lifter_name:x.lifter_name, ts:x.ts});
    var c=sessionCard(s,false); if(x.ts>seen) c.classList.add("new");
    root.appendChild(c);
  });
  markFeedSeen(); renderTabs(); renderNotices();
}
function renderTabs(){ var n=unseenFeed().length, b=$("feed-badge"); b.textContent=n?String(n):""; b.hidden=!n; }

/* ================= Wiring ================= */
var VIEWS=["log","history","prs","feed","settings"];
function show(view){
  saveDraft();
  VIEWS.forEach(function(v){ $("view-"+v).hidden = v!==view; $("tab-"+v).setAttribute("aria-selected", v===view?"true":"false"); });
  $("savebar").hidden = view!=="log";
  if(view==="history") renderHistory();
  if(view==="prs") renderPRs();
  if(view==="feed"){ renderFeed(); if(sb&&me&&Date.now()-lastPull>20000) pull(); }
  if(view==="settings") renderSettings();
  if(view==="log"){ renderNotices(); renderWorkout(); }
  window.scrollTo(0,0);
}
function renderAll(){ renderProfileMenu(); renderPickers(); renderNotices(); renderWorkout(); renderTabs(); if(!$("view-settings").hidden) renderSettings(); if(!$("view-history").hidden) renderHistory(); if(!$("view-prs").hidden) renderPRs(); }

VIEWS.forEach(function(v){ $("tab-"+v).addEventListener("click",function(){ show(v); }); });
$("week").addEventListener("change",function(e){ saveDraft(); cur.st.week=+e.target.value; if(cur.st.day>=curWeek().days.length) cur.st.day=0; saveState(); renderPickers(); renderNotices(); renderWorkout(); });
$("day").addEventListener("change",function(e){ saveDraft(); cur.st.day=+e.target.value; saveState(); renderNotices(); renderWorkout(); });
$("change-prog").addEventListener("click",function(){ show("settings"); setTimeout(function(){ $("programs").scrollIntoView({behavior:"smooth"}); },60); });
var draftTimer;
$("workout").addEventListener("input",function(){ clearTimeout(draftTimer); draftTimer=setTimeout(saveDraft,400); });
$("workout").addEventListener("change",function(e){ if(e.target.type==="checkbox") saveDraft(); });
$("save").addEventListener("click",saveSession);
$("clear").addEventListener("click",function(){ if(!confirm("Clear everything entered for this workout?")) return; lsDel(draftKey()); renderWorkout(); });
$("profile").addEventListener("change",function(e){
  if(e.target.value==="__add"){ renderProfileMenu(); show("settings"); setTimeout(function(){ $("new-name").focus(); },50); return; }
  switchProfile(e.target.value);
});
Array.prototype.forEach.call($("units").children,function(b){ b.addEventListener("click",function(){ cur.settings.units=b.dataset.u; saveSettings(); renderSettings(); renderWorkout(); toast("Units set to "+cur.settings.units); }); });
$("save-settings").addEventListener("click",function(){ cur.settings.rm={bench:$("rm-bench").value, squat:$("rm-squat").value, dead:$("rm-dead").value}; saveSettings(); renderWorkout(); toast("Maxes saved"); });
$("add-person").addEventListener("click",function(){ addProfile($("new-name").value); $("new-name").value=""; });
$("new-name").addEventListener("keydown",function(e){ if(e.key==="Enter"){ addProfile($("new-name").value); $("new-name").value=""; } });
$("import-prog-btn").addEventListener("click",function(){ $("import-prog-file").click(); });
$("import-prog-file").addEventListener("change",function(e){
  var f=e.target.files&&e.target.files[0]; if(!f) return;
  var r=new FileReader(); r.onload=function(){ importPrograms(String(r.result)); e.target.value=""; }; r.onerror=function(){ toast("Couldn't read that file"); }; r.readAsText(f);
});
$("export").addEventListener("click",exportBackup);
$("import-btn").addEventListener("click",function(){ $("import-file").click(); });
$("import-file").addEventListener("change",function(e){
  var f=e.target.files&&e.target.files[0]; if(!f) return;
  var r=new FileReader(); r.onload=function(){ importBackup(String(r.result)); e.target.value=""; }; r.onerror=function(){ toast("Couldn't read that file"); }; r.readAsText(f);
});
document.addEventListener("visibilitychange",function(){ if(document.visibilityState==="visible" && sb && me && Date.now()-lastPull>30000) pull(); });


/* ================= Walkthrough ================= */
var TOUR_VERSION=4, tourI=0;
var TOUR=[
  {h:"What's new in Lift Log", p:"New programs, automatic PRs, weights that climb with you, Apple Watch numbers, and a way to see each other's workouts. This takes under a minute.", w:"", view:"log"},
  {h:"Eight programs to pick from", p:"PPL, the 7-day split and the Hypertrophy plan you finished, plus ChingFit, Hypertrophy, Not 4 the Weak, Gunz and Plump City. You can also load a program from a file. Each person chooses their own and old history stays put.", w:"Today, Change program", view:"log"},
  {h:"How to do any exercise", p:"Every exercise has a How to button next to its name. Tap it for a form demo on YouTube, so you are never guessing at a movement you have not done before. The big lifts go to a specific video; the rest open a search.", w:"Today, next to any exercise name", view:"log"},
  {h:"Warm-ups, heavy sets and drops", p:"Each exercise now lists every set the plan calls for: W rows are warm-ups, Heavy rows are the top sets, and a triple drop gets three rows so you can log each drop. Tempo and coaching notes sit at the top of the day.", w:"Today", view:"log"},
  {h:"PRs, tracked for you", p:"Every time you save, the app records your heaviest weight on each exercise and the reps you got. A new PR pops up when you save and shows as a small PR tag on the exercise.", w:"PRs tab", view:"prs"},
  {h:"Weights that keep going up", p:"Suggested weights come from your PR and your last session. Hit the top of the rep range on every set and the next suggestion moves up. Tap Fill suggested weights to drop them in.", w:"Today, blue numbers under each target", view:"log"},
  {h:"Apple Watch numbers", p:"At the bottom of each workout there's a spot for duration, calories and heart rate. Copy them from the workout summary in the Fitness app after you finish.", w:"Today, bottom of the workout", view:"log"},
  {h:"See your partner's workouts", p:"Create a login once and enter a shared household code. After that a banner appears at the top when your partner logs, and the Partner tab lists their sessions with date and time.", w:"Settings, Sync and partner", view:"feed"}
];
function drawTour(){
  var s=TOUR[tourI];
  $("tour-step").textContent=(tourI+1)+" of "+TOUR.length;
  $("tour-h").textContent=s.h; $("tour-p").textContent=s.p; $("tour-w").textContent=s.w?"Where: "+s.w:"";
  var d=$("tour-dots"); d.innerHTML=""; TOUR.forEach(function(_,i){ d.appendChild(el("i",{cls:i===tourI?"on":""})); });
  $("tour-back").hidden=tourI===0; $("tour-skip").hidden=tourI===TOUR.length-1;
  $("tour-next").textContent=tourI===TOUR.length-1?"Done":"Next";
  if(s.view) show(s.view);
}
function openTour(){ tourI=0; $("tour").hidden=false; drawTour(); $("tour-next").focus(); }
function closeTour(){ $("tour").hidden=true; lsSet("ll:tourSeen",TOUR_VERSION); show("log"); }
$("tour-next").addEventListener("click",function(){ if(tourI>=TOUR.length-1) closeTour(); else { tourI++; drawTour(); } });
$("tour-back").addEventListener("click",function(){ if(tourI>0){ tourI--; drawTour(); } });
$("tour-skip").addEventListener("click",closeTour);
$("replay-tour").addEventListener("click",openTour);
document.addEventListener("keydown",function(e){ if(e.key==="Escape" && !$("tour").hidden) closeTour(); });

/* Launch animation. iOS cannot animate the home screen icon itself, so the
   movement happens here instead, the moment the app opens from that icon.
   Skipped in a browser tab, where it would just be a delay, and skipped for
   anyone who has asked the system to reduce motion. Tap to cut it short. */
function runSplash(after){
  var node=$("splash");
  var standalone = window.navigator.standalone===true ||
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  if(!node || !standalone){ if(node && node.parentNode) node.parentNode.removeChild(node); after(); return; }
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduce) node.classList.add("quick");
  node.hidden=false;
  var done=false;
  function finish(){
    if(done) return; done=true;
    node.classList.add("out");
    setTimeout(function(){ if(node.parentNode) node.parentNode.removeChild(node); after(); }, 280);
  }
  node.addEventListener("click", finish);
  setTimeout(finish, reduce ? 300 : 1150);
}

loadPrograms(); loadProfiles(); loadCurrent(); renderAll(); initSync();
runSplash(function(){ if(lsGet("ll:tourSeen",0)<TOUR_VERSION) openTour(); });
window.__liftlog = { computePRs:computePRs, suggestFor:suggestFor, normKey:normKey, cur:cur, pull:pull };
})();
