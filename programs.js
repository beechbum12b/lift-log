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

window.LIFT_PROGRAMS = [finish(PPL), finish(SPLIT), HYPER];
})();
