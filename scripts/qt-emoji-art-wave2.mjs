// Original vector shapes for the legacy marks and the crew. Coordinates share
// the same 128-unit artboard and backing palette contract as wave one.
export function waveTwo({P,E,spark,stare,ink,pearl,sky,gold,pink,lime}){
 const fill="url(#mask)",rim="url(#rim)",pit="#24142b";
 const edge=(d,w=7)=>P(d,fill,ink,w);
 const shine=(d,w=3.7)=>P(d,"none",rim,w);
 const line=(d,c=ink,w=4)=>P(d,"none",c,w);
 const dot=(x,y)=>E(x,y,5.5,5.5,pearl);
 const heart=(x=0,y=0)=>`<g transform="translate(${x} ${y})">${P("M63 108C49 98 18 77 14 54C9 31 24 20 40 20Q56 20 63 35Q73 20 89 20C106 20 120 32 114 55C109 77 78 98 63 108Z",fill,ink,7)}</g>`;
 const batBody=edge("M16 28Q36 70 51 52L55 38L63 47L73 36L77 53Q94 70 112 28L122 86Q112 78 102 98Q87 84 76 108L64 97L51 108Q40 84 26 98Q16 77 6 86Z");
 const ghost=edge("M18 102V56C18 28 36 14 64 14C91 14 109 31 109 55V102Q99 113 87 101Q76 92 65 106Q51 115 40 102Q27 94 18 102Z");
 const mouse=edge("M29 54C11 54 5 34 14 21Q29 2 47 21L51 38Q65 32 76 38L81 20Q100 1 115 22Q127 43 105 53Q112 66 107 84Q95 109 64 110Q34 109 21 86Q15 68 29 54Z");
 const hood=edge("M11 87Q18 52 31 34Q49 12 67 10Q98 14 111 56L118 89Q100 109 65 113Q26 110 11 87Z");
 return {
 "glitch-gremlin":{palette:["#d3b6ff","#875bda","#2e1c63","#f0ddff"],
  shape:edge("M12 45L31 44L22 20L42 16L55 34H78L90 16L110 21L101 45L116 48V69L108 69V86L94 86V104L75 104L75 112H49V104H27V90H16V70L10 69Z"),
  detail:shine("M20 49L43 49M31 22L43 24L50 39M78 39H96M93 90L79 92")
   +P("M31 57H54V70H31ZM75 57H98V70H75Z",pit)+P("M34 59H51V66H34ZM77 59H94V66H77Z",lime)
   +P("M47 81H80V94H71V90H58V94H47Z",pit)+P("M52 82H76V87H52Z",pearl),
  accents:P("M6 50H17V56H6ZM111 77H124V84H111ZM97 28H120V33H97Z",sky,ink,2)
 },
 "midnight-bat":{palette:["#b898ed","#6355aa","#2d235c","#dbc8ff"],shape:batBody,
  detail:shine("M16 43Q35 70 50 64M78 65Q97 71 113 43M56 68Q55 84 63 91")
   +line("M27 67L26 89M38 71L47 90M99 67L101 89M88 72L80 90","#bba3f4",3)
   +E(57,70,4,5,lime)+E(71,70,4,5,lime)+P("M58 83H70L66 89L62 87Z",pearl),
  accents:spark(64,23,gold)
 },
 "chaos-dice":{palette:["#d6b6ff","#7050aa","#30234e","#e9d8ff"],
  shape:edge("M20 38L60 10L107 24L119 67L94 111L42 113L12 80Z"),
  detail:P("M20 38L60 10L107 24L72 52Z","#c998d9",ink,4)
   +P("M20 38L72 52L79 92L42 113L12 80Z","#836ab6",ink,4)
   +P("M72 52L107 24L119 67L94 111L79 92Z","#51437d",ink,4)
   +dot(61,30)+dot(38,64)+dot(60,76)+dot(34,89)+dot(57,96)+dot(103,56)+dot(92,74)+dot(91,94),
  accents:spark(109,105,gold)
 },
 "cinder-crown":{palette:["#ffe7aa","#dc8948","#873550","#fff2b7"],
  shape:edge("M14 36L40 54L64 19L87 53L114 36L105 92Q66 119 24 92Z"),
  detail:shine("M22 47L41 66L64 30L86 65L105 47M31 88Q64 103 99 88",4.7)
   +P("M64 58L75 76L64 88L53 76Z","#f47e90",ink,3.5)+E(37,78,3,3,pearl)+E(91,78,3,3,pearl),
  accents:spark(64,12,gold)
 },
 "venom-rose":{palette:["#ff9bb6","#bb477a","#521e46","#ffcee1"],
  shape:P("M67 59Q68 90 43 115M63 84Q29 86 22 68Q45 62 64 78M63 94Q94 95 105 77Q85 67 68 86","none",ink,12)
   +P("M67 62Q66 92 45 112","none","#7cd2a0",5)
   +P("M64 79Q34 85 23 68Q43 65 64 79ZM68 85Q92 70 103 77Q94 92 68 85Z","#4aae87",ink,4)
   +edge("M25 47Q18 24 38 18Q51 7 64 23Q79 10 92 19Q111 32 102 51Q91 81 63 80Q37 77 25 47Z"),
  detail:shine("M29 34Q39 21 54 31M44 52Q59 37 79 42Q85 44 82 53Q76 63 64 59M64 33Q80 25 92 32")
   +line("M38 39Q47 67 60 69Q85 72 94 50",pit,4),
  accents:spark(104,99,lime)
 },
 "scream-bean":{palette:["#d9c7f9","#9466cf","#42245e","#eddbff"],
  shape:edge("M31 51C23 28 42 13 62 15C89 14 98 29 104 51C111 77 101 103 74 113C52 121 26 107 20 88Q18 70 31 51Z"),
  detail:shine("M34 48Q40 24 62 23M24 82Q30 102 53 108")
   +stare(46,58,8,10,sky)+stare(76,53,10,12,sky)
   +E(64,87,17,19,pit)+E(65,96,8,5,pink)+P("M51 79Q64 75 76 80L72 85H54Z",pearl),
  accents:line("M104 35L118 27M109 47L121 45",gold,5)
 },
 "molten-halo":{palette:["#fff1a8","#ed8746","#a03854","#fffad4"],
  shape:P("M17 55C17 35 38 22 64 22C91 22 112 36 112 55C112 75 91 88 64 88C38 88 17 76 17 55Z M34 55C34 63 48 72 64 72C81 72 95 63 95 55C95 46 81 38 64 38C48 38 34 46 34 55Z",fill,ink,6).replace("<path ","<path fill-rule=\"evenodd\" ")
   +P("M23 68Q29 81 28 95Q28 102 34 103Q41 102 39 91L37 78M86 81Q88 95 85 103Q90 111 96 103Q100 94 98 76",fill,ink,4),
  detail:shine("M25 49Q36 30 62 29Q91 29 104 48M30 70Q44 79 65 80",4.8),
  accents:spark(109,88,gold)+E(25,111,3,4,pink)
 },
 "broken-halo":{palette:["#c7dcff","#776fb8","#373a72","#eef5ff"],
  shape:edge("M54 21C29 24 15 37 15 54C15 76 36 88 61 90L64 73C44 72 32 64 32 55C32 47 43 40 59 38L66 25ZM77 22L70 39C85 41 95 47 95 55C95 64 83 72 73 73L69 90C95 88 113 74 113 55C113 38 98 25 77 22Z"),
  detail:shine("M24 52Q29 35 52 29M80 30Q100 34 105 51M80 79Q94 76 103 65",4.1),
  accents:P("M53 95L60 101L49 113L45 103ZM70 91L76 103L71 112L65 100Z",sky,ink,2.7)+spark(108,95,pink)
 },
 "night-bite":{palette:["#efe5f6","#997aae","#372548","#fff1ff"],
  shape:edge("M14 57Q20 33 40 40Q53 19 64 38Q75 19 88 40Q108 33 114 57Q100 95 64 103Q28 95 14 57Z"),
  detail:shine("M22 55Q32 44 47 47M82 47Q96 44 105 54")
   +P("M24 62Q65 57 105 62Q96 84 65 89Q37 85 24 62Z",pit,ink,4)
   +P("M31 64L50 63L49 81L41 74ZM81 63L100 64L88 77L81 82Z",pearl)
   +P("M48 78Q65 72 82 79Q66 90 48 78Z",pink),
  accents:spark(102,95,gold)
 },
 "little-menace":{palette:["#c5a7ed","#7151a3","#37254a","#eed9ff"],
  shape:edge("M13 38L34 40L32 14L53 35H76L96 14L96 40L115 38L107 76Q104 102 65 113Q27 103 22 77Z"),
  detail:shine("M22 46L38 46L37 26M82 39L93 26L92 45M34 80Q44 99 63 104")
   +P("M31 61Q40 44 59 59Q56 72 42 72ZM71 59Q90 44 99 61L88 72Q75 72 71 59Z",lime,ink,4)
   +line("M48 60L49 67M83 60L82 68",ink,3)
   +P("M47 83Q66 89 85 76Q77 99 61 97Z",pit,ink,3)+P("M59 86L81 80L71 92Z",pearl),
  accents:spark(108,94,pink)
 },
 "lovebite":{palette:["#ff9ab9","#bc437e","#4c1f50","#ffbfe1"],shape:heart(),
  detail:shine("M21 47Q21 28 41 28Q52 29 59 38M72 36Q88 22 101 34")
   +P("M33 57Q64 62 97 55Q89 78 64 84Q45 79 33 57Z",pit,ink,3.3)
   +P("M39 61L54 62L47 76ZM76 61L90 58L83 74Z",pearl),
  accents:spark(103,92,pink)+spark(21,81,gold)
 },
 ghost:{palette:["#c0f5ee","#7dadd8","#60568d","#e7fffa"],shape:ghost,
  detail:shine("M27 54Q30 29 58 22M69 22Q93 25 100 48")
   +E(45,58,8,11,pit)+E(80,57,8,10,pit)+E(65,77,8,10,pit)
   +E(36,72,6,3,pink)+E(90,73,6,3,pink),
  accents:P("M12 78H28V84H12ZM102 43H120V50H102Z",sky,ink,2)+spark(105,92,pink)
 },
 sparkbomb:{palette:["#d4c0fa","#715da9","#332753","#e5dbff"],
  shape:edge("M54 34L54 22L79 19L85 34C108 43 119 65 109 87C101 108 79 118 60 114C35 112 17 95 17 72Q17 44 54 34Z"),
  detail:shine("M29 66Q38 44 58 42M29 80Q35 98 55 104")
   +P("M63 48L79 50L72 65L86 65L59 94L65 73L52 73Z",gold,ink,4)
   +line("M76 21Q83 10 96 16",gold,5),
  accents:spark(108,17,gold)+E(116,31,3,3,pink)
 },
 chaoscoffee:{palette:["#d9b5ef","#9568ac","#51395f","#f4dcf5"],
  shape:edge("M16 48Q17 36 31 37H89Q99 34 108 38Q122 43 117 60Q114 74 95 78L91 92Q83 110 57 111Q31 110 23 93Z"),
  detail:P("M94 49Q106 45 106 53Q108 63 97 65Z",pit)+E(58,48,35,11,pit)
   +line("M30 48Q48 55 65 51","#e3ae82",3.5)+shine("M27 60L35 89Q42 100 54 102")
   +P("M60 62L53 76H65L60 92L78 71H66L71 62Z",gold,ink,2.5),
  accents:line("M44 31Q32 23 44 14M64 30Q53 21 66 11M84 30Q75 23 84 16",pink,4.3)
 },
 minion:{palette:["#f2b9d4","#ac6ea3","#523151","#ffe0e8"],shape:mouse,
  detail:E(27,31,10,13,"#e98cab")+E(101,31,10,13,"#e98cab")
   +shine("M28 72Q32 50 55 43M75 43Q97 51 102 70")
   +E(64,88,32,15,"#ffcadd")+stare(44,68,8,9,lime)+stare(83,68,8,9,lime)
   +P("M56 80Q64 75 72 80L64 89Z",pit)+line("M64 88Q59 96 51 91M64 88Q69 96 77 91",pit,3)
   +line("M36 90L24 87M92 90L103 87",pearl,3),
  accents:P("M76 35Q85 20 98 25L96 44Q83 43 76 35ZM76 35Q67 21 55 26L57 44Q69 43 76 35Z",pink,ink,3)+E(76,35,4,4,gold)
 },
 tinyvillain:{palette:["#a7c5d0","#556c99","#251d4e","#d9e8ed"],shape:hood,
  detail:shine("M22 79Q34 34 65 20M72 22Q97 34 106 74")
   +P("M32 70Q41 40 64 39Q87 39 97 70Q93 97 64 101Q35 97 32 70Z",pit,ink,5)
   +P("M43 61L59 67L53 74Q45 76 43 61ZM85 61L69 67L75 74Q83 76 85 61Z",lime)
   +P("M51 86Q65 93 78 80L72 94Q61 98 51 86Z",pearl),
  accents:P("M63 31L70 26L68 35L75 38L66 39L63 47L60 39L51 37L59 33L58 25Z",gold,ink,2.8)
 }
 };
}

// Stickers use the same authored pieces but get a separate, larger gesture
// or prop. These are full sticker compositions, not enlarged emoji files.
export function stickerScenes({P,E,spark,ink,pearl,sky,gold,pink,lime,art,drawLayers}){
 const line=(d,c=ink,w=4)=>P(d,"none",c,w);
 const anchor=(x,y,w,h=w)=>({x:x/128,y:y/128,w:w/128,h:h/128});
 const layer=(z,kind,body,a)=>({z,kind,body,anchor:a});
 const hero=(id,x,y,w,override)=>layer(1,"character",drawLayers(override||art[id]),anchor(x,y,w));
 const ground=(cx,cy,rx)=>E(cx,cy,rx,6,"#231533");
 const heart=P("M64 116C47 102 25 89 25 71Q24 54 40 53Q53 52 64 65Q75 51 89 53Q105 55 103 71C102 88 81 103 64 116Z",pink,ink,5)
  +line("M33 71Q34 62 42 62Q49 61 55 67",pearl,3.7);
 return {
 "sticker-imp-party":{palette:art.cackle.palette,scene:[
  layer(0,"setting",ground(62,113,42)+spark(17,35,pink)+spark(109,43,sky)+line("M14 67L7 73M114 68L121 63M99 15L105 8",gold,4)),
  hero("cackle",12,22,104),
  layer(2,"gesture",P("M49 49L67 8L84 52Z","#f49a81",ink,5)+line("M56 41L78 39M60 30L74 28","#fff2b9",4)+E(67,9,5.5,5.5,pink))
 ]},
 "sticker-minion-hug":{palette:art.minion.palette,scene:[
  layer(0,"setting",ground(64,117,46)+spark(19,56,gold)+spark(111,45,sky)),
  hero("minion",13,0,102),
  layer(2,"gesture",heart+P("M20 86Q21 76 35 75L41 85Q33 97 22 94ZM108 86Q107 76 93 75L87 85Q95 97 106 94Z","url(#mask)",ink,4.5))
 ]},
 "sticker-villain-plan":{palette:art.tinyvillain.palette,scene:[
  layer(0,"setting",ground(65,120,42)+spark(103,28,gold)+spark(23,43,sky)),
  hero("tinyvillain",19,0,91),
  layer(2,"gesture",P("M20 77L103 76L115 111L12 111Z","#3c596f",ink,5)
   +P("M29 77H98L103 101H24Z","#b4ecf0",ink,4)
   +line("M36 84H48L56 91H73L83 84H94M36 93H47M82 93H94","#315f7a",2.9)
   +P("M19 86Q26 76 36 83L32 93H21ZM107 86Q100 76 90 83L94 93H106Z","url(#rim)",ink,3.4))
 ]},
 "sticker-ghost-nope":{palette:art.ghost.palette,scene:[
  layer(0,"setting",ground(65,115,44)+spark(101,27,sky)+line("M11 41L22 48M13 54L23 59",pink,4)),
  hero("ghost",26,8,92),
  layer(2,"gesture",P("M17 66L25 58Q29 57 31 63L28 76L32 55Q39 48 42 56L40 75L45 57Q51 52 53 58L51 83L54 72Q58 68 62 73Q63 78 58 94Q49 110 37 105Q26 101 21 93L13 76Q12 69 17 66Z",pearl,ink,4)
   +line("M25 83Q32 78 39 85M51 87Q46 90 46 96","#8271a1",2.7))
 ]},
 "sticker-skull-sleep":{palette:art["grinning-skull"].palette,scene:[
  layer(0,"setting",ground(64,113,46)+P("M21 65Q13 80 18 100Q37 113 64 104Q99 111 112 94L110 69Q63 60 21 65Z","#756bbb",ink,5)
   +line("M24 86Q39 91 50 89M85 92L101 88","#d4c7fc",3)),
  hero("grinning-skull",15,14,96,{...art["grinning-skull"],
   detail:line("M28 42Q40 26 61 24","#fff4dc",4.5)+line("M34 59Q44 68 54 61M74 61Q83 68 94 59",ink,5)
    +P("M63 71L69 81H57Z",ink)+line("M52 94H77M58 96V103M69 96V103",ink,3),accents:""}),
  layer(2,"gesture",P("M107 11Q98 27 111 38Q95 39 91 26Q88 17 107 11Z",gold,ink,3)+spark(117,43,sky))
 ]},
 "sticker-cinder-love":{palette:art["reborn-ashes"].palette,scene:[
  layer(0,"setting",ground(63,116,44)+spark(21,42,gold)+spark(103,44,sky)),
  hero("reborn-ashes",13,-0,102),
  layer(2,"gesture",heart+P("M66 67L56 81H66L61 97L81 78H70L75 68Z",gold,ink,3)
   +P("M20 85Q24 77 34 80L41 91Q38 99 27 94ZM109 85Q105 77 95 80L88 91Q91 99 102 94Z","url(#rim)",ink,4))
 ]}
 };
}
