/* Lift Log program library.
   Set spec codes, comma separated: <count><type><reps>
     w = warm-up, x = work set, h = heavy work set, d = triple drop set (3 rows)
   Example: "2w15-20,2x8-10,2h5-8"                                              */
(function(){
"use strict";

function d(title, sub, opts, ex){ var o=opts||{}; o.title=title; o.sub=sub; o.ex=ex||[]; return o; }
function e(n, spec, note, ss){ return {n:n, spec:spec, note:note||"", ss:ss||""}; }

/* ---------------- Current plan: 4-day hypertrophy + partner cardio ---------------- */
var H_MAIN = {
  press: [ {s:5,r:"8",p:67},{s:4,r:"8",p:72},{s:5,r:"6",p:76},{s:5,r:"5",p:80},{s:3,r:"5",p:60} ],
  dead:  [ {s:4,r:"6",p:65},{s:4,r:"6",p:70},{s:4,r:"5",p:75},{s:3,r:"5",p:80},{s:2,r:"5",p:60} ]
};
var H_A = ["8 rounds of 30 s each","10 rounds of 30 s each","10 rounds of 35 s each","12 rounds of 30 s each","Easy walk or ride together"];
var H_DAYS = [
 {title:"Upper A", sub:"Chest and delts", cardio:"A", ex:[
  {n:"Barbell bench press",main:"press",rm:"bench",note:"2.5-3 min rest"},
  {n:"Seated DB shoulder press",reps:["10","8","6-8|d"],note:"Add weight each set; last set drop 30% and rep out"},
  {n:"45° incline DB press",reps:["8-12","8-12","8-12"],note:"Stop 2 reps short of failure"},
  {n:"Chest-supported DB row",reps:["10","10","10"],ss:"A"},
  {n:"Cable face pull",reps:["15","15","15"],ss:"A"},
  {n:"DB lateral raise",reps:["12-15","12-15","12-15","12-15|p"],note:"45 s rest"},
  {n:"Rope triceps pushdown",reps:["12","12","12"],ss:"B"},
  {n:"Dips",reps:["RIR 1","RIR 1","RIR 1"],ss:"B",bw:true}
 ]},
 {title:"Lower A", sub:"Squat focus", ex:[
  {n:"Barbell back squat",main:"press",rm:"squat",note:"2.5-3 min rest"},
  {n:"Close-stance leg press",reps:["12","10","8|d"],note:"Add weight each set; last set drop 30%"},
  {n:"Barbell Romanian deadlift",reps:["8-10","8-10","8-10"],note:"Slow lowering"},
  {n:"Leg extension",reps:["12","12","12"],ss:"A"},
  {n:"Lying leg curl",reps:["12","12","12"],ss:"A"},
  {n:"Standing calf raise",reps:["15-20","15-20","15-20","15-20"],note:"Pause top and bottom"},
  {n:"Hanging knee raise or cable crunch",reps:["12","12","12"]}
 ]},
 {title:"Upper B", sub:"Back and arms", cardio:"B", ex:[
  {n:"Weighted pull-up or chin-up",reps:["5-8","5-8","5-8","5-8"],note:"Log added weight; 0 for bodyweight",bw:true},
  {n:"Barbell bent-over row",reps:["10","8","8"]},
  {n:"45° incline barbell press",reps:["8","8","8"]},
  {n:"Seated cable row (close grip)",reps:["10-12","10-12","10-12|d"]},
  {n:"EZ-bar preacher curl",reps:["10-12","10-12","10-12"],ss:"A"},
  {n:"EZ-bar skull crusher",reps:["10-12","10-12","10-12"],ss:"A"},
  {n:"Rear-delt fly",reps:["15","15","15"],ss:"B"},
  {n:"DB lateral raise",reps:["12-15","12-15","12-15"],ss:"B"}
 ]},
 {title:"Lower B", sub:"Hinge focus", ex:[
  {n:"Deadlift (conventional or trap bar)",main:"dead",rm:"dead",note:"3 min rest; reset each rep"},
  {n:"Hack squat or front squat",reps:["10","8","8|d"]},
  {n:"DB walking lunge",reps:["10/leg","10/leg","10/leg"]},
  {n:"Seated leg curl",reps:["10-12","10-12","10-12"]},
  {n:"Seated calf raise",reps:["15-20","15-20","15-20","15-20"],note:"Week 4: first 2 sets fast 30 reps"},
  {n:"Weighted plank or ab wheel",reps:["30-45 s","30-45 s","30-45 s"],bw:true}
 ]}
];
function hyperWeeks(){
  var names=["Week 1","Week 2","Week 3","Week 4","Week 5 (deload)"];
  return names.map(function(name,w){
    return { name:name, focus: w===4 ? "Deload: half the sets, nothing to failure." : "",
      days: H_DAYS.map(function(D){
        var day={title:D.title, sub:D.sub, ex:[]};
        if(D.cardio==="A") day.cardio={title:"Partner cardio A: you go, I go", text:H_A[w]+" on a bike or rower. One partner works at RPE 8-9 while the other planks or walks, then swap. 5 min easy walk after."};
        if(D.cardio==="B") day.cardio={title:"Partner cardio B: relay circuit", text: w===4 ? "Easy 30 min walk or ride together." : "20-minute clock, as many rounds as possible: row 15 cal / wall sit, sled push 2 lengths / farmer hold, 20 med-ball chest passes, 15 KB swings / plank."+(w===3?" Add 10 burpees each as station 5.":"")};
        D.ex.forEach(function(X){
          var sets=[];
          if(X.main){ var m=H_MAIN[X.main][w]; for(var i=0;i<m.s;i++) sets.push({k:"x",r:m.r,pct:m.p}); }
          else {
            var reps = w===4 ? X.reps.slice(0,Math.ceil(X.reps.length/2)) : X.reps;
            reps.forEach(function(r){
              var parts=r.split("|");
              var s={k:"x",r:parts[0]};
              if(parts[1]==="d" && w!==4) s.extra="then drop 30% and rep out";
              if(parts[1]==="p" && w!==4) s.extra="plus partials";
              sets.push(s);
            });
          }
          day.ex.push({n:X.n, sets:sets, note:X.note||"", ss:X.ss||"", bw:!!X.bw, rm:X.rm||"", main:!!X.main});
        });
        return day;
      })
    };
  });
}

/* ---------------- PPL Program 1 ---------------- */
var PPL_TEMPO1 = "Tempo: slow 2-4 s graceful lowering, 1-2 s aggressive lift. Hold 5 s at both ends on the first and last 1-2 reps. Rest 90-120 s.";
var PPL_TEMPO2 = "Tempo: slow 2-4 s graceful lowering, 2-3 s aggressive lift. Hold 5 s at both ends on the first and last 1-2 reps. Rest 90-120 s.";
var PPL_MIND = "Rep ranges show roughly how long a set lasts; don't count, focus on feel. Stay active and grounded, no passive setup, and only use range you can control.";
var PPL_W2 = "Use all your body's energy on every movement. Be aggressive from the moment you grab the weight. No passive setup time; get into the flow from the first rep.";

var PPL = {
  id:"ppl1", name:"PPL Program 1", short:"Push/Pull Program 1",
  blurb:"4 lifting days: Legs 1A, Push/Pull 1A, Legs 1B, Push/Pull 1B. Week 2 adds an optional arms and shoulders day.",
  weeks:[
   { name:"Week 1", focus:PPL_MIND, days:[
    d("Legs 1A","Monday",{tempo:PPL_TEMPO1},[
      e("Donkey Calf Raises","2w10-15,4x15-20","","A"),
      e("Foot Dorsiflexion","2w10-15,4x15-20","Add bands or a machine to progress","A"),
      e("Leg Press","3w15-20,3x15-20","Neutral stance, single-leg platform if available. Quad focus; set the angle to support your hips.","B"),
      e("Weighted Step Ups","2w15-20,4x15-20","Dumbbells ideal. Stable, arms not stiff, hips don't shift.","B"),
      e("Front or Goblet Squats","2w15-20,3x8-10","Setup and stability first; feeling great beats adding weight.","C"),
      e("Lying Leg Curls","2w10-15,3x15-20","Core stable, belly not collapsed on the bench.","C"),
      e("Weighted Sled Pull","2w20 paces,4x20 paces","Stay active, don't hang on the sled.")
    ]),
    d("Push & Pull 1A","Tuesday",{tempo:PPL_TEMPO1},[
      e("Cable Pullovers","3w15-20,3x12-15","Resistance band as the handle if you can. Don't let the weight drag you back.","A"),
      e("Low to High Cable Flies","3w15-20,3h12-15","Fat grips if available. Cables set wide.","A"),
      e("Shoulder Width Horizontal Cable Pull","3w15-20,3x12-15","Free handles on a bar. Upper and lower body flow together.","B"),
      e("Horizontal Cable Press","3w15-20,3x12-15,1dmax","Standing or seated. Cables closer together and behind you.","B"),
      e("Dumbbell Lateral Raise","3w15-20,1h10-12,3x18-22","Only raise as high as stays comfortable.","C"),
      e("Wide Grip Pulldown","3w15-20,1h10-12,3x15-18","Get into the seat actively; feet grounded.","C")
    ]),
    d("Legs 1B","Thursday",{tempo:PPL_TEMPO1},[
      e("Standing Calf Raises","2w10-15,4x15-20","","A"),
      e("Foot Dorsiflexion","2w10-15,4x15-20","Add bands or a machine to progress","A"),
      e("Leg Press","3w15-20,2x15-20,1d10-12","Neutral stance. Glute and hamstring focus. Drop set to failure.","B"),
      e("Weighted Lunges","2w15-20,4x15-20","Dumbbells ideal. Stable, hips don't shift.","B"),
      e("Behind the Back Squats","2w15-20,3x8-10","Setup and stability first; feeling great beats adding weight.","C"),
      e("Leg Extensions","2w10-15,3x15-20","","C"),
      e("Weighted Sled Push","2w20 paces,4x20 paces","Stay active, don't hang on the sled.")
    ]),
    d("Push & Pull 1B","Friday",{tempo:PPL_TEMPO1},[
      e("Low to High Pulley Rows (each side)","3w15-20,3x12-15,1d8-10","Single handles, fat grips. Standing or seated.","A"),
      e("High to Low Cable Flies","3w15-20,3x12-15,1d8-10","Pull the weight into you rather than hooking over it.","A"),
      e("Close Grip Low Cable Row","3w15-20,1x15-18,1h10-12,2x15-18","Free handles on a bar.","B"),
      e("Slight Incline Dumbbell Press","3w15-20,1x15-18,1h10-12,2x15-18","How you grip, sit and bring the bells up sets your range.","B"),
      e("Reverse Pec Deck","3w15-20,1h10-12,3x18-22","Only go back as far as stays comfortable.","C"),
      e("Machine or Bodyweight Dips","3w15-20,1h10-12,3x15-18","Don't let the machine push you up.","C")
    ])
   ]},
   { name:"Week 2", focus:PPL_W2, days:[
    d("Legs 1A","Monday",{tempo:PPL_TEMPO2},[
      e("Donkey Calf Raises","2w10-15,4x20-25","","A"),
      e("Foot Dorsiflexion","2w10-15,4x20-25","Add bands or a machine to progress","A"),
      e("Leg Press","3w15-20,4x12-15","Neutral stance. Quad focus.","B"),
      e("Weighted Step Ups","2w15-20,4x12-15","","B"),
      e("Front or Goblet Squats","2w15-20,4x10-12","","C"),
      e("Lying Leg Curls","2w10-15,4x8-10","","C"),
      e("Weighted Sled Pull","3w20 paces,3x20 paces","")
    ]),
    d("Push & Pull 1A","Tuesday",{tempo:PPL_TEMPO2},[
      e("Cable Pullovers","3w15-20,4x12-15","","A"),
      e("Low to High Cable Flies","3w15-20,4h10-12","","A"),
      e("Shoulder Width Horizontal Cable Pull","3w15-20,3x12-15","","B"),
      e("Horizontal Cable Press","3w15-20,3x10-12,1dmax","","B"),
      e("Dumbbell Lateral Raise","3w15-20,1h8-10,3x20-25","","C"),
      e("Wide Grip Pulldown","3w15-20,1h8-10,3x12-15","","C")
    ]),
    d("Legs 1B","Thursday",{tempo:PPL_TEMPO2},[
      e("Standing Calf Raises","2w10-15,4x20-25","","A"),
      e("Foot Dorsiflexion","2w10-15,4x20-25","","A"),
      e("Leg Press","3w15-20,2x12-15,1d10-12","Glute and hamstring focus. Drop set to failure.","B"),
      e("Weighted Lunges","2w15-20,4x12-15","","B"),
      e("Behind the Back Squats","2w15-20,4x10-12","","C"),
      e("Leg Extensions","2w10-15,3x18-20","","C"),
      e("Weighted Sled Push","2w20 paces,4x20 paces","")
    ]),
    d("Push & Pull 1B","Friday",{tempo:PPL_TEMPO2},[
      e("Low to High Pulley Rows (each side)","3w15-20,3x12-15,1d10-12","","A"),
      e("High to Low Cable Flies","3w15-20,3x10-12,1d8-10","","A"),
      e("Close Grip Low Cable Row","3w15-20,1x15-18,1h10-12,2x10-12","","B"),
      e("Slight Incline Dumbbell Press","3w15-20,1x15-18,1h10-12,2x10-12","","B"),
      e("Reverse Pec Deck","3w15-20,1h10-12,3x15-18","","C"),
      e("Machine or Bodyweight Dips","3w15-20,1h10-12,3x12-15","","C")
    ]),
    d("Arms and Shoulders","Saturday (optional)",{optional:true,custom:true,tempo:"Add 2-4 arm movements and 2-4 shoulder movements. Use Add exercise below."},[])
   ]}
  ]
};

/* ---------------- Program 1 (7-day split) ---------------- */
var S_T1 = "Tempo: slow 3-5 s controlled lowering, 1-2 s explosive lift. Last 2 reps of each set: 5 s squeeze, flexing as hard as you can. Rest 90 s.";
var S_T2 = "Tempo: slow 3-5 s controlled lowering, 2-3 s lift. Last 2 reps of each set: 5 s squeeze, flexing as hard as you can. Rest 90-120 s.";
var S_TV = "Tempo: slow 3-5 s controlled lowering, 2-3 s lift. Last 2 reps of each set: 5 s squeeze. Rest 90-120 s.";
var LOWER_ABS=["Hanging Leg Raises","Hip Ups","Lying Leg Raises","V Ups","Decline Crunches"];
var UPPER_ABS=["Incline Sit Ups","Swiss Ball Crunches","Band Crunches"];
function absDay(){
  return d("Abs","Any 3 days a week",{optional:true,tempo:"Pick two lower-ab and one upper-ab exercise. 3-4 sets of 20-25 reps each."},[
    {n:"Lower abs 1",choices:LOWER_ABS,spec:"4x20-25",bw:true},
    {n:"Lower abs 2",choices:LOWER_ABS,spec:"4x20-25",bw:true},
    {n:"Upper abs",choices:UPPER_ABS,spec:"4x20-25",bw:true}
  ]);
}
function trackDay(w2){
  return (function(){
    var day=d("Track Day","Sunday",{tempo:"Sprint and plyometric work. Tick items off as you go."},[]);
    day.checklist=[
      "Warm-up: high knees 40 yd x 2","Warm-up: butt kicks 40 yd x 2","Warm-up: high-kick toe touches 40 yd x 2","Warm-up: carioca 40 yd x 2","Warm-up: mountain climbers 30 reps x 2",
      "Bleacher or hill sprints x 10 (sprint up, step down = 1 rep)",
      "400 yd sprint x 1 at 50%",
      w2 ? "200 yd sprint x 1 at 60%" : "200 yd sprints x 2 at 60%",
      w2 ? "100 yd sprints x 5 at 100%" : "100 yd sprints x 4 at 100%",
      w2 ? "40 yd sprints x 8 at 100%" : "40 yd sprints x 6 at 100%",
      "Plyo round 1","Plyo round 2","Plyo round 3",
      "Cool down: 5 min jog or walk"
    ];
    day.info="Each plyo round: 15 step-up kickbacks each leg, 20 low partial lunges, 20 wide-stance frog jumps, 15 jump squat twists, 20 lying glute bridges, 10 reverse crunch hip raises.";
    return day;
  })();
}
var chestVolume = function(){ return d("Chest Volume","Friday",{tempo:S_TV},[
  e("Incline Barbell Press","4x18-20"),
  e("Incline Dumbbell Flys","3x18-20"),
  e("Hex Press Flat Bench","3x18-20"),
  e("Close Grip Hammer Strength Press","3x18-20"),
  e("Cable Cross-Overs","4x18-20"),
  Object.assign(e("Stretch Push Ups","2xfail"),{bw:true})
]); };
var SPLIT = {
  id:"split7", name:"Program 1 (7-day split)", short:"Program 1",
  blurb:"Chest, Back, Shoulders, Legs, Chest Volume, Arms and Track Day, plus abs 3 times a week.",
  weeks:[
   { name:"Week 1", focus:"Heavy weight. Emphasis on forced reps and partials.", days:[
    d("Chest","Monday",{tempo:S_T1},[
      e("Incline Dumbbell Press","2w15-20,2x8-10,2h5-8"),
      e("Incline Dumbbell Flys","1w15-20,2x10-12,1d6-10"),
      e("Hammer Strength Flat Bench","4x8-10","Pause 2 counts at the bottom of every rep, then press squeezing hard."),
      e("Flat Bench Dumbbell Flys","3x10-12"),
      e("Machine Dips","4x8-10","Lean forward to keep it on the chest."),
      Object.assign(e("Stretch Push Ups","2xfail"),{bw:true})
    ]),
    d("Back","Tuesday",{tempo:S_T1},[
      e("Wide Grip Pulldowns","2w15-20,4x8-10","Full range, good stretch."),
      e("Close Grip T-Bar Rows","2w15-20,3x8-10,1d6-10"),
      e("Wide Grip Straight Bar Bent Over Rows","4x8-10"),
      e("Close Grip Pulldowns","4x8-10","","A"),
      e("Close Grip Cable Pullovers","4x12-14","","A"),
      e("Resistance Band Hyperextensions","3x12-15")
    ]),
    d("Shoulders","Wednesday",{tempo:S_T1},[
      e("Barbell Military Press","4x8-10"),
      e("Arnold Press","1x10,1x8,1x6,1x6"),
      e("Alternating Dumbbell Front Raises","3d12-14","3 triple drop sets."),
      e("Wide Grip Upright Rows","4x8-10"),
      e("Dumbbell Hanging Rear Delt Swing (partials)","3d12-14","3 triple drop sets."),
      e("Side Lateral Dumbbell Raises","4x8-10"),
      e("Side Lateral Raise Partials","4x18-20")
    ]),
    d("Legs","Thursday",{tempo:S_T1},[
      e("Wide Stance Squats","4x8-10"),
      e("Leg Press","4x8-10","Knees out, drive with hamstrings and glutes."),
      e("Hack Squat","4x8-10","Close stance, knees staying inside."),
      e("Barbell Stiff Legged Deadlift","4x8-10","Down to about mid-shin, then drive hips forward and squeeze glutes."),
      e("Leg Extensions","3x8-10"),
      e("Leg Extension Partials","1d15-20"),
      e("Weighted Walking Lunges","3x8-10"),
      e("Standing Calf Raises","4x15"),
      Object.assign(e("Calf Dorsiflexion","4xfail","Until your toes go numb."),{bw:true})
    ]),
    chestVolume(),
    d("Arms","Saturday",{tempo:"Rest 90 s."},[
      e("Rope Tricep Extensions","4x10-12"),
      e("Straight Bar Cable Curls","4x10-12","The plan doesn't list a set count here; 4 matches the rest of the day."),
      e("Dumbbell Kick Backs","4x10-12"),
      e("Single Arm Dumbbell Concentration Curls","4x10-12"),
      e("Overhead Dumbbell Tricep Extensions","4x10-12"),
      e("Preacher Curls","4x10-12"),
      Object.assign(e("Dips","3xfail"),{bw:true}),
      e("Straight Bar Curls","1d8-10")
    ]),
    trackDay(false),
    absDay()
   ]},
   { name:"Week 2", focus:"Drop sets and control of the weight.", days:[
    d("Chest","Monday",{tempo:S_T2},[
      e("Neutral Grip Dumbbell Incline Press","2w15-20,2x14-16,2h5-8"),
      e("Dumbbell Flat Press","1w15-20,3x14-16,1d8","Last drop: hold the bottom stretch for 30 s."),
      e("Dumbbell Flat Twist Press","4x15-18"),
      e("Decline Dumbbell Flys","4x15-18"),
      Object.assign(e("Stretch Push Ups","3xfail"),{bw:true})
    ]),
    d("Back","Tuesday",{tempo:S_T2},[
      e("Wide Grip Pulldowns","1w15-20,3x14-16,1d8","Last drop: partner adds stretch resistance."),
      e("Meadows Rows","3x15-18"),
      e("Incline Supported Dumbbell Rows","3x15-18"),
      e("Away Facing Pulldowns","1w15-20,3x14-16,1d10-12"),
      e("Dumbbell Pullovers","3x15-18"),
      e("Reverse Hyperextensions","3x15-18")
    ]),
    d("Shoulders","Wednesday",{tempo:S_T2},[
      e("Ultra Wide Overhead Cage Press","2w15-20,3x15-20"),
      e("Arnold Press","1w15-20,2x15-18,1d8-10","Finish with a heavy triple drop."),
      e("Seated Lateral Raises (slight forward lean)","1w15-20,3x12-14,1d6-10"),
      e("Straight Bar Underhand Front Raises","3x15-18"),
      e("Wide Grip Upright Rows","3x15-18","","A"),
      e("Reverse Pec Deck","3x15-18","","A")
    ]),
    d("Legs","Thursday",{tempo:S_T2},[
      e("Hack Squat","3x15-18,1d15-18"),
      e("Banded Leg Press","4x15-18","Knees out, drive with hamstrings and glutes."),
      e("Barbell Front Squats","4x15-18","Close stance, knees staying inside."),
      e("Hammer Strength Straight Leg Deadlift","4x15-18","Down to about mid-shin, then drive hips forward and squeeze glutes."),
      e("Lying Leg Curls","4x15-18"),
      e("Standing Calf Raises","4x15-18"),
      Object.assign(e("Calf Dorsiflexion","4xfail","Until your toes go numb."),{bw:true})
    ]),
    chestVolume(),
    d("Arms","Saturday",{tempo:"Rest 90-120 s."},[
      e("Dumbbell Kick Backs (palms up)","3x15-18"),
      e("Bicep Curls (3 s negative)","3x15-18"),
      e("EZ Bar Incline Skull Crushers","3x15-18"),
      e("Cross Body Hammer Curls","3x15-18"),
      e("Overhead Dumbbell Tricep Extensions","3x15-18"),
      e("Single Arm Machine Preacher Curls","3x15-18"),
      e("Close Grip Tricep Pushdown","3x15-18","","A"),
      Object.assign(e("Close Grip Push Ups","3xfail","","A"),{bw:true})
    ]),
    trackDay(true),
    absDay()
   ]}
  ]
};

/* ---------------- Expand specs into set rows ---------------- */
function expand(spec){
  var out=[];
  String(spec).split(",").forEach(function(seg){
    var m=/^(\d+)([wxhd])(.*)$/.exec(seg.trim()); if(!m) return;
    var n=+m[1], k=m[2], r=m[3].trim();
    if(r==="fail") r="to failure";
    if(r==="max") r="to failure";
    for(var i=0;i<n;i++){
      if(k==="d"){ for(var j=1;j<=3;j++) out.push({k:"d",r:r,drop:j,group:i+1,groups:n}); }
      else out.push({k:k,r:r});
    }
  });
  return out;
}
function finish(p){
  p.weeks.forEach(function(w){ w.days.forEach(function(day){
    day.ex.forEach(function(x){ if(!x.sets) x.sets=expand(x.spec); });
  }); });
  return p;
}

var HYPER = { id:"hyper4", name:"Hypertrophy 4-Day + Partner Cardio", short:"Hypertrophy 4-Day",
  blurb:"The plan you just finished: upper/lower, 5 weeks with a deload, partner cardio on Days 1 and 3.", hyper:true, weeks:hyperWeeks() };

/* ---------------- Programs from the workbook ----------------
   Each exercise is one row of Lift_Log.xlsx kept in the sheet's own
   notation, parsed at load by pres(). Percentage ramps are written
   "4 @ 60%, 70%, 75%", plain blocks "4 x 10", and several of either are
   joined with a pipe. Spacing around the x is meaningful and matches the
   workbook: "5 x 20 steps" is five sets, "3x40 yds" is one carry block.
   Regenerate SHEET below with tools/convert-programs.py --inject. */
function pres(spec){
  var out=[];
  String(spec||"").split(/\s*\|\s*/).forEach(function(seg){
    var t=seg.replace(/\s+/g," ").trim(); if(!t) return;
    var m=/^(\d+\+?(?:-\d+)?)\s*@\s*(.+)$/.exec(t);
    if(m && /^[\d.%,\s]+$/.test(m[2])){
      var reps=m[1], pcts=m[2].match(/\d+(?:\.\d+)?(?=\s*%)/g);
      if(pcts && pcts.length){ pcts.forEach(function(v){ out.push({k:"x",r:reps,pct:+v}); }); return; }
    }
    m=/^(\d+)\s+[xX]\s+(.+)$/.exec(t);
    if(m){ for(var i=0;i<+m[1];i++) out.push({k:"x",r:m[2].trim()}); return; }
    m=/^(\d+)[xX](\d+)$/.exec(t);
    if(m){ for(var j=0;j<+m[1];j++) out.push({k:"x",r:m[2]}); return; }
    out.push({k:"x",r:t});
  });
  return out;
}
/* [name, prescription, which max the percentages run off, superset letter] */
function fromSheet(d){
  return { id:d.id, name:d.name, short:d.short, blurb:d.blurb,
    weeks:d.w.map(function(days,wi){
      return { name:"Week "+(wi+1), focus:"", days:days.map(function(day){
        return { title:day.t, sub:"", ex:day.x.map(function(r){
          var sets=pres(r[1]), e={n:r[0], sets:sets, note:"", ss:r[3]||"", bw:false, rm:"", main:false};
          if(r[2] && sets.length && sets.every(function(s){ return s.pct>0; })){ e.main=true; e.rm=r[2]; }
          return e;
        }) };
      }) };
    }) };
}

/* BEGIN generated from Lift_Log.xlsx */
var SHEET = [
{id:"fitchic",name:"Fit Chic",short:"Fit Chic",blurb:"Big Bench Monday, Strong Back Tuesday, Big Squat Thursday, Big Pump Friday.",w:[
 [
  {t:"Big Bench Monday",x:[
   ["Back Squat","3 @ 60%, 65%, 70%, 75%","squat",""],
   ["Bench Press","4 @ 60%, 70%, 75%, 80%, 80% | 10 @ 60%","bench",""],
   ["1-Arm DB Row","4 x 5 | 10","",""],
   ["E-Z Bar or Straight Bar Skullcrushers","3 x 10","","A"],
   ["Close Grip Pushups","3 x 10","","A"],
   ["BB Upright Rows","3 x 15","","C"],
   ["DB Laterals","3 x 20","","C"],
  ]},
  {t:"Strong Back Tuesday",x:[
   ["Deadlift","5 @ 60%, 65%, 70%, 75% | 10 @ 55%","dead",""],
   ["BB Overhead Press","3 x 8","",""],
   ["Weighted Chin Ups","4 x 3","","A"],
   ["DB Pullovers","4 x 5","","A"],
   ["Barbell 21s","4 x 21","",""],
   ["BB Shrugs","4 x 25","","C"],
  ]},
  {t:"Big Squat Thursday",x:[
   ["Back Squat","5 @ 55%, 60%, 65% | 3 @ 70%, 75%, 80% | 5 @ 70%, 70%","squat",""],
   ["Chest Supported 2-Arm DB Rows","2 x 10 | 3 x 5 | 2 x 20","",""],
   ["DB Hammer Curls","4 x 20","","A"],
   ["Band or Cable Pushdowns","4 x 20","","A"],
   ["DB Rear Laterals","4 x 20","","C"],
  ]},
  {t:"Big Pump Friday",x:[
   ["Bench Press","20 @ 45%, 45% | 15 @ 50%, 50% | 10 @ 55%, 55%","bench","A"],
   ["BB Bent Over Rows","2 x 10 | 2 x 15 | 2 x 20","","A"],
   ["Seated DB Arnold Press","3 x 10","","B"],
   ["Cable or Band Face Pulls","3 x 20","","B"],
   ["Close Grip Pushups","4 x 10","","C"],
   ["Barbell Curls","4 x 10","","C"],
   ["E-Z Bar or Straight Bar Skullcrushers","4 x 25","","D"],
   ["DB Hammer Curls","4 x 25","","D"],
   ["DB Shrugs","200","","E"],
  ]},
 ],
 [
  {t:"Big Bench Monday",x:[
   ["Back Squat","2 @ 60%, 70%, 75%, 80%, 80%","squat",""],
   ["Bench Press","5 @ 60%, 70%, 75%, 80%, 80% | 10 @ 62.5%","bench",""],
   ["DB Pullover","4 x 5","",""],
   ["Dips or Bench Dips","3 x 10 | AMRAP","","A"],
   ["DB Triceps Kickbacks","3 x 10","","A"],
   ["DB Front Raises","2 x 20","","C"],
   ["DB Laterals","2 x 20","","C"],
  ]},
  {t:"Strong Back Tuesday",x:[
   ["Deadlift","3 @ 65%, 70%, 75% | 2 @ 80%, 85%, 85% | 5 @ 80%","dead",""],
   ["BB Overhead Press","3 x 5 | 10","",""],
   ["Weighted Pullups","4 x 3","",""],
   ["Chest Supported 2-Arm DB Rows","2 x 10 | 20","","A"],
   ["Barbell Curls","2 x 10 | 20","","A"],
   ["Band Pull Aparts or DB Rear Laterals","4 x 20","","C"],
  ]},
  {t:"Big Squat Thursday",x:[
   ["Back Squat","5 @ 50% | 3 @ 60%, 70% | 2 @ 80%, 80%, 80%, 80%, 80%, 80%, 80%, 80%","squat",""],
   ["1-Arm DB Rows","4 x 5 | 2 x 10","",""],
   ["BB 21s","4 x 21","",""],
   ["BB Shrugs","4 x 10","",""],
   ["DB Upright Rows","3 x 25","","C"],
  ]},
  {t:"Big Pump Friday",x:[
   ["DB Incline","4 x 10","","A"],
   ["Chest Supported 2-Arm DB Rows","4 x 10","","A"],
   ["Seated DB Arnold Press","3 x 8","","B"],
   ["Band Pull Aparts or DB Rear Laterals","3 x 20","","B"],
   ["Close Grip Bench Press","2 x 10 | 15 | 20","","C"],
   ["Alt. DB Curls","3 x 5 | 10","","C"],
   ["Band or Cable Triceps Pushdowns","4 x 25","","D"],
   ["DB Hammer Curls","4 x 25","","D"],
   ["Band or Cable Face Pulls","3 x 25","","E"],
  ]},
 ],
 [
  {t:"Big Bench Monday",x:[
   ["Back Squat","5 @ 60%, 60%, 60%","squat",""],
   ["Bench Press","5 @ 60% | 3 @ 70%, 80%, 80%, 80% | 2 @ 85%, 85% | 5+ @ 80%","bench",""],
   ["1-Arm DB Rows","4 x 5","",""],
   ["Band or Cable Triceps Pushdowns","5 x 10 | 3 x 25","",""],
   ["DB Shrugs","4 x 25","","C"],
  ]},
  {t:"Strong Back Tuesday",x:[
   ["Snatch Grip Deadlift","5 @ 50%, 55%, 55%","dead",""],
   ["Deadlift","3 @ 70%, 75%, 75%, 75%","dead",""],
   ["Chest Supported 2-Arm DB Rows","3 x 5 | 3 x 10 | 20","",""],
   ["Heavy BB Curls","3 x 5","",""],
   ["BB Shrugs","4 x 20","","C"],
  ]},
  {t:"Big Squat Thursday",x:[
   ["Back Squat","3 @ 70% | 4 @ 70% | 5 @ 70% | 2 @ 75% | 3 @ 75% | 4 @ 75% | 1 @ 80% | 2 @ 80% | 3 @ 80%","squat",""],
   ["DB Pullovers","3 x 5 | 10","",""],
   ["DB Concentration Curls","4 x 10","",""],
   ["DB RDLs","4 x 10","",""],
   ["DB Rear Laterals","4 x 20","","C"],
  ]},
  {t:"Big Pump Friday",x:[
   ["Bench Press","10 @ 50%, 55%, 60%, 65%","bench","A"],
   ["Chin Ups","4 x 5","","A"],
   ["BB Overhead Press","3 x 5 | 10","","B"],
   ["1-Arm DB Rows","3 x 5 | 10","","B"],
   ["BB Upright Rows","3 x 10","","C"],
   ["DB Curl to Overhead Press","3 x 10","","C"],
   ["E-Z Bar or Straight Bar Skullcrushers","3 x 20","","D"],
   ["Barbell 21s","3 x 21","","D"],
  ]},
 ],
 [
  {t:"Big Bench Monday",x:[
   ["Back Squat","3 @ 65%, 70%, 75%","squat",""],
   ["Bench Press","3 @ 60%, 70%, 80% | 4 @ 60%, 70%, 80% | 5 @ 60%, 70%, 80%","bench",""],
   ["DB Pullovers","3 x 5 | 10","",""],
   ["Dips or Bench Dips","3 x 10 | AMRAP","",""],
   ["BB Shrugs","3 x 10 | 25","","C"],
  ]},
  {t:"Strong Back Tuesday",x:[
   ["Deadlift","2 @ 60%, 70%, 80% | 3 @ 60%, 70%, 80% | 4 @ 60%, 70%, 80%","dead",""],
   ["Weighted Chin Ups","5 x 3 | AMRAP","",""],
   ["Heavy Alt. DB Curls","5 x 5","",""],
   ["DB Hammer Curls","4 x 25","","C"],
  ]},
  {t:"Big Squat Thursday",x:[
   ["Back Squat","5 @ 50%, 60% | 3 @ 70%, 75% | 2 @ 85%, 85%, 85%, 85%, 85%","squat",""],
   ["1-Arm DB Rows","3 x 5","",""],
   ["Barbell Curls","3 x 10","",""],
   ["BB RDLs","3 x 5","",""],
   ["DB Rear Laterals","3 x 25","","C"],
  ]},
  {t:"Big Pump Friday",x:[
   ["Bench Press","5 x 10","","A"],
   ["Alt. DB Curls","5 x 10","","A"],
   ["Chest Supported 2-Arm Rows","5 x 10","","A"],
   ["DB Hammer Curls","5 x 10","","A"],
   ["Close Grip Pushups","5 x 10","","A"],
   ["Dips or Bench Dips","5 x 10","","A"],
  ]},
 ],
]},
{id:"hypertrophy",name:"Hypertrophy",short:"Hypertrophy",blurb:"4 days a week.",w:[
 [
  {t:"Day 1",x:[
   ["Bench Press","10 @ 57%, 60%, 63%, 63%","bench",""],
   ["Deadlift","6 @ 70%, 73%, 75%, 75%","dead",""],
   ["BB Standing Overhead Press","4 x 8","",""],
   ["DB Rear Laterals","3 x 15","","A"],
   ["E-Z Bar or BB Skullcrushers","3 x 15","","A"],
   ["Triceps Pushdowns","3 x 25","","C"],
   ["DB Farmers Walk","3x40 yds","","C"],
   ["Close Grip Pushups","3 x 10","","C"],
  ]},
  {t:"Day 2",x:[
   ["Back Squat","9 @ 57%, 60%, 62%, 62%","squat","A"],
   ["Slow Strict Chin Up","4 x 2-5","","A"],
   ["Front Squat","6 @ 52%, 52%, 52%","squat","B"],
   ["BB Bent Over Rows","3 x 10","","B"],
   ["BB Curls","3 x 15","","C"],
   ["DB Shrugs","3 x 20","","C"],
   ["Alternating DB Curls","3 x 5","","C"],
  ]},
  {t:"Day 3",x:[
   ["Bench Press","8 @ 60%, 65%, 70%, 70%, 70%","bench",""],
   ["Snatch Grip Deadlift","7 @ 50%, 52%, 52%, 52%, 52%","dead",""],
   ["Seated DB Overhead Press","3 x 12","",""],
   ["DB Laterals","3 x 20","","A"],
   ["Dips or Bench Dips","3 x 10","","A"],
   ["Triceps Pushdowns","3 x 20","","C"],
   ["DB Farmers Walk","3x40 yds","","C"],
   ["Close Grip Bench Press","3 x 10","","C"],
  ]},
  {t:"Day 4",x:[
   ["Back Squat","7 @ 62%, 67%, 72%, 75%, 75%","squat","A"],
   ["Slow Strict Chin Up","5 x 2-5","","A"],
   ["DB Reverse Lunges","3 x 8","","B"],
   ["One Arm DB Rows","3 x 8","","B"],
   ["DB Zottman Curls","3 x 15","","C"],
   ["DB Shrugs","3 x 20","","C"],
   ["BB Curls","3 x 15","","C"],
  ]},
 ],
 [
  {t:"Day 1",x:[
   ["Bench Press","12 @ 57%, 60%, 63%, 63%","bench",""],
   ["Deadlift","5 @ 70%, 75%, 77%, 80%","dead",""],
   ["BB Standing Overhead Press","4 x 9","",""],
   ["DB Rear Laterals","3 x 17","","A"],
   ["E-Z Bar or BB Skullcrushers","3 x 17","","A"],
   ["Triceps Pushdowns","3 x 25","","C"],
   ["DB Farmers Walk","3x50 yds","","C"],
   ["Close Grip Pushups","3 x 12","","C"],
  ]},
  {t:"Day 2",x:[
   ["Back Squat","8 @ 60%, 65%, 70%, 70%","squat","A"],
   ["Slow Strict Chin Up","4 x 2-5","","A"],
   ["Front Squat","6 @ 53%, 53%, 53%, 53%","squat","B"],
   ["BB Bent Over Rows","4 x 10","","B"],
   ["BB Curls","3 x 15","","C"],
   ["DB Shrugs","3 x 20","","C"],
   ["Alternating DB Curls","3 x 8","","C"],
  ]},
  {t:"Day 3",x:[
   ["Bench Press","10 @ 60%, 63%, 65%, 65%, 65%","bench",""],
   ["Snatch Grip Deadlift","6 @ 52%, 55%, 55%, 55%, 55%","dead",""],
   ["Seated DB Overhead Press","4 x 10","",""],
   ["DB Laterals","3 x 20","","A"],
   ["Dips or Bench Dips","3 x 12","","A"],
   ["Triceps Pushdowns","3 x 25","","C"],
   ["DB Farmers Walk","3x50 yds","","C"],
   ["Close Grip Bench Press","3 x 12","","C"],
  ]},
  {t:"Day 4",x:[
   ["Back Squat","9 @ 60%, 62%, 65%, 67%, 70%","squat","A"],
   ["Slow Strict Chin Up","5 x 2-5","","A"],
   ["DB Reverse Lunges","4 x 8","","B"],
   ["One Arm DB Rows","4 x 10","","B"],
   ["DB Zottman Curls","3 x 15","","C"],
   ["DB Shrugs","3 x 20","","C"],
   ["BB Curls","3 x 15","","C"],
  ]},
 ],
 [
  {t:"Day 1",x:[
   ["Bench Press","8 @ 63%, 65%, 70%, 72%","bench",""],
   ["Deadlift","5 @ 70%, 75%, 78%, 80%, 82%","dead",""],
   ["BB Standing Overhead Press","4 x 7","",""],
   ["DB Rear Laterals","3 x 20","","A"],
   ["E-Z Bar or BB Skullcrushers","3 x 20","","A"],
   ["Triceps Pushdowns","4 x 20","","C"],
   ["DB Farmers Walk","4x40 yds","","C"],
   ["Close Grip Pushups","4 x 12-15","","C"],
  ]},
  {t:"Day 2",x:[
   ["Back Squat","7 @ 62%, 67%, 72%, 72%","squat","A"],
   ["Slow Strict Chin Up","4 x 2-5","","A"],
   ["Front Squat","5 @ 57%, 57%, 57%","squat","B"],
   ["BB Bent Over Rows","3 x 8","","B"],
   ["BB Curls","4 x 15","","C"],
   ["DB Shrugs","4 x 20","","C"],
   ["Alternating DB Curls","4 x 10","","C"],
  ]},
  {t:"Day 3",x:[
   ["Bench Press","6 @ 67%, 72%, 75%, 78%, 78%","bench",""],
   ["Snatch Grip Deadlift","5 @ 55%, 57%, 60%, 60%, 60%","dead",""],
   ["Seated DB Overhead Press","4 x 12","",""],
   ["DB Laterals","3 x 20","","A"],
   ["Dips or Bench Dips","3 x 12","","A"],
   ["Triceps Pushdowns","4 x 20","","C"],
   ["DB Farmers Walk","4x40 yds","","C"],
   ["Close Grip Bench Press","4 x 12","","C"],
  ]},
  {t:"Day 4",x:[
   ["Back Squat","7 @ 62%, 67%, 73%, 77%, 77%","squat","A"],
   ["Slow Strict Chin Up","5 x 2-5","","A"],
   ["DB Reverse Lunges","4 x 10","","B"],
   ["One Arm DB Rows","4 x 6","","B"],
   ["DB Zottman Curls","4 x 10","","C"],
   ["DB Shrugs","4 x 20","","C"],
   ["BB Curls","4 x 10","","C"],
  ]},
 ],
 [
  {t:"Day 1",x:[
   ["Bench Press","8 @ 63%, 65%, 70%, 73%, 73%","bench",""],
   ["Deadlift","5 @ 70%, 75%, 80%, 83%, 85%","dead",""],
   ["BB Standing Overhead Press","4 x 7","",""],
   ["DB Rear Laterals","3 x 20","","A"],
   ["E-Z Bar or BB Skullcrushers","3 x 20","","A"],
   ["Triceps Pushdowns","4 x 25","","C"],
   ["DB Farmers Walk","4x50 yds","","C"],
   ["Close Grip Pushups","4 x 12-15","","C"],
  ]},
  {t:"Day 2",x:[
   ["Back Squat","6 @ 65%, 70%, 75%, 75%, 75%","squat","A"],
   ["Slow Strict Chin Up","5 x 2-5","","A"],
   ["Front Squat","5 @ 60%, 60%, 60%, 60%","squat","B"],
   ["BB Bent Over Rows","4 x 8","","B"],
   ["BB Curls","4 x 20","","C"],
   ["DB Shrugs","4 x 20","","C"],
   ["Alternating DB Curls","3 x 10","","C"],
  ]},
  {t:"Day 3",x:[
   ["Bench Press","6 @ 67%, 73%, 78%, 80%, 80%","bench",""],
   ["Snatch Grip Deadlift","6 @ 55%, 57%, 60%, 62%, 63%","dead",""],
   ["Seated DB Overhead Press","4 x 13","",""],
   ["DB Laterals","4 x 20","","A"],
   ["Dips or Bench Dips","4 x 12","","A"],
   ["Triceps Pushdowns","4 x 20","","C"],
   ["DB Farmers Walk","4x50 yds","","C"],
   ["Close Grip Bench Press","4 x 15","","C"],
  ]},
  {t:"Day 4",x:[
   ["Back Squat","9 @ 60%, 65%, 70%, 72%","squat","A"],
   ["Slow Strict Chin Up","4 x 2-5","","A"],
   ["DB Reverse Lunges","4 x 6","","B"],
   ["One Arm DB Rows","4 x 5","","B"],
   ["DB Zottman Curls","4 x 10","","C"],
   ["DB Shrugs","4 x 20","","C"],
   ["BB Curls","4 x 10","","C"],
  ]},
 ],
]},
{id:"not4theweak",name:"Hypertrophy (not) 4 the Weak",short:"Not 4 the Weak",blurb:"4 days a week.",w:[
 [
  {t:"Day 1",x:[
   ["Bench Press","10 @ 65%, 65%, 65%, 65%, 65%","bench","A"],
   ["Band or Cable Face Pulls","5 x 10","","A"],
   ["DB Pullovers","5 x 10","",""],
   ["Low Angle DB Incline","4 x 8","",""],
   ["Chest Supported 2-Arm DB Rows","3 x 10","",""],
  ]},
  {t:"Day 2",x:[
   ["Back Squat","8 @ 70%, 70%, 70%, 70%, 70%","squat",""],
   ["DB Arnold Press","4 x 10","","A"],
   ["BB RDLs","3 x 8","","A"],
   ["DB Laterals","4 x 10","","B"],
   ["E-Z Bar Skullcrushers","4 x 10","","B"],
   ["DB Rear Laterals","3 x 10","","C"],
   ["Barbell 21s","3 x 21","","C"],
   ["Bench Dips","3 x 10","",""],
  ]},
  {t:"Day 3",x:[
   ["BB Bent Over Rows","4 x 10","","A"],
   ["Band or Cable Face Pulls","4 x 10","","A"],
   ["Low Angle BB Incline","8 @ 60%, 60%, 60%, 60%, 60%","bench",""],
   ["Neutral Grip Pullup","4 x 5","",""],
   ["1-Arm DB Rows","3 x 10","","B"],
   ["BB Shrugs","3 x 10","","B"],
  ]},
  {t:"Day 4",x:[
   ["Front Squats","8 @ 60%, 60%, 60%, 60%, 60%","squat",""],
   ["BB Standing Overhead Press","8 @ 38.5%, 38.5%, 38.5%, 38.5%, 38.5%","bench",""],
   ["DB Front Raises","2 x 10","","A"],
   ["DB Side Laterals","2 x 10","","A"],
   ["DB Rear Laterals","2 x 10","","A"],
   ["DB Upright Rows","2 x 10","","A"],
   ["DB Curl to Press","2 x 10","","A"],
   ["Barbell Curls","3 x 10","","B"],
   ["Bench Dips or Dips","3 x 10","","B"],
   ["Close Grip Pushups","3 x 10","","B"],
  ]},
 ],
 [
  {t:"Day 1",x:[
   ["Bench Press","8 @ 72%, 72%, 72%, 72%, 72%","bench","A"],
   ["Band or Cable Face Pulls","5 x 10","","A"],
   ["Chest Supported 2-Arm DB Rows","3 x 10","",""],
   ["Low Angle DB Incline","4 x 8","",""],
   ["DB Pullovers","4 x 10","",""],
  ]},
  {t:"Day 2",x:[
   ["Back Squat","8 @ 72%, 72%, 72%, 72%","squat",""],
   ["Seated DB Arnold Press","4 x 8","","A"],
   ["BB RDLs","4 x 10","","A"],
   ["DB Curl to Overhead Press","4 x 10","","B"],
   ["Barbell Curls","4 x 10","","B"],
   ["DB Rear Laterals","4 x 10","","C"],
   ["DB Skulls","4 x 10","","C"],
   ["Weighted Close Grip Pushups","3 x 10","",""],
  ]},
  {t:"Day 3",x:[
   ["Weighted Chin Up","2 x 5 | 2 x 4","","A"],
   ["Band or Cable Face Pulls","10 | 12 | 2 x 15","","A"],
   ["Low Angle BB Incline","8 @ 62%, 62%, 62%, 62%","bench",""],
   ["DB Pullovers","4 x 10","","B"],
   ["DB Shrugs","4 x 10","","B"],
   ["Bent Over BB Row","3 x 10","",""],
  ]},
  {t:"Day 4",x:[
   ["Front Squats","6 @ 65%, 65%, 65%, 65%, 65%, 65%","squat",""],
   ["BB Standing Overhead Press","5 x 8","",""],
   ["DB Front Raise","2 x 11","","A"],
   ["DB Side Laterals","2 x 11","","A"],
   ["DB Rear Laterals","2 x 11","","A"],
   ["DB Upright Rows","2 x 11","","A"],
   ["DB Curl to Press","2 x 11","","A"],
   ["E-Z Bar Skulls","10 x 10","","B"],
   ["DB Hammer Curls","10 x 10","","B"],
  ]},
 ],
 [
  {t:"Day 1",x:[
   ["Bench Press","6 @ 77%, 77%, 77%, 77%, 77%, 77%","bench","A"],
   ["Band or Cable Face Pulls","6 x 10","","A"],
   ["1-Arm DB Row","4 x 7","",""],
   ["Med Angle (45 deg) DB Incline","4 x 6","",""],
   ["DB Pullovers","4 x 8","",""],
  ]},
  {t:"Day 2",x:[
   ["Back Squat","6 @ 75%, 75%, 75%, 75%, 75%","squat",""],
   ["BB Upright Rows","4 x 10","",""],
   ["DB Laterals","4 x 10","","A"],
   ["DB RDLs","4 x 10","","A"],
   ["Seated DB Press","4 x 8","",""],
   ["Bench Dips","4 x 10","","B"],
   ["Close Grip Bench","4 x 10","","B"],
  ]},
  {t:"Day 3",x:[
   ["Deadlift","6 @ 70%, 70%, 70%, 70%","dead",""],
   ["Med Angle (45 deg) BB Incline","6 @ 60%, 60%, 60%, 60%, 60%","bench",""],
   ["BB Bent Over Rows","4 x 8","","A"],
   ["DB Pullovers","4 x 8","","A"],
   ["Neutral Grip Pullups","4 x 4","",""],
  ]},
  {t:"Day 4",x:[
   ["Front Squats","6 @ 67%, 67%, 67%, 67%, 67%","squat",""],
   ["BB Standing Overhead Press","4 x 6","",""],
   ["DB Front Raise","3 x 8","","A"],
   ["DB Side Laterals","3 x 8","","A"],
   ["DB Rear Laterals","3 x 8","","A"],
   ["DB Upright Rows","3 x 8","","A"],
   ["DB Curl to Press","3 x 8","","A"],
   ["Barbell 21s","4 x 21","","B"],
   ["E-Z Bar Skulls","4 x 10","","B"],
  ]},
 ],
 [
  {t:"Day 1",x:[
   ["Bench Press","5 @ 80%, 80%, 80%, 80%, 80%","bench","A"],
   ["Band or Cable Face Pulls","5 x 10","","A"],
   ["1-Arm DB Row","4 x 7","",""],
   ["Med Angle (45 deg) DB Incline","4 x 7","",""],
   ["DB Pullovers","4 x 8","",""],
   ["DB Shrugs","4 x 10","",""],
  ]},
  {t:"Day 2",x:[
   ["Back Squat","5 @ 80%, 80%, 80%, 80%","squat",""],
   ["BB Upright Rows","4 x 10","",""],
   ["DB Rear Laterals","4 x 10","","A"],
   ["BB RDLs","3 x 8","","A"],
   ["Seated DB Shoulder Press","4 x 8","","B"],
   ["Alt. DB Curls","4 x 8","","B"],
   ["E-Z Bar Skulls","4 x 10","","C"],
   ["Bench Dips","4 x 10","","C"],
  ]},
  {t:"Day 3",x:[
   ["Deadlift","5 @ 75%, 75%, 75%, 75%, 75%","dead",""],
   ["Med Angle (45 deg) BB Incline","5 @ 65%, 65%, 65%, 65%, 65%","bench",""],
   ["Weighted Chins","4 x 4","","A"],
   ["DB Pullovers","4 x 6","","A"],
   ["BB Bent Over Rows","4 x 8","","B"],
   ["DB Shrugs","4 x 10","","B"],
  ]},
  {t:"Day 4",x:[
   ["Front Squats","5 @ 70%, 70%, 70%, 70%, 70%","squat",""],
   ["BB Overhead Press","4 x 6","",""],
   ["DB Front Raise","4 x 6","","A"],
   ["DB Lateral Raise","4 x 6","","A"],
   ["DB Rear Laterals","4 x 6","","A"],
   ["DB Upright Row","4 x 6","","A"],
   ["DB Curl to Press","4 x 6","","A"],
   ["E-Z Bar Skulls","8 x 8","","B"],
   ["BB Curls","8 x 8","","B"],
  ]},
 ],
]},
{id:"gunz",name:"Gunz",short:"Gunz",blurb:"4 days a week.",w:[
 [
  {t:"Day 1",x:[
   ["Bench Press","8 @ 60% | 6 @ 70% | 4 @ 80% | 2 @ 85% | 15 @ 60%","bench","A"],
   ["Alt. DB Curls","4 x 5 | 10","","A"],
   ["BB Standing Overhead Press","10 @ 30%, 30%, 30%, 30%, 30%","bench",""],
   ["DB Rear Laterals","4 x 15","","B"],
   ["E-Z Bar Skullcrushers","4 x 15","","B"],
   ["Straight Bar Curl","4 x 5","","B"],
   ["Back Squat","5 @ 60%, 65%, 70%","squat",""],
   ["BB Reverse Curls","4 x 10","","C"],
   ["Triceps Pushdowns","4 x 25","","C"],
  ]},
  {t:"Day 2",x:[
   ["Weighted Chin-Up","4 x 3","","A"],
   ["Band or BB Goodmornings","4 x 8","","A"],
   ["1-Arm DB Row","2 x 5 | 2 x 8","",""],
   ["BB Bent Over Row","3 x 10","","B"],
   ["BB RDL","3 x 10","","B"],
   ["Band Pull Aparts or DB Rear Laterals","3 x 20","","C"],
   ["DB Shrugs","3 x 20","","C"],
   ["DB Concentration Curls","3 x 10","","C"],
   ["Bench Dips","3 x 15","","D"],
  ]},
  {t:"Day 3",x:[
   ["Bench Press","5 @ 60% | 3 @ 70% | 2 @ 80% | 1 @ 90%, 90%, 90%","bench","A"],
   ["Straight Bar Curls","3 x 5 | 3 x 10","","A"],
   ["DB Incline","2 x 5 | 2 x 10","",""],
   ["Back Squat","3 @ 60%, 70%, 80%","squat",""],
   ["DB Arnold Press","10 | 12 | 15","","B"],
   ["BB Shrugs","10 | 12 | 15","","B"],
   ["DB Laterals","10 | 12 | 15","","B"],
   ["Close Grip Bench","4 x 10","","C"],
   ["Alt. DB Curls","4 x 5","","C"],
   ["Triceps Pushdowns","4 x 10","","C"],
  ]},
  {t:"Day 4",x:[
   ["DB Pullovers","3 x 8","","A"],
   ["BB 21s","3 x 21","","A"],
   ["Chest Supported 2-Arm DB Rows","2 x 5 | 2 x 10 | 2 x 15","",""],
   ["BB Shrugs","4 x 10","","B"],
   ["DB Rear Laterals","4 x 20","","B"],
   ["DB RDLs","3 x 10","","C"],
   ["DB Hammer Curls","3 x 20","","C"],
   ["Band or Cable Pushdowns","3 x 25","","D"],
   ["DB Alt. Curls","3 x 10","","D"],
  ]},
 ],
 [
  {t:"Day 1",x:[
   ["Bench Press","9 @ 60% | 7 @ 70% | 5 @ 80% | 3 @ 85% | 12 @ 65%","bench","A"],
   ["DB Hammer Curls","5 x 10","","A"],
   ["BB Standing Overhead Press","8 @ 33.75%, 33.75%, 33.75%, 33.75%, 33.75%","bench",""],
   ["DB Laterals","3 x 11","","B"],
   ["DB Front Raises","3 x 11","","B"],
   ["DB Rear Laterals","3 x 11","","B"],
   ["DB Upright Rows","3 x 11","","B"],
   ["Front Squat","5 @ 50%, 50%, 50%","squat",""],
   ["E-Z Bar or DB Skullcrushers","3 x 15","","C"],
   ["Straight Bar Curls","3 x 15","","C"],
  ]},
  {t:"Day 2",x:[
   ["Pullup","4 x 3","","A"],
   ["DB RDLs","4 x 5","","A"],
   ["BB Bent Over Row","2 x 5 | 2 x 8 | 10","",""],
   ["BB Curls","3 x 10","","B"],
   ["DB Pullovers","3 x 5","","B"],
   ["DB Hammer Curls","3 x 20","","C"],
   ["DB Rear Laterals","3 x 20","","C"],
   ["Close Grip Pushups","3 x 10","","D"],
   ["Band or Cable Pushdowns","3 x 10","","D"],
  ]},
  {t:"Day 3",x:[
   ["Bench Press","5 @ 65% | 3 @ 75% | 2 @ 82.5%, 90%, 90%","bench","A"],
   ["Alt. DB Curls","5 x 5","","A"],
   ["DB Incline","2 x 5 | 2 x 10","",""],
   ["Back Squat","5 @ 60%, 70%, 70%","squat",""],
   ["DB Seated Overhead Press","12 | 15 | 5","","B"],
   ["DB Shrugs","12 | 15 | 5","","B"],
   ["DB Front Raises","12 | 15 | 5","","B"],
   ["Cable or Band Pushdowns","4 x 25","","C"],
   ["DB Hammer Curls","4 x 25","","C"],
  ]},
  {t:"Day 4",x:[
   ["1-Arm DB Rows","4 x 5","","A"],
   ["Straight Bar Curls","5 | 10 | 15 | 5","","A"],
   ["Weighted Chin Up","4 x 3","",""],
   ["DB Pullovers","5 | 8 | 10","","B"],
   ["DB Rear Laterals","3 x 15","","B"],
   ["Alt. DB Curls","5 | 8 | 10 | 12","",""],
   ["DB Concentration Curls","3 x 10","",""],
   ["BB 21s","2 x 21","",""],
  ]},
 ],
 [
  {t:"Day 1",x:[
   ["Bench Press","10 @ 60% | 8 @ 70% | 6 @ 80% | 4 @ 85% | 10 @ 70%","bench","A"],
   ["Alt. DB Curls","5 x 5","","A"],
   ["BB Standing Overhead Press","6 @ 38.75%, 38.75%, 38.75%, 38.75%","bench",""],
   ["DB Laterals","3 x 9","","B"],
   ["DB Upright Rows","3 x 9","","B"],
   ["DB Curl to Overhead Press","3 x 9","","B"],
   ["Back Squat","2 @ 60%, 70%, 80%, 80%","squat",""],
   ["BB Reverse Curls","4 x 10","","C"],
   ["Bench Dips","4 x 10","","C"],
  ]},
  {t:"Day 2",x:[
   ["DB Pullovers","3 x 5","","A"],
   ["Chin Up","3 x 3","","A"],
   ["BB Bent Over Row","2 x 5 | 2 x 10","",""],
   ["Band or BB Goodmornings","3 x 10","","B"],
   ["Chest Supported 2-Arm DB Rows","3 x 20","","B"],
   ["DB Shrugs","3 x 20","","C"],
   ["DB Rear Laterals","3 x 20","","C"],
   ["DB Hammer Curls","3 x 20","","D"],
   ["Triceps Pushdowns","3 x 20","","D"],
  ]},
  {t:"Day 3",x:[
   ["Bench Press","5 @ 65% | 3 @ 75% | 2 @ 85%, 90%, 90%","bench","A"],
   ["Straight Bar Curls","5 x 5","","A"],
   ["BB Incline Press","5 @ 55%, 60%, 60%","bench",""],
   ["Front Squat","5 @ 50%, 52.5%, 55%","squat",""],
   ["DB Rear Laterals","3 x 10","","B"],
   ["Close Grip Bench","3 x 10","","B"],
   ["DB Rear Laterals","3 x 10","","B"],
   ["Barbell Curls","4 x 10","","C"],
   ["Bench Dips","4 x 10","","C"],
  ]},
  {t:"Day 4",x:[
   ["Deadlift","5 @ 60%, 65%, 70%, 75%","dead","A"],
   ["Alt. DB Curls","4 x 5","","A"],
   ["1-Arm DB Rows","4 x 5","",""],
   ["DB RDLs","3 x 10","","B"],
   ["Chest Supported 2-Arm DB Rows","3 x 20","","B"],
   ["BB Shrugs","3 x 10","","C"],
   ["DB Rear Laterals","3 x 20","","C"],
   ["Triceps Rope or Band Overhead Extensions","3 x 25","","D"],
   ["DB Hammer Curls","3 x 25","","D"],
  ]},
 ],
 [
  {t:"Day 1",x:[
   ["Bench Press","8 @ 65% | 6 @ 75% | 4 @ 82.5% | 2 @ 90% | 8 @ 75%","bench","A"],
   ["Straight Bar Curls","5 x 5","","A"],
   ["BB Standing Overhead Press","5 @ 41.25%, 41.25%, 41.25%, 41.25%, 41.25%","bench",""],
   ["DB Front Raises","3 x 7","","B"],
   ["DB Rear Laterals","3 x 7","","B"],
   ["DB Upright Rows","3 x 7","","B"],
   ["DB Laterals","3 x 7","","B"],
   ["Back Squat","5 @ 60%, 65%, 70%","squat",""],
   ["BB Reverse Curls","4 x 20","","C"],
   ["DB Skullcrushers","4 x 20","","C"],
  ]},
  {t:"Day 2",x:[
   ["Pullup","4 x 3","","A"],
   ["Band or BB Goodmornings","4 x 10","","A"],
   ["DB Pullovers","5 | 8 | 10 | 12","",""],
   ["Alt. DB Curl","3 x 10","","B"],
   ["DB Concentration Curl","3 x 10","","B"],
   ["DB Rear Laterals","3 x 15","","C"],
   ["DB Shrugs","3 x 15","","C"],
   ["Cable or Band Triceps Pushdowns","4 x 25","","D"],
  ]},
  {t:"Day 3",x:[
   ["Bench Press","10 @ 60%, 60%, 60%, 60%, 60%","bench","A"],
   ["Cable or Band Face Pulls","5 x 10","","A"],
   ["BB Incline Press","10 @ 40%, 40%, 40%","bench",""],
   ["Front Squat","3 @ 55%, 60%, 60%","squat",""],
   ["Dips or Bench Dips","4 x 10","",""],
   ["DB Rear Laterals","3 x 20","","C"],
   ["BB Curls","3 x 20","","C"],
   ["Close Grip Pushups","3 x 10","","C"],
  ]},
  {t:"Day 4",x:[
   ["Deadlift","3 @ 60%, 70%, 75%, 80%","dead","A"],
   ["DB Shrugs","4 x 15","","A"],
   ["DB Pullovers","3 x 5","",""],
   ["Chest Supported 2-Arm DB Rows","4 x 5","","B"],
   ["DB Rear Laterals","4 x 25","","B"],
   ["E-Z Bar Skullcrushers","5 | 10 | 15 | 20 | 25","","C"],
   ["Straight Bar Curls","5 | 10 | 15 | 20 | 25","","C"],
   ["Cable or Band Pushdowns","4 x 25","","D"],
  ]},
 ],
]},
{id:"plumpcity",name:"Plump City",short:"Plump City",blurb:"5 days a week.",w:[
 [
  {t:"Day 1",x:[
   ["Bench Press","10 @ 50%, 55% | 5 @ 65%, 70%, 75% | 3 @ 80%, 85% | 15 @ 55%, 55%","bench",""],
   ["Straight Bar Curls","2 x 10 | 3 x 5 | 3 x 15","",""],
   ["DB Incline","3 x 15","",""],
   ["DB Hammer Curls","5 x 20","",""],
  ]},
  {t:"Day 2",x:[
   ["BB Rear Foot Elevated Split Squat","4 x 5","",""],
   ["Front Squat","5 @ 60%, 65%, 70%","squat",""],
   ["Back Squat","10 @ 50%, 55%, 55%","squat",""],
   ["DB RDLs","5 x 10","",""],
   ["BB Shrugs","4 x 20","",""],
  ]},
  {t:"Day 3",x:[
   ["1-Arm DB Row","2 x 5 | 2 x 10","",""],
   ["DB Pullovers","5 | 10 | 15","","A"],
   ["BB Bent Over Rows","5 | 10 | 15","","A"],
   ["Rev. Grip Pulldowns","4 x 15","",""],
   ["DB Rear Laterals","3 x 25","",""],
  ]},
  {t:"Day 4",x:[
   ["BB Standing Overhead Press","2 x 10 | 3 x 5 | 3 x 15","",""],
   ["DB Laterals","3 x 10","","A"],
   ["DB Arnold Press","3 x 10","","A"],
   ["E-Z Bar Skulls","2 x 10 | 2 x 15","","B"],
   ["Dips","4 x 5","","B"],
   ["Cable or Band Pushdowns","2 x 15 | 2 x 20","",""],
  ]},
  {t:"Day 5",x:[
   ["BB Alternating Lunges","2 x 10 | 2 x 5 | 2 x 10","",""],
   ["DB Reverse Alt. Lunges","2 x 10 | 2 x 5 | 2 x 10","",""],
   ["Back Squat","10 @ 40%, 40%, 40%, 40%, 40%","squat",""],
  ]},
 ],
 [
  {t:"Day 1",x:[
   ["Chin Ups","2 x 3 | 2 x 4 | 2 x 5","",""],
   ["DB Pullovers","2 x 5 | 2 x 8 | 2 x 10","",""],
   ["Alt. DB Curl","10 | 15 | 20","",""],
   ["Rev. Grip Bent Over Row","4 x 10","",""],
   ["Straight Bar Curls","2 x 10 | 2 x 15","",""],
  ]},
  {t:"Day 2",x:[
   ["DB Incline","2 x 10 | 3 x 5 | 2 x 15","",""],
   ["BB Incline","2 x 10 | 3 x 5 | 2 x 15","",""],
   ["Wide Grip Pushups","3 x 15","",""],
  ]},
  {t:"Day 3",x:[
   ["Sumo Style Deadlifts","5 @ 60%, 65%, 70% | 3 @ 75%, 80%, 80% | 10 @ 50%, 50%","dead",""],
   ["Back Squats","5 @ 60%, 60%, 60% | 8 @ 55%, 55% | 10 @ 50%","squat",""],
   ["BB RDLs","3 x 5","","A"],
   ["DB Walking Lunges","3 x 10","","A"],
  ]},
  {t:"Day 4",x:[
   ["DB Laterals","3 x 10","","A"],
   ["DB Rear Laterals","3 x 10","","A"],
   ["DB Curl to Overhead Press","3 x 10","","A"],
   ["BB Standing Overhead Press","2 x 10 | 3 x 5 | 2 x 15","",""],
   ["E-Z Bar Skulls","10 x 10","","B"],
   ["Cable Pushdown","10 x 10","","B"],
  ]},
  {t:"Day 5",x:[
   ["DB Pullovers","4 x 5","","A"],
   ["Neutral Grip Pullup","4 x 3","","A"],
   ["BB Bent Rows","4 x 10","","A"],
   ["1-Arm DB Row","3 x 10","",""],
   ["BB 21s","4 x 21","",""],
   ["Alt. DB Curl","4 x 10","",""],
  ]},
 ],
 [
  {t:"Day 1",x:[
   ["Back Squat","5 @ 60%, 60%, 60% | 8 @ 60%, 60%, 60%","squat",""],
   ["BB RDLs","5 x 5","",""],
   ["DB Walking Lunges","5 x 20 steps","",""],
   ["DB Shrugs","5 x 10","",""],
   ["DB Walking Lunges","30 steps","","C"],
  ]},
  {t:"Day 2",x:[
   ["Bench Press","10 @ 60%, 60%, 60%, 60%, 60%, 60%, 60%, 60%, 60%, 60%","bench",""],
   ["DB Shrugs","10 x 10","",""],
   ["DB Incline","10 | 15 | 20","",""],
  ]},
  {t:"Day 3",x:[
   ["BB Bent Rows","3 x 10","","A"],
   ["BB Rev Grip Bent Rows","3 x 10","","A"],
   ["DB Pullovers","2 x 10 | 2 x 5 | 2 x 15","",""],
   ["Heavy Alt. DB Curls","4 x 5","",""],
   ["BB 21s","3 x 21","",""],
   ["DB Hammer Curls","4 x 20","",""],
  ]},
  {t:"Day 4",x:[
   ["BB Overhead Press","2 x 10 | 4 x 5","",""],
   ["DB Laterals","3 x 20","",""],
   ["DB Arnold Press","3 x 10","",""],
   ["E-Z Bar Skulls","4 x 15","",""],
   ["Close Grip Pushups","4 x 10","",""],
   ["Cable or Band Pushdowns","3 x 20","",""],
  ]},
  {t:"Day 5",x:[
   ["Back Squats","10 @ 50%, 50%, 50%, 50%, 52%, 52%, 52%, 52%, 60%, 60%","squat",""],
  ]},
 ],
 [
  {t:"Day 1",x:[
   ["Rev Grip Pulldowns (heavy)","5 x 5","","A"],
   ["Rev Grip Pulldowns (light)","5 x 20","","A"],
   ["DB Pullovers","4 x 10","",""],
   ["1-Arm DB Row","2 x 5 | 2 x 10","",""],
   ["Straight Bar Curls","10 x 10","",""],
  ]},
  {t:"Day 2",x:[
   ["DB Arnold Press","8 x 8","",""],
   ["DB Laterals","3 x 8","","A"],
   ["DB Rear Laterals","3 x 8","","A"],
   ["BB Overhead Press","3 x 8","","A"],
   ["E-Z Bar Skulls","5 x 10","","B"],
   ["Cable or Band Pushdowns","5 x 20","","B"],
  ]},
  {t:"Day 3",x:[
   ["Light Squats","5 @ 50%, 55%, 60%","squat",""],
   ["Back Squat","5 @ 75%","squat","A"],
   ["Back Squat","10 @ 60%","squat","A"],
   ["Back Squat","15 @ 50%","squat","A"],
   ["DB Walking Lunges","4 x 20 steps","",""],
   ["BB Shrugs","4 x 20","",""],
  ]},
  {t:"Day 4",x:[
   ["Bench Press","20 @ 45%, 45%, 45%, 42%, 42%, 42%, 40%, 40%, 40%","bench",""],
   ["Straight Bar Curl","4 x 15","",""],
   ["Pushups","4 x 10","",""],
   ["BB 21s","4 x 21","",""],
  ]},
  {t:"Day 5",x:[
   ["DB Pullovers","5 | 8 | 5 | 8","","A"],
   ["Chin Ups","2 | 3 | 2 | 3","","A"],
   ["1-Arm DB Rows","3 x 10 | 2 x 5","",""],
   ["Rev Grip BB Bent Rows","5 | 10 | 15 | 20","",""],
   ["BB Shrugs","4 x 20","",""],
  ]},
 ],
]},
];
/* END generated from Lift_Log.xlsx */

window.LIFT_PROGRAMS = [finish(PPL), finish(SPLIT), HYPER].concat(SHEET.map(fromSheet));
window.LIFT_PROGRAM_UTILS = { expand:expand, finish:finish };
})();
