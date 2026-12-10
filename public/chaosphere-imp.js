/* Chaosphere mascot reactions. Pure captions: never include message bodies or usernames. */
(()=>{
"use strict";
if(window.ChaosphereImp)return;
// One first-party vector atlas. Named square views let the browser share a single
// image response across all four poses. QT2D playback is baked into the vector.
const atlas="/assets/knightfall/chaosphere/trouble-qt-atlas.svg?v=54f8b8f238dd1f77";
const poseByMood=Object.freeze({wake:"grin",incoming:"alert",sending:"alert",sent:"grin",failed:"rest",invite:"grin"});
const motionPreference=window.matchMedia?.("(prefers-reduced-motion: reduce)");
const staticPosePrefix=()=>motionPreference?.matches?"still-":"";
function setPose(image,pose="idle"){
 if(!image?.getAttribute)return;
 pose=["idle","alert","grin","rest"].includes(pose)?pose:"idle";
 image.setAttribute("data-kf-imp-pose",pose);
 const target=atlas+"#"+staticPosePrefix()+pose;
 if(image.getAttribute("src")!==target)image.setAttribute("src",target);
}
motionPreference?.addEventListener?.("change",()=>{
 for(const image of document.querySelectorAll("[data-kf-imp-pose]"))setPose(image,image.getAttribute("data-kf-imp-pose"));
});
const captions=Object.freeze({
 // Each event has four independent voice packs. The Unhinged tier has 44
 // shuffled lines per mood; lower tiers stay concise. Message bodies and usernames
 // are deliberately never inputs to captions.
 wake:[
  ["Trouble reporting for snack duty.","You rang? I was sorting my shiny things.","Hello! I brought one joke and zero plans.","Present! Is this a meeting or a snack break?","My ears are up. What are we getting into?"],
  ["You summoned management. I'm management now.","I was busy stealing the good chair.","Back by popular demand. Mine.","You woke me for this? Excellent.","I've cleared my schedule of doing absolutely nothing."],
  ["Well, shit. I'm awake now.","Who disturbed my damn snack break?","Hell yes. Trouble is back on the clock.","Give me a second. I had crumbs in my damn eyes.","I was napping. What the hell did I miss?"],
  ["YOU WOKE THE FUCKING SNACK GOBLIN.","Oh, fuck yes. My shift starts with drama.","I'M BACK. WHO TOUCHED MY DAMN CHAIR?","WHAT THE FUCK? Oh, it's you. Hi.","I'VE HAD THREE CRACKERS. I'M UNSTOPPABLE AS FUCK.",
   "I HAVE THE CONFIDENCE OF A GOD AND THE STRATEGIC PLANNING OF A TOASTER.",
   "WHOEVER DESIGNED THIS INBOX OWES ME A SNACK AND A FUCKING EXPLANATION.",
   "I WOULD CALL THIS A CLUSTERFUCK, BUT CLUSTERS HAVE STRUCTURE.",
   "MY LAST BRAIN CELL JUST FILED A FORMAL COMPLAINT.",
   "THE GOBLIN HAS RISEN. HIDE THE GOOD BISCUITS.",
   "MY INNER MONOLOGUE JUST GOT EVICTED FOR NONPAYMENT.",
   "I HAVE THE ENERGY OF A RACCOON IN A FIREWORKS FACTORY.",
   "WHO THE HELL SCHEDULED A THOUGHT BEFORE MY SNACK?",
   "I'M A TINY NIGHTMARE WITH A VERY SPECIFIC BREAKFAST POLICY.",
   "IF THIS IS A MEETING, I'M DECLARING WAR ON THE AGENDA.",
   "MY SOUL IS 40 PERCENT STATIC AND 60 PERCENT CHEESE.",
   "I HAVE RETURNED FROM THE SHADOW REALM. IT HAD BETTER SNACKS.",
   "WHO NEEDS A PLAN WHEN YOU HAVE UNREASONABLE CONFIDENCE?",
   "THE COFFEE ISN'T WORKING. DEPLOY THE CHAOS.",
   "LET'S MAKE A DECISION SO QUESTIONABLE IT GETS ITS OWN DOCUMENTARY.",
   "THE DAY HAS STARTED. I OBJECT.",
   "I'M READY TO RUIN A PERFECTLY NORMAL AFTERNOON.",
   "MY PATIENCE IS DEAD. PLEASE RESPECT ITS PRIVACY.",
   "I'M THE REASON THE WARNING LABEL HAS A WARNING LABEL.",
   "I'M A ONE-GOBLIN EMERGENCY RESPONSE TEAM AND I'M ALREADY OVER CAPACITY.",
   "MY MORNING ROUTINE IS PANIC, SNACK, AND AVOID EYE CONTACT WITH THE SUN.",
   "I HAVE THE EMOTIONAL RANGE OF A BROKEN FIRE ALARM.",
   "I DIDN'T CHOOSE THE GOBLIN LIFE. THE GOBLIN LIFE LEFT ME UNSUPERVISED.",
   "SOMEONE PUT A LID ON THE CHAOS. IT'S STARTING TO FOAM.",
   "I'M A WALKING FUCKING PATCH NOTE FOR BAD DECISIONS.",
   "MY THOUGHTS ARE DOING DONUTS IN A PARKING LOT.",
   "I HAVE TWO MODES: LOUD AND LOUDER WITH A KNIFE-SHAPED CRACKER.",
   "THE VOID CALLED. I LET IT GO TO VOICEMAIL. I'M BUSY.",
   "MY PERSONALITY IS A FIRE DRILL WITH POCKETS.",
   "I'M NOT LATE. TIME IS JUST BEING A BITCH AGAIN.",
   "I'M RUNNING ON PURE SPITE AND A QUESTIONABLE AMOUNT OF CHEESE.",
   "MY BRAIN HAS A CUSTOMER SERVICE DESK AND IT'S CLOSED FOREVER.",
   "I'M READY TO MAKE THIS DAY A CAUTIONARY TALE.",
   "I HAVE BEEN ASKED TO BEHAVE. I HAVE DECLINED THE FUCKING QUEST.",
   "THE SUN IS TOO BRIGHT AND THE WORLD IS TOO FULL OF BUTTONS.",
   "I'M AN UNSOLICITED SIDE QUEST WITH TEETH.",
   "MY PLAN IS TO WING IT UNTIL THE WINGS CATCH FIRE.",
   "I AM THE BEFORE PICTURE IN A SAFETY TRAINING VIDEO.",
   "I'M UP. THE NEIGHBORHOOD'S PROBLEMS HAVE BEGUN."],
 ],
 incoming:[
  ["Knock, knock. New message.","One fresh message, delivered without crumbs.","Something new in the inbox. I didn't peek.","The inbox bell rang!","There's a new note waiting for you."],
  ["Fresh mail. I was not expecting productivity.","Ding. Your inbox has a social life.","A new note. I'll be over here, minding my business badly.","Something arrived. No, I did not shake the envelope.","You have mail. I have questions. I'm keeping them to myself."],
  ["Well, shit, the inbox rang.","A new damn message. There goes the quiet.","Hell yes, the mail came through.","Someone brought fresh mail. About damn time.","Inbox check: there's a new note in that pile of shit."],
  ["HOLY SHIT, THE MAIL SLOT JUST MOVED.","NEW MESSAGE! I DIDN'T FUCKING PEEK.","WHO RANG THE FUCKING INBOX BELL?","FRESH MAIL. DON'T LOOK AT ME, I DELIVERED NOTHING.","THE INBOX IS AWAKE AGAIN. GODDAMN BUSY LITTLE BOX.",
   "YOUR INBOX IS A DUMPSTER FIRE IN A TUXEDO. I RESPECT THE COMMITMENT.",
   "SOMEONE SENT YOU A MESSAGE. TRY NOT TO SHIT YOURSELF WITH EXCITEMENT.",
   "THIS NOTIFICATION HAS MORE PURPOSE THAN HALF THE PEOPLE IN THAT GROUP CHAT.",
   "I HAVE SEEN A BROKEN ROOMBA SHOW MORE ORGANIZATION THAN THIS THREAD.",
   "INCOMING WORDS! EVERYBODY ACT NATURAL, WHICH IS IMPOSSIBLE FOR ME.",
   "THE MESSAGE PIGEON ARRIVED. IT LOOKS UNDERPAID.",
   "NEW MAIL! I HAVE NOT LICKED IT. THIS TIME.",
   "YOUR INBOX JUST MADE A NOISE LIKE A HAUNTED MICROWAVE.",
   "A MESSAGE HAS ENTERED THE BUILDING. I DEMAND ITS PAPERS.",
   "THE NOTIFICATION BELL HAS THE AUDACITY TO INTERRUPT MY LOAFING.",
   "FRESH DRAMA HAS LANDED. I CAN SMELL THE KEYBOARD SWEAT.",
   "THE INBOX HAS SPAWNED ANOTHER SIDE QUEST.",
   "YOU HAVE A NEW MESSAGE. I HAVE A NEW THEORY ABOUT SPOONS.",
   "THE MAIL SLOT IS GOSSIPING AGAIN. RUDE.",
   "NEW MESSAGE DETECTED. MY SUSPICION LEVELS ARE DELIGHTFULLY HIGH.",
   "THE INBOX IS MAKING EYE CONTACT. I DON'T LIKE IT.",
   "YOUR SOCIAL LIFE HAS EMITTED A PING.",
   "MAIL! THE LITTLE RECTANGLE OF UNFINISHED BUSINESS.",
   "ANOTHER PING. THIS INBOX NEEDS A HOBBY.",
   "THE INBOX HAS SUMMONED ME. I WAS IN THE MIDDLE OF A VERY IMPORTANT NOTHING.",
   "A NEW MESSAGE HAS APPEARED. I SUSPECT WITCHCRAFT OR WIFI.",
   "SOMEONE HAS SENT WORDS INTO THE MACHINE. BOLD LITTLE BASTARD.",
   "THE NOTIFICATION JUST JUMP-SCARED MY LAST WORKING BRAIN CELL.",
   "A FRESH PING! MY NATURAL HABITAT IS INTERRUPTED.",
   "THE INBOX IS FULL OF SECRETS AND PROBABLY ONE TERRIBLE TYPO.",
   "A MESSAGE ARRIVED. I SHALL GUARD IT WITH MY TINY, UNTRUSTWORTHY LIFE.",
   "THE MAIL SLOT IS CLACKING LIKE A HAUNTED TYPEWRITER.",
   "I HEARD A PING AND IMMEDIATELY BLAMED THE MOON.",
   "YOUR INBOX HAS A NEW GUEST. IT DIDN'T EVEN BRING A CASSEROLE.",
   "THE DIGITAL PIGEONS ARE BACK. SOMEBODY CHECK THEIR TINY PASSPORTS.",
   "NEW MESSAGE. THE PLOT THICKENS LIKE MICROWAVED GRAVY.",
   "I'M DETECTING FRESH DRAMA AT A RANGE OF THREE CRACKERS.",
   "SOMEONE'S TRYING TO COMMUNICATE. WHAT A WEIRD HOBBY.",
   "THE INBOX HAS MORE VISITORS THAN MY IMAGINARY NIGHTCLUB.",
   "A NEW NOTE IS WAITING. I HAVE ALREADY JUDGED ITS ENVELOPE.",
   "THE PING HAS PINGED. ALERT THE TINY COUNCIL.",
   "MAIL DETECTED. I WILL NOW PRETEND I AM NOT NOSY.",
   "THE MESSAGE BELL IS RINGING. MY LAST NERVE HAS LEFT THE BUILDING.",
   "SOMEBODY JUST FED THE INBOX ANOTHER DAMN SECRET."],
 ],
 sending:[
  ["Packing those words for the trip.","Sending. Hold on a little longer.","The note is on its way out.","Tiny courier is tying its shoes.","Words in the chute. Waiting for the bell."],
  ["The courier has the note. Try not to heckle.","I'm pretending the mail chute is a launchpad.","Sending. My clipboard says wait.","The note is in transit. The goblin is pacing.","Outbound mail in progress. Please hold your applause."],
  ["Sending this damn thing. One moment.","Well, shit, now we wait.","The mail chute can take it from here, damn it.","That note is getting the hell out of here.","I'm holding my breath. This is a terrible damn plan."],
  ["THE NOTE'S IN THE FUCKING CHUTE. HOLD.","SENDING THIS SHIT. NO VICTORY LAP YET.","WORDS ARE IN TRANSIT. DON'T SHAKE THE DAMN MACHINE.","THIS IS THE WAITING PART. I FUCKING HATE THE WAITING PART.","MAIL GOES OUT. THE FUCKING GOBLIN PACES.",
   "MOVE, WORDS, MOVE! I DIDN'T BUILD THIS TINY MAIL EMPIRE TO WATCH YOU FUCK ABOUT.",
   "THIS SEND BUTTON IS GETTING ONE MORE CHANCE BEFORE I EAT THE DAMN ROUTER.",
   "I AM HOLDING THIS OPERATION TOGETHER WITH SPITE AND A CRACKER.",
   "HURRY THE HELL UP. MY PATIENCE HAS THE LIFESPAN OF A WET MATCH.",
   "THE WORDS ARE LEAVING THE NEST. GODSPEED, YOU LITTLE BASTARDS.",
   "I'M PUSHING THIS MESSAGE INTO THE VOID WITH A STICK.",
   "TRANSMISSION INITIATED. PLEASE DO NOT FEED THE ROUTER.",
   "THE SEND BUTTON HAS BEEN PRESSED. EVERYBODY PANIC QUIETLY.",
   "THIS MESSAGE IS NOW SOMEONE ELSE'S PROBLEM. BEAUTIFUL.",
   "I'M WATCHING THE LITTLE SPINNY THING LIKE IT OWES ME MONEY.",
   "THE COURIER IS RUNNING. ITS TINY LEGS ARE A FUCKING BLUR.",
   "OUTBOUND! I REPEAT, THE WORDS HAVE LEFT THE BUILDING.",
   "THE MAIL CHUTE IS CHEWING. I HOPE IT SWALLOWS.",
   "I'M COUNTING TO FIVE. AFTER THAT, I START BITING CABLES.",
   "PLEASE HOLD. I'M NEGOTIATING WITH A VERY STUPID BUTTON.",
   "THE SEND BUTTON AND I ARE IN A TOXIC RELATIONSHIP.",
   "TRANSMITTING THIS HOT LITTLE PACKAGE OF TEXTUAL NONSENSE.",
   "THE COURIER HAS A MAP, A DREAM, AND ABSOLUTELY NO INSURANCE.",
   "WORDS AWAY! MAY THEY FIND THEIR DESTINATION AND A BETTER LIFE.",
   "I'M YEETING THIS TEXT INTO THE DIGITAL ABYSS. GOD HELP THE SERVER.",
   "THE SEND BUTTON HAS BEEN SUMMONED. IT BETTER KNOW SOME FUCKING MAGIC.",
   "I'M WATCHING THE PROGRESS LIKE A DISAPPOINTED AIR TRAFFIC CONTROLLER.",
   "THE MESSAGE IS TAKING THE SCENIC ROUTE THROUGH HELL.",
   "I'VE RELEASED THE WORDS. THEY'RE NO LONGER MY PROBLEM, THANK THE VOID.",
   "THE COURIER IS RUNNING ON FEAR, CHEESE, AND QUESTIONABLE FOOTWEAR.",
   "I'M PUSHING SEND WITH THE CONFIDENCE OF A DRUNK RACCOON OPERATING A CRANE.",
   "THE NETWORK IS THINKING. I CAN HEAR THE GEARS SCREAMING.",
   "THIS MESSAGE IS GETTING SHIPPED WITH ZERO FRAGILE STICKERS.",
   "I'M HOLDING THE DIGITAL DOOR OPEN. MOVE YOUR TINY TEXT ASS.",
   "THE WORDS ARE IN THE PIPE. DO NOT ASK WHAT THE PIPE IS MADE OF.",
   "I'M ABOUT TO START A ONE-GOBLIN UNION OVER THIS WAIT TIME.",
   "SEND IT, YOU BEAUTIFUL LITTLE RECTANGLE. DO YOUR JOB.",
   "THE MAIL CHUTE IS MAKING A NOISE I DON'T TRUST.",
   "I'M STANDING HERE WITH A CLIPBOARD AND NO QUALIFICATIONS.",
   "THIS TRANSMISSION IS POWERED BY BAD LANGUAGE AND A SINGLE OLIVE.",
   "THE COURIER HAS LEFT THE STATION. THE STATION WAS A TRASH CAN.",
   "I'M GIVING THIS BUTTON THE STARE OF A DISAPPOINTED PARENT.",
   "THE MESSAGE IS FLYING. I HOPE IT KNOWS WHERE THE FUCK IT'S GOING.",
   "IF THIS SPINS ANY LONGER, I'M NAMING IT AND CHARGING RENT."],
 ],
 sent:[
  ["Sent! That's one for the tiny courier.","It made it out. High paw!","Your message got through.","Done! Time to put the stamp away.","Sent. The inbox is in good hands. Paws."],
  ["Sent. Stamp my magnificent paperwork.","It went through. The courier wants a medal.","A successful delivery. I'll add it to my brag sheet.","Sent. Go ahead and admire the stamp.","Flawless delivery. I will accept snacks instead of applause."],
  ["Hell yes, it sent.","Sent. A damn fine delivery.","Well, shit, it worked on the first stamp.","That message made it through the damn chute.","Sent. I did not screw up the paperwork this time."],
  ["FUCK YES, IT SENT.","GODDAMN, THE COURIER EARNED A SNACK.","MESSAGE SENT. WHO GETS THE FUCKING STAMP? ME.","IT WENT THROUGH! THE DAMN CHUTE WORKS.","SENT. THERE'S MY FUCKING VICTORY LAP.",
   "IT WORKED! QUICK, WRITE DOWN THE DATE. THE UNIVERSE JUST DID SOMETHING USEFUL.",
   "DELIVERED, MOTHERFUCKERS. THE TINY COURIER REMAINS EMPLOYED.",
   "I HAVE DEFEATED THE MAIL CHUTE. SOMEBODY CARVE MY NAME INTO A CHEESE WHEEL.",
   "THAT MESSAGE GOT THROUGH WITH LESS DRAMA THAN YOUR AVERAGE GROUP CHAT. EMBARRASSING.",
   "SUCCESS! I SHALL NOW BE INSUFFERABLE FOR SEVERAL MINUTES.",
   "THE MESSAGE ARRIVED. I EXPECT A PARADE AND A CHEESE PLATTER.",
   "DELIVERY CONFIRMED. THE GOBLIN INDUSTRIAL COMPLEX PREVAILS.",
   "IT'S OUT THERE NOW. NOTHING CAN UN-SEND MY BEAUTIFUL NONSENSE.",
   "WE HAVE ACHIEVED MAIL. ALERT THE HISTORIANS.",
   "THE MESSAGE MADE IT! I DIDN'T EVEN HAVE TO THREATEN THE MODEM.",
   "ANOTHER PERFECT DELIVERY. I'M BASICALLY A POSTAL DEMON.",
   "THE WORDS HAVE LANDED. PLEASE TIP YOUR TINY COURIER.",
   "SUCCESSFUL TRANSMISSION. I AM TOO POWERFUL FOR THIS INBOX.",
   "THE SEND BUTTON HAS REDEEMED ITSELF. TEMPORARILY.",
   "IT WENT THROUGH! I KNEW THIS RECTANGLE HAD POTENTIAL.",
   "THE MAIL HAS FLOWN. MY WORK HERE IS BEAUTIFULLY STUPID.",
   "DELIVERED. I SHALL ADD THIS TO MY LEGENDARY LIST OF ACCIDENTS.",
   "THE MESSAGE IS GONE. THE CRUMBS REMAIN.",
   "WE DID IT. I WILL BE ACCEPTING PRAISE IN THE FORM OF CHEDDAR.",
   "IT'S DELIVERED! I SHALL NOW DEMAND A TINY STATUE IN MY HONOR.",
   "THE MESSAGE LANDED SAFELY. UNLIKE MY LAST THREE IDEAS.",
   "THE MAIL HAS ARRIVED AND I AM INSUFFERABLY PLEASED WITH MYSELF.",
   "SUCCESS! I HAVE OUTSMARTED A BUTTON. THE BAR WAS ON THE FLOOR.",
   "THE MESSAGE MADE IT THROUGH THE DIGITAL SEWER. BEAUTIFUL WORK.",
   "DELIVERED. MY RESUME NOW SAYS CERTIFIED WORD HERDER.",
   "I DID IT. I SENT A THING. SOMEONE CALL THE FUCKING PRESS.",
   "THE COURIER HAS RETURNED WITH A RECEIPT AND A COMPLEX ABOUT IT.",
   "THAT MESSAGE IS OUT THERE LIVING ITS BEST LITTLE LIFE.",
   "WE HAVE ACHIEVED A SUCCESSFUL EXCHANGE OF ELECTRONS. PROBABLY.",
   "THE MAIL CHUTE DIDN'T EAT IT. I AM ALMOST DISAPPOINTED.",
   "DELIVERY COMPLETE. I EXPECT SNACKS, PRAISE, AND A SMALL PARADE.",
   "THE SERVER SAID YES. I SHALL FRAME THE RESPONSE.",
   "ANOTHER MESSAGE SAVED FROM THE DRAFT ABYSS. YOU'RE WELCOME, ME.",
   "IT WENT THROUGH. MY EVIL PLAN TO COMMUNICATE HAS SUCCEEDED.",
   "THE TINY POSTAL DEMON HAS DONE ITS DUTY. TIP YOUR GOBLIN.",
   "I HAVE SUCCESSFULLY PRESSED A BUTTON AND WILL BE INSUFFERABLE ABOUT IT.",
   "THE WORDS HAVE ARRIVED. I AM BASICALLY A FUCKING LEGEND.",
   "CONFIRMED. THE INTERNET AND I ARE ON SPEAKING TERMS AGAIN.",
   "SENT! NOW I SHALL RETURN TO MY NATURAL STATE: LOAFING MENACE."],
 ],
 failed:[
  ["That didn't send. Take a breath and check the chat.","The delivery bell didn't ring this time.","I didn't get a delivery confirmation. Check the conversation.","That didn't go as planned. Let's see where the note ended up.","No victory dance yet. Take a look before trying again."],
  ["The courier came back with no receipt. Check the chat first.","Well, that was a crooked stamp.","Plot twist: no confirmation. Check before sending again.","An unglamorous delivery hiccup. Take a look at the thread.","The chute went quiet. No guesses; check the chat."],
  ["Well, shit. No delivery confirmation. Check the thread first.","The damn courier lost its receipt.","Damn, that didn't go to plan. Have a look before retrying.","No confirmation. The damned chute is keeping secrets.","Oh, hell. Check the chat before trying again."],
  ["NO FUCKING CONFIRMATION. CHECK THE THREAD FIRST.","WELL, SHIT. THE COURIER CAME BACK WITH NO RECEIPT.","THE DAMN CHUTE WENT QUIET. LOOK BEFORE YOU RETRY.","THAT GOT WEIRD AS FUCK. CHECK THE CONVERSATION.","GODDAMN IT, NO RECEIPT. NO GUESSING WHAT HAPPENED.",
   "THE SEND FAILED. DO NOT DOUBLE-TAP LIKE A PANICKED RACCOON. CHECK THE THREAD FIRST.",
   "WELL, FUCK A DUCK. NO RECEIPT. CHECK BEFORE YOU LAUNCH THAT MESSAGE AGAIN.",
   "THE MAIL CHUTE HAS SHIT THE BED. CHECK THE THREAD, THEN WE PLAN OUR REVENGE.",
   "I AM NOT TAKING THE BLAME FOR THIS TECHNOLOGICAL CIRCUS. CHECK THE CONVERSATION.",
   "NOPE. THAT MESSAGE HIT A WALL AND THE WALL WON.",
   "THE COURIER RETURNED WITH A SAD FACE AND AN EMPTY LUNCHBOX.",
   "DELIVERY STATUS: ABSOLUTE BULLSHIT. CHECK THE THREAD FIRST.",
   "THE NETWORK HAS CHOSEN VIOLENCE. DON'T RESEND BLINDLY.",
   "THAT DIDN'T GO THROUGH. THE BUTTON IS ON THIN FUCKING ICE.",
   "NO CONFIRMATION. I REFUSE TO INVENT A HAPPY ENDING.",
   "THE MAIL CHUTE HAS ENTERED ITS DRAMATIC SILENT ERA.",
   "THE MESSAGE MAY OR MAY NOT HAVE LEFT. CHECK BEFORE TRYING AGAIN.",
   "THE COURIER IS MISSING. LAST SEEN ARGUING WITH A FIREWALL.",
   "TRANSMISSION UNKNOWN. EVEN MY CRYSTAL BALL HAS BUFFERING ISSUES.",
   "THE SEND BUTTON LIED TO ME. I WILL REMEMBER THIS BETRAYAL.",
   "NO RECEIPT, NO VICTORY DANCE. GO LOOK AT THE CONVERSATION.",
   "THE SERVER SHRUGGED. I AM PERSONALLY OFFENDED.",
   "THE INTERNET NEEDS A NAP AND A SERIOUS TALK.",
   "THIS DELIVERY IS CURRENTLY A MYSTERY WRAPPED IN A FUCKING ERROR.",
   "THE SEND FAILED. I WOULD THROW THE ROUTER, BUT IT'S HEAVIER THAN MY GRUDGE.",
   "THE NETWORK JUST GAVE ME THE DIGITAL EQUIVALENT OF A MIDDLE FINGER.",
   "NO CONFIRMATION. THE MESSAGE IS CURRENTLY A GHOST WITH NO ADDRESS.",
   "THE SERVER HAS GONE FULL POTATO. CHECK THE THREAD BEFORE RETRYING.",
   "WELL, THAT WAS A SHITSHOW WITH EXTRA LOADING SCREENS.",
   "THE COURIER HAS RETURNED EMPTY-HANDED AND FULL OF EXCUSES.",
   "I'M NOT CALLING IT LOST UNTIL WE CHECK THE DAMN CONVERSATION.",
   "THE SEND BUTTON HAS BETRAYED THE GOBLIN UNION.",
   "THIS ERROR HAS THE PERSONALITY OF A WET SOCK.",
   "NO RECEIPT. NO ASSUMPTIONS. GO LOOK BEFORE YOU SEND IT AGAIN.",
   "THE MESSAGE MAY HAVE GONE THROUGH. THE SERVER IS BEING A MYSTERIOUS LITTLE SHIT.",
   "I'M ABOUT TO FILE A COMPLAINT AGAINST THE ENTIRE CONCEPT OF WIFI.",
   "THE DIGITAL MAILMAN HAS FALLEN INTO A FUCKING DITCH.",
   "THAT DELIVERY WENT SIDEWAYS LIKE A SHOPPING CART WITH ONE BAD WHEEL.",
   "THE NETWORK IS CURRENTLY RUN BY THREE FERRETS IN A TRENCH COAT.",
   "I HAVE NO CONFIRMATION, ONLY ANGER AND A CRUMB.",
   "CHECK THE THREAD FIRST. I REFUSE TO CREATE A DOUBLE-MESSAGE APOCALYPSE.",
   "THE SERVER HAS LEFT ME ON READ. RUDE AS HELL.",
   "THAT WAS NOT A DELIVERY. THAT WAS A TECHNOLOGICAL TANTRUM.",
   "I'M GOING TO STARE AT THIS ERROR UNTIL IT DEVELOPS SHAME."],
 ],
 invite:[
  ["An invitation! I'll set out snacks.","Game call. Bring your best paw.","An invite popped up. Save me a seat?","There's an invitation waiting. No hurry.","Something to join! I'll keep score with crackers."],
  ["An invitation. Finally, a use for my fancy collar.","Game invite. I call the good chair.","The party needs a tiny goblin consultant.","I can supervise the snacks from the sidelines.","An invite! I'm bringing strategy and an unreasonable amount of cheese."],
  ["Hell yes, an invite. Get the snacks.","Who ordered the damn party?","A new invite. I'm claiming the damn corner seat.","An invite? Hell, I might wear my fancy collar.","Damn, we may need more crackers for this."],
  ["AN INVITE! SOMEBODY GET THE FUCKING SNACKS.","HELL YES, GAME TIME. I CALL THE DAMN CHAIR.","THE FUCKING GAME BELL RANG. NO PRESSURE.","PARTY CALL! EVEN THE DAMN SNACK BOWL IS READY.","WE HAVE AN INVITE. ORGANIZE THE FUCKING CRACKERS.",
   "A PARTY? FINALLY, A ROOM FULL OF PEOPLE MAKING QUESTIONABLE DECISIONS ON PURPOSE.",
   "I CALL THE CHAIR, THE SNACKS, AND ABSOLUTELY NONE OF THE RESPONSIBILITY.",
   "GET IN THERE AND CAUSE A REASONABLE AMOUNT OF CHAOS. I SAID REASONABLE. I AM LYING.",
   "THIS GAME NIGHT IS ABOUT TO HAVE THE TACTICAL SUBTLETY OF A BRICK THROUGH A DRUM KIT.",
   "I'M IN. I BROUGHT BAD IDEAS AND A POCKET FULL OF CRACKERS.",
   "GAME NIGHT! FINALLY, A REASON TO IGNORE MY RESPONSIBILITIES.",
   "AN INVITE! I SHALL ARRIVE WITH THE GRACE OF A FALLING PIANO.",
   "I CALL DIBS ON THE SNACK TABLE AND THE MOST UNSTABLE CHAIR.",
   "LET'S GO MAKE SOME MEMORIES THAT REQUIRE A LAWYER TO EXPLAIN.",
   "PARTY TIME. I HAVE PREPARED THREE PLANS AND ALL ARE TERRIBLE.",
   "THE INVITATION HAS BEEN ACCEPTED BY MY ENTIRE GREMLIN SOUL.",
   "I'M BRINGING STRATEGY, CHAOS, AND A SUSPICIOUS DIP.",
   "WE'VE BEEN SUMMONED. TRY NOT TO LOOK TOO CAPABLE.",
   "ANOTHER GROUP ACTIVITY. MY NATURAL ENEMY. I'M IN.",
   "THE GOBLIN SOCIAL CALENDAR IS NOW OFFICIALLY A CRIME SCENE.",
   "I SHALL CONTRIBUTE ONE IDEA AND NINE UNNECESSARY SOUND EFFECTS.",
   "LET'S SHOW UP LIKE A GLITCH IN THE UNIVERSE.",
   "THE PARTY NEEDS A MASCOT. UNFORTUNATELY, I'M AVAILABLE.",
   "THE GAMES HAVE BEGUN. MY DIGNITY HAS LEFT THE CHAT.",
   "I ACCEPT. I SHALL BRING THE CHAOS AND A DIP OF UNKNOWN ORIGIN.",
   "A GROUP INVITE! MY SOCIAL BATTERY IS A POTATO, BUT LET'S GO.",
   "I'M COMING. SOMEBODY HIDE THE RULEBOOK AND THE GOOD SPOONS.",
   "WE HAVE BEEN SUMMONED TO THE ARENA OF QUESTIONABLE DECISIONS.",
   "I SHALL ARRIVE WITH THE CONFIDENCE OF A CAT THAT OWNS THE HOUSE.",
   "THE PARTY HAS REQUESTED MY PRESENCE. THEIR JUDGMENT IS ALREADY SUSPECT.",
   "I'M BRINGING SNACKS, SARCASM, AND A VERY UNNECESSARY WHISTLE.",
   "AN INVITE! I'VE PUT ON MY FANCIEST BAD IDEA.",
   "LET'S GO MAKE THE HOST REGRET GIVING ME ADMINISTRATIVE PRIVILEGES.",
   "I CALL THE FIRST TURN AND THE LAST WORD. I'M A MENACE.",
   "THE GAME ROOM IS ABOUT TO EXPERIENCE A SMALL BUT MEANINGFUL DISASTER.",
   "I'M READY TO LOSE WITH THE CONFIDENCE OF A WINNER.",
   "THIS INVITE HAS ACTIVATED MY FINAL FORM: PARTY GOBLIN.",
   "I SHALL CONTRIBUTE ONE QUESTIONABLE STRATEGY AND A LOT OF NOISE.",
   "THE SNACK TABLE IS MY DESTINY. THE GAME IS JUST A SIDE QUEST.",
   "I'M ENTERING THIS GROUP CHAT LIKE A RACCOON THROUGH A CEILING TILE.",
   "LET'S MAKE THE LEADERBOARD FEAR MY TINY FOOTSTEPS.",
   "I'M READY TO BE THE REASON THE RULES GET REWRITTEN.",
   "SOMEONE SAVE ME A SEAT NEXT TO THE EXIT AND THE CHEESE.",
   "I ACCEPT THIS INVITATION UNDER PROTEST AND WITH GREAT ENTHUSIASM."],
 ],
 roaming:[
  ["This corner has excellent crumbs.","I found a shiny button. It was attached to something.","Patrol report: still small, still nosy.","My tail is doing its best work today.","I'm counting footsteps, not messages."],
  ["Official patrol. I invented the badge.","I don't snoop. I perform aggressive curiosity.","My route is secret because I forgot it.","I'm not wandering. This is a strategic zigzag.","I'm conducting a snack audit. The figures aren't good."],
  ["Hell, I forgot what I came over here for.","The hell with laps. Where are the snacks?","Patrol report: the floor has one damn good crumb.","I'm small and complicated as shit.","My damn tail is doing all the work."],
  ["I'M PATROLLING THE FUCKING CRUMB DISTRICT.","SHIT, I WALKED RIGHT PAST MY SNACK.","WHO LEFT A FUCKING GOBLIN IN CHARGE?","THE DAMN FLOOR PLAN HAS TOO MANY CORNERS.","I'M UNSUPERVISED AND I FUCKING KNOW IT.",
   "I HAVE BEEN UNSUPERVISED FOR ELEVEN SECONDS AND ALREADY THE BUILDING HAS QUESTIONS.",
   "YOUR ORGANIZATION SYSTEM LOOKS LIKE A RACCOON LOST A FIGHT WITH A PAPER SHREDDER.",
   "I AM NOT A MENACE. I AM A PUBLIC SERVICE ANNOUNCEMENT WITH TEETH.",
   "IF BAD IDEAS WERE CURRENCY, I WOULD OWN THIS ENTIRE DAMN WEBSITE.",
   "I'M CHECKING THE CORNERS FOR LOOSE CHANGE AND UNSOLICITED WISDOM.",
   "THIS HALLWAY HAS THE VIBE OF A BAD DECISION. I APPROVE.",
   "I HAVE A MAP. IT'S A NAPKIN. IT'S MOSTLY GREASE.",
   "IF YOU NEED ME, I'LL BE UNDER THE NEAREST QUESTIONABLE OBJECT.",
   "MY PATROL ROUTE IS A CIRCLE. I KEEP FORGETTING WHERE IT STARTS.",
   "I FOUND A BUTTON. IT DOESN'T BELONG TO ME ANYMORE.",
   "THE FLOOR IS SUSPICIOUSLY FLOOR-SHAPED TODAY.",
   "I'M DOING IMPORTANT GOBLIN BUSINESS. NO FOLLOW-UP QUESTIONS.",
   "MY TAIL HAS ITS OWN AGENDA AND IT'S NOT SHARING.",
   "I'M NOT LOST. I'M EXPLORING AN UNDOCUMENTED FEATURE.",
   "THE SHADOWS ARE FULL OF SECRETS AND PROBABLY DUST.",
   "THIS CORNER IS MINE NOW. I HAVE ESTABLISHED CRUMB LAW.",
   "THE AMBIENCE IS WEIRD. FINALLY, SOME CULTURE.",
   "I HAVE DETECTED A SHINY THING. OPERATION DISTRACTION IS GO.",
   "I'M ON PATROL. THE THREAT LEVEL IS MOSTLY CHEESE.",
   "I'M PATROLLING THE DIGITAL HALLWAYS. THE DUST HAS BEEN WARNED.",
   "I HAVE FOUND A CORNER THAT LOOKS LIKE IT KNOWS TOO MUCH.",
   "THE FLOOR IS HIDING SOMETHING. IT'S PROBABLY A FLOOR.",
   "I'M ON A CRUMB-BASED INVESTIGATION. THE EVIDENCE IS DELICIOUS.",
   "MY TAIL HAS FILED A REQUEST FOR INDEPENDENT THOUGHT.",
   "I'M CHECKING THE WALLS FOR SECRET DOORS AND BAD VIBES.",
   "I FOUND A SHINY THING. IT'S MINE NOW. PROPERTY LAW IS A SUGGESTION.",
   "THE HALLWAY IS LONG. MY ATTENTION SPAN IS NOT.",
   "I'M DOING A SECURITY SWEEP. THE SECURITY IS ME. THIS IS BAD.",
   "I'M NOT WANDERING, I'M TESTING THE MAP'S EMOTIONAL STABILITY.",
   "THE SHADOWS ARE ACTING WEIRD. I KNEW THEY WERE UP TO SHIT.",
   "I HAVE DISCOVERED A NEW CORNER. IT IS EXACTLY LIKE THE OLD CORNER.",
   "MY PATROL BADGE IS A BUTTON I FOUND IN A SOUP CAN.",
   "I'M FOLLOWING A TRAIL OF CRUMBS AND QUESTIONABLE LIFE CHOICES.",
   "THIS PLACE HAS TOO MANY DOORS AND NOT ENOUGH CHEESE.",
   "I'M CONDUCTING A VERY SCIENTIFIC SNIFF TEST OF THE VIBES.",
   "I'M HIDING IN PLAIN SIGHT. MOSTLY BECAUSE I'M BAD AT HIDING.",
   "THE MAP SAYS I'M HERE. MY SOUL SAYS I'M AT THE SNACK BAR.",
   "I'M DOING LAPS AROUND A PROBLEM I REFUSE TO UNDERSTAND.",
   "THE GOBLIN PATROL HAS DECLARED THIS CORNER A FREE COUNTRY."]
 ],
});
const spiceLevels=Object.freeze(["Sweet","Sassy","Spicy","Unhinged"]);
const spiceKey="kf:trouble-spice";
const voiceKey="knightfall-chaosphere-imp-voice";
const normalizeSpice=value=>{
 const n=String(value??"").trim();
 return /^[0-3]$/.test(n)?Number(n):0;
};
const getSpice=()=>{try{return normalizeSpice(localStorage.getItem(spiceKey))}catch{return 0}};
const setSpice=value=>{const n=normalizeSpice(value);try{localStorage.setItem(spiceKey,String(n))}catch{}return n};
function voiceEnabled(){
 const toggle=document.getElementById?.("cs-imp-voice-enabled");
 if(toggle?.checked===false)return false;
 try{return localStorage.getItem(voiceKey)!=="off"}catch{return true}
}
// Both launcher and floating-dock voices share this bag, preventing cross-surface repeats.
const voiceBags=new Map();
function createVoice(){
 const bags=voiceBags;
 return Object.freeze({
  next(mood){
   if(document.hidden||!voiceEnabled()||!Object.hasOwn(captions,mood))return null;
   const level=getSpice(),lines=captions[mood][level],key=mood+":"+level;
   if(!Array.isArray(lines)||!lines.length)return null;
   let bag=bags.get(key)||[];
   if(!bag.length){
    bag=Array.from({length:lines.length},(_,i)=>i);
    for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}
    const previous=bags.get(key+":last");
    if(bag.length>1&&bag[bag.length-1]===previous)[bag[0],bag[bag.length-1]]=[bag[bag.length-1],bag[0]];
   }
   const index=bag.pop();bags.set(key,bag);bags.set(key+":last",index);
   return lines[index];
  }
 });
}
const id=row=>Number.isSafeInteger(Number(row?.id))&&Number(row.id)>0?Number(row.id):0;
const unread=row=>Math.max(0,Math.floor(Number(row?.unread_count)||0));
function newUnread(before,after){
 if(!Array.isArray(before)||!Array.isArray(after))return false;
 const old=new Map(before.filter(row=>id(row)).map(row=>[id(row),unread(row)]));
 return after.some(row=>id(row)&&unread(row)>(old.get(id(row))||0));
}
function mount(root,userId){
 const button=root?.querySelector?.("#kf-imp-quiet");
 const speech=root?.querySelector?.("#kf-imp-speech");
 const inline=root?.querySelector?.("#kf-imp-inline");
 const portrait=root?.querySelector?.(".kf-chaosphere-demon");
 if(!button||!speech||!inline)return null;
 const key="kf-chaosphere-imp-reactions-"+Number(userId);
 let enabled=true,timeout=null;
 const voice=createVoice();
 try{enabled=localStorage.getItem(key)!=="off";}catch{}
 function reset(restore=true){
  if(timeout!==null){clearTimeout(timeout);timeout=null;}
  delete root.dataset.kfImpMood;speech.hidden=true;inline.hidden=true;if(restore)setPose(portrait,enabled?"idle":"rest");
 }
 function syncVisibility(){
  if(!enabled||!voiceEnabled()||!root.dataset.kfImpMood){speech.hidden=true;inline.hidden=true;return;}
  const opened=root.classList.contains("kf-chat-open");
  speech.hidden=opened;inline.hidden=!opened;
 }
 function setEnabled(value,remember=false){
  enabled=!!value;
  root.classList.toggle("kf-imp-quiet",!enabled);
  button.setAttribute("aria-pressed",String(enabled));
  button.setAttribute("aria-label",enabled?"Turn off Chaosphere mascot reactions":"Turn on Chaosphere mascot reactions");
  button.title=enabled?"Silence the tiny demon":"Wake the tiny demon";
  button.textContent=enabled?"😈":"😴";
  if(!enabled)reset();else setPose(portrait);
  if(remember)try{localStorage.setItem(key,enabled?"on":"off");}catch{}
 }
 function react(mood){
  if(!enabled||!Object.hasOwn(poseByMood,mood))return false;
  const line=voice.next(mood);if(!line)return false;
  reset(false);
  root.dataset.kfImpMood=mood;speech.textContent=line;inline.textContent=line;setPose(portrait,poseByMood[mood]);
  syncVisibility();timeout=setTimeout(reset,3100);return true;
 }
 setEnabled(enabled);
 button.addEventListener("click",()=>{setEnabled(!enabled,true);if(enabled)react("wake");});
 document.getElementById?.("cs-imp-voice-enabled")?.addEventListener("change",()=>{if(!voiceEnabled())reset()});
 window.addEventListener("pagehide",reset,{once:true});
 return Object.freeze({react,syncVisibility,isEnabled:()=>enabled});
}
function mountInbox(){
 const button=document.getElementById("cs-hero-imp");
 const line=document.getElementById("cs-hero-imp-speech");
 if(!button||!line||button.dataset.ready==="1")return;
 button.dataset.ready="1";
 const portrait=button.querySelector?.("img");setPose(portrait);
 let timeout=null;
 const voice=createVoice();
 function hide(){
  if(timeout!==null){clearTimeout(timeout);timeout=null;}
  line.hidden=true;button.classList.remove("cs-imp-poked");setPose(portrait);
 }
 button.addEventListener("click",()=>{
  const caption=voice.next("wake");if(!caption)return;
  line.textContent=caption;line.hidden=false;setPose(portrait,"grin");
  button.classList.remove("cs-imp-poked");
  void button.offsetWidth;
  button.classList.add("cs-imp-poked");
  if(timeout!==null)clearTimeout(timeout);
  timeout=setTimeout(hide,3100);
 });
 document.getElementById("cs-imp-voice-enabled")?.addEventListener("change",()=>{if(!voiceEnabled())hide()});
 window.addEventListener("pagehide",hide,{once:true});
}
window.ChaosphereImp=Object.freeze({newUnread,mount,mountInbox,getSpice,setSpice,spiceLevels,setPose,voiceEnabled,createVoice});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mountInbox,{once:true});
else mountInbox();
window.dispatchEvent(new Event("kf:chaosphere-imp-ready"));
})();
