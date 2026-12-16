/* FC 27 Career — complete 2026/27 domestic league calendars */
(()=>{
  const $ = id => document.getElementById(id);
  const leagueLists = {
    "La Liga": [
      "Barcelona","Real Madrid","Atlético Madrid","Real Betis","Sevilla",
      "Real Sociedad","Athletic Club","Villarreal","Deportivo Alavés",
      "Racing Santander","Deportivo La Coruña","Osasuna","Espanyol",
      "Rayo Vallecano","Valencia","Celta Vigo","Levante","Getafe","Elche","Málaga"
    ],
    "Premier League": [
      "Bournemouth","Arsenal","Aston Villa","Brentford","Brighton","Chelsea",
      "Coventry City","Crystal Palace","Everton","Fulham","Hull City","Ipswich Town",
      "Leeds United","Liverpool","Manchester City","Manchester United",
      "Newcastle United","Nottingham Forest","Sunderland","Tottenham"
    ],
    "Bundesliga": [
      "Bayern Munich","Borussia Dortmund","RB Leipzig","Stuttgart","Hoffenheim",
      "Bayer Leverkusen","Freiburg","Eintracht Frankfurt","Augsburg","Mainz 05",
      "Union Berlin","Borussia Mönchengladbach","Hamburger SV","1. FC Köln",
      "Werder Bremen","Schalke 04","SV Elversberg","SC Paderborn"
    ],
    "Serie A": [
      "Lazio","Roma","Inter","AC Milan","Como","Frosinone","Juventus","Bologna",
      "Napoli","Atalanta","Genoa","Cagliari","Torino","Monza","Lecce",
      "Fiorentina","Venezia","Sassuolo","Udinese","Parma"
    ],
    "Ligue 1": [
      "Angers","Lille","Le Havre","Monaco","Le Mans","Brest","Lens","Auxerre",
      "Marseille","Strasbourg","Nice","Lorient","Paris Saint-Germain","Rennes",
      "Toulouse","Lyon","Troyes","Paris FC"
    ]
  };
  const oldClubAliases = {
    "Manchester City":"Manchester City","Paris Saint-Germain":"Paris Saint-Germain",
    "Bayern Munich":"Bayern Munich","Bayer Leverkusen":"Bayer Leverkusen",
    "RB Leipzig":"RB Leipzig","Stuttgart":"Stuttgart","Tottenham":"Tottenham",
    "Sevilla":"Sevilla","Athletic Club":"Athletic Club","Espanyol":"Espanyol"
  };
  const rosterRoles = ["ST","RW","LW","CAM","CM","CDM","CB","CB","RB","LB","GK"];
  const rosterRatings = [78,77,76,76,75,75,76,75,74,74,77];
  const emojis = {"La Liga":"🇪🇸","Premier League":"🏴","Bundesliga":"🇩🇪","Serie A":"🇮🇹","Ligue 1":"🇫🇷"};
  const budgets = {"La Liga":55,"Premier League":70,"Bundesliga":65,"Serie A":60,"Ligue 1":55};
  function shortCode(name){
    const special={"Barcelona":"BAR","Real Madrid":"RMA","Atlético Madrid":"ATM","Manchester City":"MCI","Manchester United":"MUN","Liverpool":"LIV","Arsenal":"ARS","Chelsea":"CHE","Tottenham":"TOT","Paris Saint-Germain":"PSG","Bayern Munich":"BAY","Borussia Dortmund":"BVB","Inter":"INT","AC Milan":"MIL","Juventus":"JUV","Napoli":"NAP","Sevilla":"SEV","Málaga":"MGA","Real Betis":"BET","Newcastle United":"NEW"};
    return special[name] || name.replace(/[^A-Za-z]/g,"").slice(0,3).toUpperCase();
  }
  function stubClub(name, league){
    return [name,shortCode(name),league,emojis[league]||"⚽",budgets[league]||50,
      rosterRoles.map((pos,i)=>["Squad player "+(i+1),rosterRatings[i],pos])];
  }
  // Rebuild the selectable clubs from the current official first divisions, retaining any
  // existing named squads already present in the prototype.
  const originalClubs = clubs.slice();
  const orderedClubs = [];
  for(const [league,names] of Object.entries(leagueLists)){
    for(const name of names){
      let existing = originalClubs.find(c => c[0]===name);
      if(!existing){
        const aliases = {
          "Villarreal":"Villarreal CF","Racing Santander":"R. Racing Club",
          "Deportivo La Coruña":"RC Deportivo","Celta Vigo":"Celta",
          "Bayern Munich":"Bayern Munich","Bayer Leverkusen":"Bayer Leverkusen",
          "Stuttgart":"Stuttgart","Hoffenheim":"TSG Hoffenheim",
          "Freiburg":"Sport-Club Freiburg","Augsburg":"FC Augsburg",
          "Mainz 05":"1. FSV Mainz 05","Union Berlin":"1. FC Union Berlin",
          "Hamburger SV":"Hamburger SV","1. FC Köln":"1. FC Köln",
          "Werder Bremen":"SV Werder Bremen","Schalke 04":"FC Schalke 04",
          "Le Mans":"Le Mans FC","Brest":"Stade Brestois 29",
          "Lens":"RC Lens","Auxerre":"AJ Auxerre","Strasbourg":"RC Strasbourg Alsace",
          "Nice":"OGC Nice","Lorient":"FC Lorient","Rennes":"Stade Rennais FC",
          "Toulouse":"Toulouse FC","Troyes":"ESTAC Troyes","Angers":"Angers SCO",
          "Lille":"LOSC Lille","Le Havre":"Le Havre AC","Marseille":"Olympique de Marseille",
          "Monaco":"AS Monaco","Lyon":"Olympique Lyonnais",
          "Bournemouth":"AFC Bournemouth","Brighton":"Brighton & Hove Albion"
        };
        existing = originalClubs.find(c => c[0] === aliases[name]);
      }
      if(existing){
        existing[2] = league;
        existing[0] = name;
        orderedClubs.push(existing);
      } else {
        orderedClubs.push(stubClub(name,league));
      }
    }
  }
  clubs.splice(0,clubs.length,...orderedClubs);
  const teamsByLeague = leagueLists;
  function buildSchedule(teamNames){
    const ring = teamNames.slice();
    if(ring.length % 2) ring.push(null);
    const firstLeg = [];
    for(let r=0;r<ring.length-1;r++){
      const fixtures = [];
      for(let i=0;i<ring.length/2;i++){
        let home=ring[i],away=ring[ring.length-1-i];
        if(!home || !away) continue;
        if(r%2===1) [home,away]=[away,home];
        fixtures.push({home,away,played:false,homeGoals:null,awayGoals:null});
      }
      firstLeg.push(fixtures);
      ring.splice(1,0,ring.pop());
    }
    const secondLeg = firstLeg.map(matches=>matches.map(m=>({
      home:m.away,away:m.home,played:false,homeGoals:null,awayGoals:null
    })));
    return firstLeg.concat(secondLeg);
  }
  function emptyTable(names){
    const t={};
    names.forEach(n=>t[n]={name:n,played:0,w:0,d:0,l:0,gf:0,ga:0,pts:0});
    return t;
  }
  function sortedTable(t){
    return Object.values(t).sort((a,b)=>b.pts-a.pts||((b.gf-b.ga)-(a.gf-a.ga))||b.gf-a.gf||a.name.localeCompare(b.name));
  }
  function teamRating(name){
    const c=clubs.find(x=>x[0]===name);
    if(!c||!Array.isArray(c[5])) return 75;
    return c[5].reduce((sum,p)=>sum+(Number(p[1])||75),0)/Math.max(1,c[5].length);
  }
  function poisson(lambda){
    const limit=Math.exp(-lambda);let k=0,p=1;
    do{k++;p*=Math.random()}while(p>limit&&k<8);
    return k-1;
  }
  function aiScore(home,away){
    const diff=teamRating(home)-teamRating(away);
    const hg=Math.max(0,Math.min(5,poisson(Math.max(.35,Math.min(2.8,1.28+diff/28)))));
    const ag=Math.max(0,Math.min(5,poisson(Math.max(.3,Math.min(2.6,1.02-diff/30)))));
    return [hg,ag];
  }
  function applyResult(table,home,away,hg,ag){
    const h=table[home],a=table[away];if(!h||!a)return;
    h.played++;a.played++;h.gf+=hg;h.ga+=ag;a.gf+=ag;a.ga+=hg;
    if(hg>ag){h.w++;h.pts+=3;a.l++;}
    else if(hg<ag){a.w++;a.pts+=3;h.l++;}
    else{h.d++;a.d++;h.pts++;a.pts++;}
  }
  function stateKey(name){return "fc27-real-calendar-2027-"+name;}
  let season=null;
  let selectedCalendarLeague="";
  let selectedCalendarRound=1;
  function newSeason(c){
    const league=c[2],names=teamsByLeague[league];
    return {club:c[0],league,round:1,table:emptyTable(names),schedule:buildSchedule(names),played:[]};
  }
  function loadSeason(c){
    try{
      const data=JSON.parse(localStorage.getItem(stateKey(c[0]))||"null");
      if(data&&data.club===c[0]&&data.league===c[2]&&Array.isArray(data.schedule)&&data.schedule.length===2*(teamsByLeague[c[2]].length-1)){
        season=data;return;
      }
    }catch(e){}
    season=newSeason(c);
    round=1;points=0;played=[];
  }
  function saveSeason(){
    if(!season)return;
    season.round=round;season.points=points;season.budget=budget;season.players=players;season.played=played;
    try{localStorage.setItem(stateKey(club[0]),JSON.stringify(season));}catch(e){}
    baseSave();
  }
  function currentFixture(){
    if(!season||round>season.schedule.length)return null;
    return season.schedule[round-1].find(m=>m.home===club[0]||m.away===club[0])||null;
  }
  function updateCareerUI(){
    if(!club||!season)return;
    const t=season.table[club[0]],rank=sortedTable(season.table).findIndex(x=>x.name===club[0])+1;
    $("clubname").textContent=club[0];
    $("league").textContent=club[2]+" · "+teamsByLeague[club[2]].length+" клубов";
    $("budget").textContent="€"+budget+"M";
    $("points").textContent=t?t.pts:0;
    $("place").textContent=rank||"-";
    $("round").textContent=round+"/"+season.schedule.length;
    $("topclub").textContent=club[1];
    const match=currentFixture();
    $("myshort").textContent=match?match.home:"Сезон завершён";
    $("opponent").textContent=match?match.away:"🏆";
    $("play").disabled=!match;
    $("simulate").disabled=!match;
    if(match){
      const userIsHome=match.home===club[0];
      $("myshort").textContent=userIsHome?match.home:match.away;
      $("opponent").textContent=userIsHome?match.away:match.home;
    }
  }
  function renderTableV3(){
    if(!season)return;
    const rows=sortedTable(season.table);
    $("sub").classList.remove("hidden");
    $("sub").innerHTML="<b>Таблица · "+season.league+" 2026/27</b>"+
      rows.map((t,i)=>"<div class='player'><span>"+(i+1)+". "+t.name+"<br><small class='muted'>И "+t.played+" · В "+t.w+" · Н "+t.d+" · П "+t.l+" · М "+t.gf+":"+t.ga+"</small></span><b>"+t.pts+" оч.</b></div>").join("");
  }
  function calendarMarkup(league,roundNo){
    const schedule=buildSchedule(teamsByLeague[league]);
    const existing=season&&season.league===league?season.schedule:null;
    const rounds=existing||schedule;
    const n=rounds.length;
    const safeRound=Math.max(1,Math.min(n,roundNo||1));
    const games=rounds[safeRound-1]||[];
    const opts=Object.keys(teamsByLeague).map(l=>"<option value='"+l+"' "+(l===league?"selected":"")+">"+l+"</option>").join("");
    let out="<b>Полный календарь · "+league+" · сезон 2026/27</b>"+
      "<div class='muted'>"+teamsByLeague[league].length+" команд · "+n+" туров · "+games.length+" матчей в туре</div>"+
      "<div style='display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0'>"+
      "<select id='v3League' style='padding:10px;border-radius:8px;background:#263c46;color:white;border:1px solid #52646b'>"+opts+"</select>"+
      "<select id='v3Round' style='padding:10px;border-radius:8px;background:#263c46;color:white;border:1px solid #52646b'>"+
      Array.from({length:n},(_,i)=>"<option value='"+(i+1)+"' "+(i+1===safeRound?"selected":"")+">Тур "+(i+1)+"</option>").join("")+
      "</select></div>"+
      "<div class='muted'>В первом круге все играют друг с другом дома/в гостях; во втором круге поля меняются.</div>";
    out+=games.map(m=>{
      const playedMatch=!!m.played;
      const score=playedMatch?(m.homeGoals+" : "+m.awayGoals):"—";
      const isUser=club&&m&&(m.home===club[0]||m.away===club[0]);
      return "<div class='player' style='"+(isUser?"border:1px solid #58c58a;":"")+"'><span>"+m.home+" — "+m.away+"</span><b>"+score+"</b></div>";
    }).join("");
    out+="<div class='muted'>Календарь сформирован по круговой системе. Порядок туров в игре — игровой, не копия официальных дат тура за туром.</div>";
    return out;
  }
  function renderCalendarV3(league,roundNo){
    selectedCalendarLeague=league||selectedCalendarLeague||(club?club[2]:"La Liga");
    selectedCalendarRound=roundNo||selectedCalendarRound||(season?round:1);
    $("sub").classList.remove("hidden");
    $("sub").innerHTML=calendarMarkup(selectedCalendarLeague,selectedCalendarRound);
    $("v3League").onchange=()=>{selectedCalendarLeague=$("v3League").value;selectedCalendarRound=1;renderCalendarV3(selectedCalendarLeague,1);};
    $("v3Round").onchange=()=>{selectedCalendarRound=Number($("v3Round").value);renderCalendarV3(selectedCalendarLeague,selectedCalendarRound);};
  }
  function simulateRound(userScore){
    if(!season||round>season.schedule.length)return null;
    const games=season.schedule[round-1];
    const userMatch=currentFixture();
    for(const match of games){
      if(match.played)continue;
      let hg,ag;
      if(match===userMatch&&userScore){hg=userScore[0];ag=userScore[1];}
      else [hg,ag]=aiScore(match.home,match.away);
      match.played=true;match.homeGoals=hg;match.awayGoals=ag;
      applyResult(season.table,match.home,match.away,hg,ag);
    }
    return userMatch;
  }
  function updateResultScreen(){
    const match=season.schedule[round-1];
    const own=match.find(m=>m.home===club[0]||m.away===club[0]);
    if(!own)return;
    const userGoals=own.home===club[0]?own.homeGoals:own.awayGoals;
    const oppGoals=own.home===club[0]?own.awayGoals:own.homeGoals;
    $("final").textContent=userGoals+" : "+oppGoals;
    $("resulttext").textContent=userGoals>oppGoals?"ПОБЕДА!":userGoals===oppGoals?"НИЧЬЯ":"ПОРАЖЕНИЕ";
  }
  function finishV3(){
    if(over||!season)return;
    over=true;clearInterval(timer);cancelAnimationFrame(raf);
    const fixture=currentFixture();if(!fixture)return;
    const homeScore=fixture.home===club[0]?hs:as;
    const awayScore=fixture.home===club[0]?as:hs;
    simulateRound([homeScore,awayScore]);
    played[round-1]=homeScore+":"+awayScore;
    round++;points=season.table[club[0]].pts;budget+=3;
    season.round=round;season.played=played;
    saveSeason();updateCareerUI();
    // Score shown is always from the manager's club's perspective.
    const userGoals=fixture.home===club[0]?homeScore:awayScore;
    const oppGoals=fixture.home===club[0]?awayScore:homeScore;
    $("final").textContent=userGoals+" : "+oppGoals;
    $("resulttext").textContent=userGoals>oppGoals?"ПОБЕДА!":userGoals===oppGoals?"НИЧЬЯ":"ПОРАЖЕНИЕ";
    show("result");
  }
  function startV3(){
    const fixture=currentFixture();
    if(!fixture)return;
    hs=as=secs=0;over=false;player={x:250,y:235};ball={x:360,y:235,vx:0,vy:0};keys={};
    $("matchteams").textContent=fixture.home+" vs "+fixture.away;
    $("score").textContent="0 : 0";$("clock").textContent="00:00";
    $("info").textContent="Тур "+round+" · "+season.league;
    show("match");draw();loop();
    timer=setInterval(()=>{secs+=3;$("clock").textContent=String(Math.floor(secs/60)).padStart(2,"0")+":"+String(secs%60).padStart(2,"0");if(secs>=90)finishV3();},1000);
  }
  function simulateV3(){
    const fixture=currentFixture();if(!fixture)return;
    const [h,a]=aiScore(fixture.home,fixture.away);
    // Existing result screen and score are manager-centric.
    hs=fixture.home===club[0]?h:a;as=fixture.home===club[0]?a:h;
    finishV3();
  }
  const baseSave=save;
  const baseEnter=enter;
  enter=function(c){
    club=c;players=c[5].map(p=>({name:p[0],rating:p[1],pos:p[2]}));
    round=1;points=0;budget=c[4];played=[];opponents=teamsByLeague[c[2]].filter(n=>n!==c[0]);
    season=newSeason(c);localStorage.removeItem(stateKey(c[0]));
    updateCareerUI();saveSeason();$("sub").classList.add("hidden");show("career");
  };
  const baseRender=render;
  render=function(){
    if(!club){baseRender();return;}
    if(!season)loadSeason(club);
    updateCareerUI();
  };
  save=function(){baseSave();saveSeason();};
  $("table").onclick=renderTableV3;
  $("calendar").onclick=()=>renderCalendarV3(club?club[2]:"La Liga",club?round:1);
  $("play").onclick=startV3;
  $("simulate").onclick=simulateV3;
  $("end").onclick=finishV3;
  if(club){loadSeason(club);updateCareerUI();}
})();
