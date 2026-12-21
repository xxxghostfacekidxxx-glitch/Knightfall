import {initialCindersBalance,staffCapabilities} from "./staff-capabilities.js";
import {handleMascotProvisions} from './mascot-provisions.js';
/**
 * Neon Nuisances Sanctuary: first-party, persistent member-owned profile pets.
 * Requires D1 migration 0103_mascot_pets.sql.
 * All mutations bind user_id to a validated Knightfall session.
 */
import {PET_MARKET,PET_ACCESSORIES,MAX_PET_SPECIES,FREE_STARTER_SPECIES,petMarketPrice,petUnlockLevel} from './mascot-collectibles.js';
import {handleMascotAdventures,careQuestProgress,HABITAT_THEMES,HABITAT_DECORATIONS} from './mascot-adventures.js';
import {handleMascotPassport,publicPassportBadges} from './mascot-passport.js';
import {handleMascotRoom} from './mascot-room-api.js';
import {HARVEST_ID,HARVEST_LORE,harvestArt,harvestGrowth} from './mascot-hollow-harvest.js';
import {PET_AFFINITIES,affinityFor,stagesFor,growthFor} from './mascot-lineages.js';
import {handleMascotFurniture,FURNITURE} from './mascot-furniture.js';
import {petLevel} from './mascot-progression.js';
import {handleMascotArena} from './mascot-arena.js';
export const SPECIES_PERSONALITIES=Object.freeze({
 'pumpkin-bandit':['Mischievous','Pumpkin pie and midnight heists',HARVEST_LORE],
 boogie:['Defiant','Midnight music, pink lightning and impossible schemes','A neon-goth mouse-fox with a razor-sharp grin and a heart hidden beneath the noise.'],
 moxie:['Curious','Moonlight and abandoned lanterns','A velvet-winged scout who finds the beauty in forgotten places.'],
 bloop:['Mischievous','Shimmering puddles','A gilled little troublemaker who treats every pool as a portal.'],
 pippa:['Cheerful','Autumn nights','A jack-o-lantern prankster with a heart bigger than its grin.'],
 nib:['Shy','Quiet corners','This tiny night watcher hears secrets before anyone else.'],
 glim:['Gentle','Glow-in-the-dark trinkets','A wandering ghost whose lantern always guides friends home.'],
 zuzu:['Chaotic','Strange experiments','A bouncing puddle of glitches with extremely questionable ideas.'],
 kiki:['Fearless','Rooftop adventures','A streetwise cat with sharp claws and fierce loyalty.'],
 emberbun:['Energetic','Warm sparks','A fiery little hopper who races every sunrise.'],
 gravebyte:['Analytical','Puzzles and signals','A lost machine looking for meaning among the living.'],
 statichex:['Unpredictable','Cosmic static','An extraterrestrial signal that grew legs and opinions.'],
 rattlepop:['Playful','Spooky treats','A cheerful coffin ghoul obsessed with ridiculous surprises.'],
 thornriot:['Stubborn','Untamed gardens','A one-eyed guardian who grows stronger after every storm.'],
 'volt-imp':['Hyperactive','Lightning storms','A crackling imp who never walks if it can zip.'],
 'crypt-koi':['Serene','Moonlit water','A spectral swimmer that brings calm to the chaos.'],
 'casket-pup':['Loyal','Old graveyards','A brave little hound who refuses to leave a friend behind.'],
 'void-sprout':['Patient','Eclipses and starlight','A tiny bloom from the dark spaces between stars.'],
 'minion-mouse':['Inventive','Secret tunnels, lucky beetle spots and tiny gadgets','A Lydia-inspired little lady with giant ears, a lucky ladybug patch and plans three tunnels ahead.'],
 'mini-villain':['Dramatic','Elaborate schemes','A pint-sized schemer whose evil speeches are longer than the schemes.'],
 'mini-eddie':['Protective','Midnight patrols','A little guardian who keeps watch when everyone else sleeps.'],
 gutterkit:['Scrappy','Treasure hunting','An alley cat who can turn yesterday’s junk into tomorrow’s treasure.'],
 'chunky-monkey':['Affectionate','Jungle games, flower clips and shiny hoops','A big-hearted punk monkey girl who turns every room into a playground and every bad day into a laugh.'],
 'boo-thang':['Romantic','Ghost stories and moonlit mixtapes','A sweetly spooky ghost girl who is always haunting someone’s heart with a mischievous smile.'],
 lydibug:['Sunny','Garden lanterns and star stickers','A bright little beetle whose spotted wings glow like tiny lanterns.'],
 sootsnoot:['Resourceful','Warm stones and lost buttons','A soot-soft badger who turns scraps and cinders into clever little treasures.'],
 rumblefluff:['Bouncy','Thunderstorms and soft blankets','A cloud-wool lamb who stores gentle thunder in its curled horns.'],
 glittergob:['Mischievous','Shiny rocks and secret pockets','A pocket-sized crystal goblin who collects bright things and shares the best ones.'],
 craggle:['Steadfast','Moonlit rooftops and old stone','A small gargoyle guardian with a brave heart and glowing runic freckles.'],
 prismare:['Dreamy','Rainbows and deep-sea lights','A floating prism jelly who paints the dark with shifting ribbons of color.'],
 butters:['Reserved','Soft blankets and safe quiet spaces','A buttercream ferret who peeks out from behind an oversized scarf. Shy at first, devoted once trust is earned.'],
 trouble:['Mischievous','Moonlight scavenger hunts and shiny treasures','A masked raccoon prankster with nimble paws, relentless curiosity and a habit of leaving tiny surprises behind.'],
 crush:['Easygoing','Reef breaks and collecting sea glass','A sea turtle who threads sea glass through his dreadlocks and saves the best wave of the set for a friend.'],
 'skunk-riot':['Rebellious and loyal','Midnight punk shows, distorted guitars and neon graffiti','A cheeky skunk with a glowing magenta mohawk, a studded leather vest and a harmless prank-stink. Loud on stage, surprisingly cuddly after the encore.']
});
export const STAR_FORMS=Object.freeze({
 lydibug:{name:'Lydibloom',level:9,bond:500,tagline:'A little light that learned to lead the whole garden.'},
 'minion-mouse':{name:'Minion Mouse: Mastermind',level:10,bond:650,tagline:'Every tiny tunnel now leads exactly where she planned.'},
 'mini-villain':{name:'Supreme Mini Villain',level:11,bond:750,tagline:'The grand scheme was friendship all along. Obviously.'},
 'mini-eddie':{name:'Everguard Eddie',level:11,bond:850,tagline:'A steadfast little protector, brave because his people are near.'},
 'boo-thang':{name:'Boo Thang: Heartlight',level:10,bond:800,tagline:'A beloved little haunting with a heart bright enough to guide ghosts home.'}
});
const STAR_IDS=new Set([...Object.keys(STAR_FORMS),'boogie']);
const earnedGrowthQT_GROWTH_ART=Object.fromEntries(["pippa","nib","glim","zuzu","kiki","emberbun","gravebyte","statichex","rattlepop","thornriot","volt-imp","crypt-koi","casket-pup","void-sprout","gutterkit","sootsnoot","rumblefluff","glittergob","craggle","prismare","trouble","skunk-riot"].map(id=>[id,{2:'/assets/devil-tools/neon-nuisances/evolutions/qt-'+id+'-s2-idle.svg',3:'/assets/devil-tools/neon-nuisances/evolutions/qt-'+id+'-s3-idle.svg'}]));
const QT_GROWTH_ART=Object.freeze({...earnedGrowthQT_GROWTH_ART,"boogie":{"2":"/assets/devil-tools/neon-nuisances/evolutions/qt-boogie-s2-idle.svg","3":"/assets/devil-tools/neon-nuisances/evolutions/qt-boogie-s3-idle.svg"},"chunky-monkey":{"2":"/assets/devil-tools/neon-nuisances/evolutions/qt-chunky-monkey-s2-idle.svg","3":"/assets/devil-tools/neon-nuisances/evolutions/qt-chunky-monkey-s3-idle.svg"},"minion-mouse":{"2":"/assets/devil-tools/neon-nuisances/evolutions/qt-minion-mouse-s2-idle.svg"},"mini-villain":{"2":"/assets/devil-tools/neon-nuisances/evolutions/qt-mini-villain-s2-idle.svg"},"mini-eddie":{"2":"/assets/devil-tools/neon-nuisances/evolutions/qt-mini-eddie-s2-idle.svg"},"boo-thang":{"2":"/assets/devil-tools/neon-nuisances/evolutions/qt-boo-thang-s2-idle.svg"},"lydibug":{"2":"/assets/devil-tools/neon-nuisances/evolutions/qt-lydibug-s2-idle.svg"},"butters":{"2":"/assets/devil-tools/neon-nuisances/evolutions/qt-butters-s2-idle.svg","3":"/assets/devil-tools/neon-nuisances/evolutions/qt-butters-s3-idle.svg"},"crush":{"2":"/assets/devil-tools/neon-nuisances/evolutions/qt-crush-s2-idle.svg","3":"/assets/devil-tools/neon-nuisances/evolutions/qt-crush-s3-idle.svg"},"moxie":{"2":"/assets/devil-tools/neon-nuisances/evolutions/qt-moxie-s2-idle.svg","3":"/assets/devil-tools/neon-nuisances/evolutions/qt-moxie-s3-idle.svg"},"bloop":{"2":"/assets/devil-tools/neon-nuisances/evolutions/qt-bloop-s2-idle.svg","3":"/assets/devil-tools/neon-nuisances/evolutions/qt-bloop-s3-idle.svg"}});
const evolvedAsset=id=>'/assets/devil-tools/neon-nuisances/evolutions/qt-'+id+'-idle.svg';
// Six tiny, species-specific responses make the same care action feel different
// across the collection. These are flavor only; rewards remain server-defined below.
const SPECIES_REACTIONS=Object.freeze({
 'pumpkin-bandit':['devours a pumpkin pie and grows a little stronger','practices sneaking with its sack of pumpkin loot','curls up, dreaming of another pumpkin feast','whispers that no pumpkin is safe','offers a tiny pumpkin seed as a token of affection','polishes its mask and untangles its living vines'],
 boogie:['accepts the midnight snack with a wicked little grin and shares the last bite with Specter','dashes through a neon-lit maze while all three fox tails trail pink sparks','curls into her oversized black hoodie while Specter keeps watch','sketches a daring new creature in her notebook and insists it needs more fangs','leans in for a quick fierce hug before pretending it never happened','straightens her eyeliner, polishes her ear charms and fluffs all three fox tails'],
 moxie:['sniffs the snack like a clue from a moonlit lantern','loops a velvet wing around the room on a scout’s patrol','folds into a soft wing-cocoon for a moonbeam nap','shares a careful little thought about forgotten places','tucks close beneath a wing, safe as a lantern glow','smooths every wing edge with mothlike precision'],
 bloop:['scoops up the treat as if it fell through a puddle portal','splash-skips after you, leaving tiny ripples everywhere','settles into a wobbling puddle and lets the ripples fade','gurgles a story from the other side of the puddle','melts happily into a cool, squishy cuddle','polishes each frill until it gleams like rainwater'],
 pippa:['crunches the snack with a bright pumpkin grin','turns playtime into an autumn-night prank parade','curls up like a lantern waiting for dusk','whispers a spooky story with a very sweet ending','bumps your shoulder like a little pumpkin hug','brushes off a few imaginary leaves and looks proud'],
 nib:['nibbles quietly, then saves one crumb for later','peeks from a corner before swooping into a tiny game','tucks into the quietest corner for a bat nap','answers in a tiny secret only you can hear','rests a shy wing against you for one brave second','lets you gently straighten a ruffled bit of fur'],
 glim:['holds the treat up like a tiny guiding lantern','drifts after the glow of your next move','dims to a warm night-light and settles down','glows softly while telling you where the lost things go','floats close enough to share its gentle light','shines brighter as you brush away a little ghost dust'],
 zuzu:['gulps the snack before it can become an experiment','bounces through a very questionable slime-science game','puddles into a comfy blob for a recharge','offers a new theory about why snacks taste better upside down','wobbles against you like a happy glitchy bean','shakes off the dust in three delightfully chaotic splats'],
 kiki:['snatches the bite with a street-cat victory purr','launches into a rooftop chase and sticks every landing','curls into a compact cat loaf with one eye still open','tells you which rooftop is best for watching the rain','leans against you like you are the safest alley in town','gives one paw a careful polish, then the other'],
 emberbun:['nibbles fast enough to leave a tiny spark trail','does three fiery hops before you can count to one','tucks its warm ears in and settles beside the embers','chatters excitedly about the next sunrise race','presses its warm cheek against you and stays there','grooms away the soot, leaving a few harmless sparks'],
 gravebyte:['scans the snack, approves it, and files it as excellent','turns play into a puzzle with an extremely smug solution','enters low-power mode with one tiny status light blinking','translates its signal into a surprisingly thoughtful answer','leans in with a quiet, reassuring mechanical hum','runs a tidy maintenance check and shines like new'],
 statichex:['catches the snack between two crackles of static','zips in a jagged orbit that almost resembles a game','fizzes down to a soft cosmic hum','transmits a thought from somewhere beyond the stars','lets its signal settle beside your heartbeat','shakes off a small thundercloud of cosmic dust'],
 rattlepop:['crunches the treat like a spooky little snack critic','rattles its coffin lid and starts a ridiculous surprise game','settles into its tiny coffin for a perfectly cozy rest','shares a ghost story and performs every sound effect','scoots closer with a happy clack-clack-clack','dusts off its coffin with dramatic ghoul-level care'],
 thornriot:['accepts the snack like a truce with the garden','charges into a backyard obstacle course of its own design','rests beneath an imaginary leaf after a long patrol','tells you exactly which weeds have been acting suspicious','leans in carefully, thorny armor and all','lets you brush a leaf from its one very watchful eye'],
 'volt-imp':['sparks once, then devours the snack at lightning speed','turns one playful lap into a full-speed thunder sprint','powers down with a faintly crackling purr','buzzes out a story in quick little bursts of lightning','zaps the air once, then nestles safely at your side','smooths its static until the sparks behave for a moment'],
 'crypt-koi':['takes the snack with one serene, gliding nibble','weaves a moonlit figure-eight around your playtime','floats in a still pool and lets the whole room quiet','shares a calm thought that seems to slow the night','drifts against you like a warm current','shimmers as you brush away a few spectral scales'],
 'casket-pup':['takes the treat gently, then checks that you have one too','bounds after you like the bravest little graveyard guard','circles twice and curls up with a contented sigh','listens closely, loyal eyes fixed on yours','leans its whole undead-puppy heart into the cuddle','holds still while you brush its ears back into place'],
 'void-sprout':['sips the snack like a drop of eclipse dew','grows a tiny leaf mid-game and acts like it planned it','folds its petals for a patient little night’s rest','shares a slow thought from the quiet between stars','leans its soft leaves against your hand','lets you straighten its leaves one by one'],
 'minion-mouse':['stores the snack in a secret tunnel for later','outsmarts your next move and celebrates quietly','curls up inside an imaginary blueprint tube','whispers a tiny scheme that ends with both of you winning','squeezes into your palm like a trusted co-conspirator','dusts her tiny toolkit before putting everything away'],
 'mini-villain':['accepts the snack as a tribute to its brilliance','announces an elaborate game plan, then improvises wildly','sleeps beneath a cape like a defeated but dramatic genius','delivers a speech about its feelings with excellent posture','allows a royal cuddle, but only after a grand bow','checks its outfit for lint before the next dramatic entrance'],
 'mini-eddie':['takes a bite, then checks that the perimeter is secure','turns playtime into a brave midnight patrol','rests with one protective eye on the doorway','reports that everything is safe because you are here','tucks in beside you like your tiny night watch','lets you brush its armor until it catches the moonlight'],
 gutterkit:['finds the best crumb and declares it reclaimed treasure','turns a cardboard scrap into an entire alley adventure','curls up in a rescued blanket nest','shares a secret map to the best forgotten corners','nudges your hand like you are part of its little crew','gives its whiskers a proud, scrappy little tidy-up'],
 'chunky-monkey':['grabs the snack with both hands and a joyful squeak','makes a whole jungle gym out of the room and your attention','flops into the softest blanket like a sleepy jungle king','chatters about a new game and invites you to be captain','wraps you in a full-body monkey hug','carefully picks a leaf from your hair, then looks accomplished'],
 'boo-thang':['floats the treat to its mouth with a lovestruck grin','haunts you playfully around the room, leaving heart-shaped wisps','drifts into a soft ghost nap near your shoulder','shares a romantic ghost story with a very happy ending','passes through the air into a gentle, misty cuddle','smooths its translucent edges until they shimmer'],
 lydibug:['nibbles the treat, then saves a tiny crumb for a friend','flutters through a garden-lantern game, lucky spots flashing','folds her spotted wings for a warm clover nap','shares a bright little thought and a star sticker','settles close enough to share her tiny lantern glow','shines her lucky spots while you brush away a bit of pollen'],
 sootsnoot:['sniffs the treat, checks for crumbs, and keeps the best one','digs up a lost button and turns it into a treasure hunt','curls up on a warm stone with its nose tucked in','shares a clever secret about where the best scraps hide','leans into you like a very loyal little badger','brushes the cinders from its fur until it looks freshly forged'],
 rumblefluff:['munches the treat with a tiny rumble of thunder','bounces through the room on soft cloud-wool hooves','curls beneath an imaginary storm cloud and snoozes','hums a weather report predicting a cozy day with you','rests its fluffy head against you with a quiet thunder-purr','fluffs its cloud-wool until it looks like a tiny storm puff'],
 glittergob:['pockets one bite and shares the next like a tiny host','starts a shiny-rock scavenger hunt and keeps the best find for you','settles on a crystal pile that sparkles like a night-light','whispers the secret location of its favorite bright pebble','offers you its very best shiny rock as a cuddle token','polishes its crystal freckles until each one catches the light'],
 craggle:['takes the snack from its rooftop perch like a tiny guardian','leads a daring rooftop game with glowing runic freckles','rests on an old stone ledge, safe and watchful','shares a brave little thought beneath the moon','leans its sturdy gargoyle shoulder against yours','lets you wipe the moonstone dust from its little wings'],
 prismare:['tastes the snack and sends a ribbon of color drifting by','paints a deep-sea-light game across the room','floats into a slow, rainbow-colored daydream','shares a dreamy thought that shifts color as it speaks','wraps a soft ribbon of light around your hand','polishes its glassy fins until the room catches rainbows'],
 butters:['sniffs the snack from inside his scarf, then timidly accepts it','takes one cautious step into the game before trying a tiny happy hop','curling into his soft scarf, finally safe enough to sleep','whispers a few shy words and waits for a kind reply','leans his cheek against your hand after checking that it is safe','lets you straighten his oversized scarf and smooth his cream-colored fur'],
 trouble:['snatches the snack with both clever paws and an unapologetic grin','starts a treasure hunt and hides your prize under his striped tail','naps in a pile of allegedly borrowed shiny objects','chitters the complicated story of his latest harmless prank','offers you a stolen bottle cap as his highest form of affection','washes his paws dramatically, pretending he had nothing to do with the mess'],
 crush:['balances the snack on his beak before tossing it back','carves a lazy turn and splashes you with the tail of his board','drifts off with one flipper hooked over his board','draws a little map of his favorite reef break in the sand','unties a sea-glass bead from his locks and slips it into your palm','holds still while you rinse the salt from his dreadlocks'],
 'skunk-riot':['sniffs the snack, gives an approving rock-star nod and chomps it with gusto','leaps into a tiny mosh pit and spins its striped tail like a stage spotlight','curls that enormous tail around itself and dreams of an encore','chitters a defiant punk chorus, then asks you to sing along','pretends to be too tough for hugs before snuggling under your arm','lets you comb its neon mohawk and polish the spikes on its jacket']
});
const SPECIES = [
 ['moxie','Vexwing','moth'],['bloop','Gillrot','axolotl'],
 ['pippa','Hexgourd','pumpkin'],['nib','Nocturnib','bat'],
 ['glim','Cryptglow','ghost'],['zuzu','Sludgebyte','slime'],
 ['kiki','Riotpaws','cat'],['emberbun','Cinderfang','rabbit'],
 ['gravebyte','Gravebyte','robot'],['statichex','Statichex','alien'],
 ['rattlepop','Rattlepop','coffin ghoul'],['thornriot','Thornriot','cyclops'],
 ['volt-imp','Volt Imp','electric imp'],['crypt-koi','Crypt Koi','spectral koi'],
 ['casket-pup','Casket Pup','undead pup'],['void-sprout','Void Sprout','plant'],
 ['minion-mouse','Minion Mouse','punk mouse'],['mini-villain','Mini Villain','villain'],
 ['mini-eddie','The Eddie','guardian'],['gutterkit','Gutterkit','alley cat'],
 ['chunky-monkey','Chunky Monkey','monkey'],['boo-thang','Boo Thang','ghost'],
 ['lydibug','Lydibug','starlight beetle'],['sootsnoot','Sootsnoot','ember badger'],
 ['rumblefluff','Rumblefluff','storm lamb'],['glittergob','Glittergob','crystal goblin'],
 ['craggle','Craggle','moonstone gargoyle'],['prismare','Prismare','prism jelly'],
 ['butters','Butters','cream ferret'],['trouble','Bandit','masked raccoon'],
 ['crush','Crush','surfer sea turtle'],
 ['skunk-riot','Skunk Riot','punk skunk'],
 ['boogie','Boogie','goth mouse-fox'],
 ['pumpkin-bandit','Pumpkin Bandit','haunted harvest goblin'],
].map(([id,name,type])=>({id,name,type,
  temperament:SPECIES_PERSONALITIES[id][0],favorite:SPECIES_PERSONALITIES[id][1],lore:SPECIES_PERSONALITIES[id][2],
 cost_cinders:PET_MARKET[id][0],unlock_level:PET_MARKET[id][1],
  rarity:id===HARVEST_ID?'Epic':id==='boogie'?'Legendary':STAR_IDS.has(id)?'Starborn':'Misfit',rarity_label:id===HARVEST_ID?'✦ Epic':id==='boogie'?'✦ Legendary':STAR_IDS.has(id)?'✦ Starborn':'Misfit',
  first_rescue_free:FREE_STARTER_SPECIES.includes(id),exclusive:id==='boogie'||id===HARVEST_ID,featured:STAR_IDS.has(id),evolution:STAR_FORMS[id]||null,
  affinity:affinityFor(id).id,affinity_label:affinityFor(id).name,growth_stages:stagesFor(id,name,STAR_FORMS[id]),
 svg:["butters","crush","moxie","bloop","nib","glim","zuzu","kiki","emberbun","pippa","gravebyte","statichex","rattlepop","thornriot","volt-imp","crypt-koi","casket-pup","void-sprout","gutterkit","sootsnoot","rumblefluff","glittergob","craggle","prismare","minion-mouse","mini-villain","mini-eddie","chunky-monkey","boo-thang","lydibug","boogie"].includes(id)?'/assets/devil-tools/neon-nuisances/qt-'+id+'-idle.svg':id===HARVEST_ID?harvestArt(1,256):id==='skunk-riot'?"/assets/devil-tools/neon-nuisances/premium/skunk-riot/idle-256.webp":id==='trouble'?"/assets/devil-tools/neon-nuisances/premium/trouble/idle-256.webp":'/assets/devil-tools/neon-nuisances/'+id+'.svg',
 portrait:["butters","crush","moxie","bloop","nib","glim","zuzu","kiki","emberbun","pippa","gravebyte","statichex","rattlepop","thornriot","volt-imp","crypt-koi","casket-pup","void-sprout","gutterkit","sootsnoot","rumblefluff","glittergob","craggle","prismare","minion-mouse","mini-villain","mini-eddie","chunky-monkey","boo-thang","lydibug","boogie"].includes(id)?'/assets/devil-tools/neon-nuisances/qt-'+id+'-idle.svg':id===HARVEST_ID?harvestArt(1,512):id==='skunk-riot'?"/assets/devil-tools/neon-nuisances/premium/skunk-riot/idle-512.webp":id==='trouble'?"/assets/devil-tools/neon-nuisances/premium/trouble/idle-512.webp":'/assets/devil-tools/neon-nuisances/portraits/'+id+'.svg',
 idle:["butters","crush","moxie","bloop","nib","glim","zuzu","kiki","emberbun","pippa","gravebyte","statichex","rattlepop","thornriot","volt-imp","crypt-koi","casket-pup","void-sprout","gutterkit","sootsnoot","rumblefluff","glittergob","craggle","prismare","minion-mouse","mini-villain","mini-eddie","chunky-monkey","boo-thang","lydibug","boogie"].includes(id)?'/assets/devil-tools/neon-nuisances/qt-'+id+'-idle.svg':id===HARVEST_ID?harvestArt(1,256):id==='skunk-riot'?"/assets/devil-tools/neon-nuisances/premium/skunk-riot/idle-256.webp":id==='trouble'?"/assets/devil-tools/neon-nuisances/premium/trouble/idle-256.webp":'/assets/devil-tools/neon-nuisances/'+id+'-idle.svg'}));
export const MASCOT_SPECIES = Object.freeze(SPECIES);
const BY_ID=new Map(SPECIES.map(species=>[species.id,species]));
const LIMIT=MAX_PET_SPECIES;
const CARE=Object.freeze({
 feed:{column:'fed_at',seconds:15*60,xp:12,bond:2,need:'hunger',label:'Fed a tasty midnight snack'},
 play:{column:'played_at',seconds:10*60,xp:18,bond:3,need:'joy',label:'Played a little chaotic game'},
 rest:{column:'rested_at',seconds:20*60,xp:10,bond:2,need:'energy',label:'Tucked in for an eerie nap'}
});
const INTERACTIONS=Object.freeze({
 talk:{column:'talked_at',seconds:20*60,bond:8},
 cuddle:{column:'cuddled_at',seconds:45*60,bond:12},
 groom:{column:'groomed_at',seconds:3*60*60,bond:15}
});
// Feed cooldown and essence are updated in the same SQL statement; a rejected feed grants nothing.
const harvestFeedSQL=kind=>kind==='feed'?",pumpkin_essence=CASE WHEN species='pumpkin-bandit' THEN MIN(pumpkin_essence+5,500000) ELSE pumpkin_essence END":'';
const ownSelect='SELECT id,user_id,species,nickname,adopted_at,fed_at,played_at,rested_at,experience,featured,bond_experience,talked_at,cuddled_at,groomed_at,pumpkin_essence FROM mascot_pets';
async function petsFor(env,userId,publicView=false){
 const rows=await env.DB.prepare(ownSelect+' WHERE user_id=? ORDER BY featured DESC,adopted_at DESC,id DESC LIMIT ?').bind(userId,LIMIT).all();
 const [gear,rooms,layouts,furniture]=await Promise.all([
  env.DB.prepare('SELECT pet_id,slot,sku FROM mascot_equipment WHERE user_id=?').bind(userId).all(),
  env.DB.prepare('SELECT pet_id,theme,decoration FROM mascot_habitats WHERE user_id=?').bind(userId).all(),
  env.DB.prepare('SELECT pet_id,x_percent,y_percent,pose FROM mascot_room_layouts WHERE user_id=?').bind(userId).all(),
  env.DB.prepare('SELECT pet_id,item_key,x_pct,y_pct,flipped FROM mascot_room_furniture_placements WHERE user_id=?').bind(userId).all()
 ]);
 return (rows.results||[]).map(p=>({...serializePet(p,Date.now(),publicView),
  equipment:(gear.results||[]).filter(g=>Number(g.pet_id)===Number(p.id)).map(g=>({slot:g.slot,sku:g.sku,asset:PET_ACCESSORIES[g.sku]?.asset||''})),
  furniture:(furniture.results||[]).filter(g=>Number(g.pet_id)===Number(p.id)).map(g=>({key:g.item_key,x:Number(g.x_pct),y:Number(g.y_pct),flipped:!!g.flipped,art:FURNITURE.find(f=>f.key===g.item_key)?.art||''})),
  room:(()=>{const layout=(layouts.results||[]).find(r=>Number(r.pet_id)===Number(p.id));
   return {x:Number(layout?.x_percent??50),y:Number(layout?.y_percent??65),pose:layout?.pose||'idle'};})(),
  habitat:(()=>{const room=(rooms.results||[]).find(r=>Number(r.pet_id)===Number(p.id));
   const theme=HABITAT_THEMES.find(t=>t.id===(room?.theme||'graveyard'))||HABITAT_THEMES[0];
   const decor=HABITAT_DECORATIONS.find(d=>d.id===(room?.decoration||'none'))||HABITAT_DECORATIONS[0];
   return {theme:theme.id,art:theme.art,decoration:decor.id,decoration_art:decor.art};})()}));
}
async function walletFor(env,user){
 await env.DB.prepare("INSERT OR IGNORE INTO user_wallets(user_id,balance) VALUES(?,?)").bind(user.id,
 initialCindersBalance(user)).run();
 const row=await env.DB.prepare('SELECT balance FROM user_wallets WHERE user_id=?').bind(user.id).first();
 return Number(row?.balance||0);
}
const shop=Object.values(PET_ACCESSORIES);

export {petLevel} from './mascot-progression.js';
export function petVitals(pet,now=Date.now()){
 const ago=(stamp,baseline=pet.adopted_at)=>{
  const t=Date.parse(stamp||baseline);
  return Number.isFinite(t)?Math.max(0,(now-t)/3600000):0;
 };
 const meter=(stamp,loss)=>Math.max(15,Math.min(100,Math.floor(90-ago(stamp)*loss)));
 return {hunger:meter(pet.fed_at,3.4),joy:meter(pet.played_at,4.2),energy:meter(pet.rested_at,2.8)};
}
export function petMood(vitals,bondExperience=0){
 const food=Number(vitals?.hunger??90),joy=Number(vitals?.joy??90),energy=Number(vitals?.energy??90);
 if(energy<=40)return {id:'sleepy',label:'Sleepy',tip:'A restful nap would help.'};
 if(food<=40)return {id:'hungry',label:'Snack hunter',tip:'Ready for a midnight snack.'};
 if(joy<=40)return {id:'bored',label:'Restless',tip:'Play a game together.'};
 if(Math.min(food,joy,energy)>=75&&Number(bondExperience)>=1500)return {id:'devoted',label:'Velcro sidekick',tip:'Thriving, and keeping your favorite human within paw’s reach.'};
 if(Math.min(food,joy,energy)>=75&&Number(bondExperience)>=600)return {id:'affectionate',label:'Favorite human',tip:'This little menace saved you the best seat in the room.'};
 if(Math.min(food,joy,energy)>=75)return {id:'radiant',label:'Thriving',tip:'Feeling fabulous and full of trouble.'};
 return {id:'content',label:'Content',tip:'Happy to be hanging out with you.'};
}
export function petBond(level){
 if(level>=8)return {id:'inseparable',label:'Inseparable'};
 if(level>=5)return {id:'best-friends',label:'Best friends'};
 if(level>=3)return {id:'trusted',label:'Trusted companion'};
 if(level>=2)return {id:'familiar',label:'Getting acquainted'};
 return {id:'new',label:'Newly rescued'};
}
export function petRelationship(experience){
 const xp=Math.max(0,Number(experience)||0);
 const stages=[
  {id:'new',label:'New little friend',floor:0,next:60},
  {id:'familiar',label:'Familiar face',floor:60,next:220},
  {id:'trusted',label:'Trusted buddy',floor:220,next:600},
  {id:'best-friends',label:'Best friends',floor:600,next:1500},
  {id:'inseparable',label:'Inseparable',floor:1500,next:null}
 ];
 const stage=[...stages].reverse().find(item=>xp>=item.floor)||stages[0];
 return {id:stage.id,label:stage.label,experience:xp,progress:stage.next===null?100:Math.min(100,Math.floor((xp-stage.floor)/(stage.next-stage.floor)*100)),next_at:stage.next};
}
const BOND_REACTION_LINES=Object.freeze({
 new:'This is one more small moment in a brand-new friendship.',
 familiar:'They recognize your routine and meet you halfway.',
 trusted:'There is easy trust in the way they settle with you.',
 'best-friends':'Best friends have a language made of little rituals.',
 inseparable:'Your favorite shadow stays close, completely at ease.'
});
const ACTION_REACTIONS=Object.freeze({
 feed:{pose:'bounce',emote:'♥'},play:{pose:'mischief',emote:'✦'},rest:{pose:'blink',emote:'☾'},
 talk:{pose:'blink',emote:'…'},cuddle:{pose:'bounce',emote:'♡'},groom:{pose:'mischief',emote:'✧'}
});
function petActionReply(pet,action,points=0,unit='XP'){
 const species=SPECIES_REACTIONS[pet.species];
 const line=species?.[action]||'shares a little moment with you';
 const name=pet.nickname||BY_ID.get(pet.species)?.name||'Your companion';
 const bond=petRelationship(pet.bond_experience).id;
 const reward=points?' +'+points+' '+unit+'.':'';
 return {message:name+' '+line+'. '+BOND_REACTION_LINES[bond]+reward,reaction:{...ACTION_REACTIONS[action],action,bond_stage:bond}};
}
function cooldowns(pet,rules,now){
 return Object.fromEntries(Object.entries(rules).map(([kind,rule])=>{
  const at=Date.parse(pet[rule.column])+rule.seconds*1000;
  return [kind,Number.isFinite(at)?Math.max(0,at-now):0];
 }));
}

function suggestedCare(vitals,delays){
 return Object.keys(CARE).filter(kind=>!delays[kind]&&vitals[CARE[kind].need]<65)
  .sort((left,right)=>vitals[CARE[left].need]-vitals[CARE[right].need])[0]||null;
}

async function advanceCareQuests(env,ownerId,changes){
 await Promise.all(changes.map(async ({id,kind})=>{
  try{await careQuestProgress(env,ownerId,id,kind)}
  catch(error){console.error('sanctuary_quest_progress',error)}
 }));
}

async function careByNeed(env,ownerId,now){
 const {results}=await env.DB.prepare(ownSelect+' WHERE user_id=? ORDER BY id LIMIT ?').bind(ownerId,LIMIT).all();
 const stamp=new Date(now).toISOString();
 const updates=[];
 for(const pet of results||[]){
  const kind=suggestedCare(petVitals(pet,now),cooldowns(pet,CARE,now));
  if(!kind)continue;
  const rule=CARE[kind],cutoff=new Date(now-rule.seconds*1000).toISOString();
  updates.push({id:pet.id,kind,statement:env.DB.prepare(
   'UPDATE mascot_pets SET '+rule.column+'=?,experience=MIN(experience+?,500000),bond_experience=MIN(bond_experience+?,500000)'+harvestFeedSQL(kind)+' WHERE id=? AND user_id=? AND ('+rule.column+' IS NULL OR '+rule.column+'<=?) RETURNING id'
  ).bind(stamp,rule.xp,rule.bond,pet.id,ownerId,cutoff)});
 }
 if(!updates.length)return [];
 const committed=await env.DB.batch(updates.map(update=>update.statement));
 return updates.filter((_,i)=>committed[i]?.results?.length).map(({id,kind})=>({id,kind}));
}

export function serializePet(pet,now=Date.now(),publicView=false){
 const species=BY_ID.get(pet.species);
 const experience=Number(pet.experience)||0;
 const bondExperience=Number(pet.bond_experience)||0,evolution=STAR_FORMS[pet.species]||null;
 const harvest=pet.species===HARVEST_ID?harvestGrowth(Math.max(0,Math.min(500000,Math.floor(Number(pet.pumpkin_essence)||0)))):null;
 const evolved=!!evolution&&petLevel(experience)>=evolution.level&&bondExperience>=evolution.bond;
 const growth=growthFor(pet.species,species?.name||pet.species,petLevel(experience),bondExperience,evolution,harvest?.essence);
 const growthArt=Object.hasOwn(QT_GROWTH_ART,pet.species)?QT_GROWTH_ART[pet.species][growth.stage]:null;
 const base={id:Number(pet.id),species:pet.species,species_name:species?.name||pet.species,
  nickname:pet.nickname,image:harvest?harvest.image:evolved?evolvedAsset(pet.species):growthArt||(species?.svg||''),portrait:harvest?harvest.portrait:evolved?evolvedAsset(pet.species):growthArt||(species?.portrait||''),idle:harvest?harvest.idle:evolved?evolvedAsset(pet.species):growthArt||(species?.idle||''),
  level:petLevel(experience),featured:!!pet.featured,adopted_at:pet.adopted_at,
  rarity:harvest?.rarity||species?.rarity||'Misfit',rarity_label:harvest?'✦ '+harvest.rarity:(species?.rarity_label||'Misfit'),
  affinity:species?.affinity||'feral',affinity_label:species?.affinity_label||'Feral',
  growth,
  evolution:evolution?{name:evolution.name,level:evolution.level,bond_required:evolution.bond,bond_experience:publicView?undefined:bondExperience,progress:publicView?undefined:Math.min(100,Math.floor(Math.min(petLevel(experience)/evolution.level,bondExperience/evolution.bond)*100)),evolved,tagline:evolution.tagline,art:evolvedAsset(pet.species)}:null,
  temperament:species?.temperament||'Curious',favorite:species?.favorite||'',lore:species?.lore||''};
 const currentLevel=base.level,previousXP=40*(currentLevel-1)**2,nextXP=40*currentLevel**2;
 const vitals=petVitals(pet,now),nextCare=publicView?null:cooldowns(pet,CARE,now);
 return publicView?{...base,bond:petBond(currentLevel)}:{...base,experience,vitals,mood:petMood(vitals,pet.bond_experience),bond:petBond(currentLevel),relationship:petRelationship(pet.bond_experience),
  level_progress:{earned:Math.max(0,experience-previousXP),needed:nextXP-previousXP,next_level_xp:nextXP},
  // Last known moments reuse existing care timestamps; this is private owner data.
  last_moments:[['rescued',pet.adopted_at],['fed',pet.fed_at],['played',pet.played_at],['rested',pet.rested_at],['talked',pet.talked_at],['cuddled',pet.cuddled_at],['groomed',pet.groomed_at]]
   .filter(([,at])=>typeof at==='string'&&Number.isFinite(Date.parse(at)))
   .map(([kind,at])=>({kind,at})).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)).slice(0,5),

  recommended_care:suggestedCare(vitals,nextCare),next_care:nextCare,next_interaction:cooldowns(pet,INTERACTIONS,now)};
}
function nameOf(value){
 if(typeof value!=='string')return null;
 const clean=value.replace(/\s+/g,' ').trim();
 if(clean.length<1||clean.length>28||!/^[\p{L}\p{N}][\p{L}\p{N} ._'!?-]*$/u.test(clean))return null;
 return clean;
}
export async function handleMascotPets(request,env,url,{getUser,json,rateLimit,origin}){
 const path=url.pathname;
 if(!path.startsWith('/api/mascot-pets'))return null;
 const respond=(v,s=200)=>json(v,s,origin);
 if(path==='/api/mascot-pets/catalog'&&request.method==='GET')
  return respond({species:MASCOT_SPECIES,affinities:Object.values(PET_AFFINITIES),max_owned:LIMIT,accessories:shop,premium_enabled:!!(env.STRIPE_SECRET_KEY&&env.STRIPE_WEBHOOK_SECRET),starter_price:0});
 const pub=path.match(/^\/api\/mascot-pets\/profile\/([a-zA-Z0-9_-]{1,32})$/);
 if(pub&&request.method==='GET'){
  const owner=await env.DB.prepare(
   "SELECT id,username,profile_visibility,status FROM users WHERE username=? COLLATE NOCASE AND status='active'"
  ).bind(pub[1]).first();
  if(!owner)return respond({error:'Profile not found.'},404);
  const viewer=await getUser(request,env),self=viewer&&Number(viewer.id)===Number(owner.id);
  const staff=staffCapabilities(viewer).can_moderate===true;
  if(!self&&!staff){
   const blocked=viewer?await env.DB.prepare(
    'SELECT 1 FROM user_blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?) UNION SELECT 1 FROM social_user_blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?) LIMIT 1'
   ).bind(viewer.id,owner.id,owner.id,viewer.id,viewer.id,owner.id,owner.id,viewer.id).first():null;
   if(blocked||owner.profile_visibility==='private')return respond({error:'Profile not found.'},404);
   if(owner.profile_visibility==='friends'){
    if(!viewer)return respond({error:'Sign in to view this profile.'},401);
    const friend=await env.DB.prepare(
     "SELECT 1 FROM friend_requests WHERE status='accepted' AND ((requester_id=? AND addressee_id=?) OR (requester_id=? AND addressee_id=?)) LIMIT 1"
    ).bind(viewer.id,owner.id,owner.id,viewer.id).first();
    if(!friend)return respond({error:'Profile unavailable.'},403);
   }
  }
  return respond({username:owner.username,pets:await petsFor(env,owner.id,!self),badges:await publicPassportBadges(env,owner.id),own_profile:!!self});
 }
 const user=await getUser(request,env);
 if(!user)return respond({error:'Sign in to use your mascot sanctuary.'},401);
 // Only the new inventory route can fail closed while its additive migration is pending.
 if(path==='/api/mascot-pets/provisions'||path.startsWith('/api/mascot-pets/provisions/')){
  try{return await handleMascotProvisions(request,env,url,user,{json,rateLimit,origin})}
  catch(error){console.warn('mascot_provisions_unavailable',String(error).slice(0,160));return respond({error:'The Sanctuary pantry is temporarily unavailable.'},503)}
 }
 const arenaResponse=await handleMascotArena(request,env,url,user,{json,rateLimit,origin});
 if(arenaResponse)return arenaResponse;
 const adventureResponse=await handleMascotAdventures(request,env,url,user,{json,rateLimit,origin,petLevel,speciesCatalog:MASCOT_SPECIES});
 if(adventureResponse)return adventureResponse;
 const passportResponse=await handleMascotPassport(request,env,url,user,{json,rateLimit,origin});
 if(passportResponse)return passportResponse;
 const roomResponse=await handleMascotRoom(request,env,url,user,{json,rateLimit,origin});
 if(roomResponse)return roomResponse;
 const furnitureResponse=await handleMascotFurniture(request,env,url,user,{json,rateLimit,origin,petLevel});
 if(furnitureResponse)return furnitureResponse;
 if(path==='/api/mascot-pets/me'&&request.method==='GET'){
  const [pets,bank,inventory]=await Promise.all([petsFor(env,user.id),walletFor(env,user),
    env.DB.prepare('SELECT sku,acquired_at FROM mascot_wardrobe WHERE user_id=? ORDER BY acquired_at DESC').bind(user.id).all()]);
  const level=Math.max(1,...pets.map(x=>x.level));
  return respond({pets,max_owned:LIMIT,wallet_balance:bank,wardrobe:inventory.results||[],
    sanctuary_level:level,accessories:shop,starter_price:0});
 }
 if(!['POST','PATCH','PUT','DELETE'].includes(request.method))return respond({error:'Unsupported pet request.'},405);
 if(!await rateLimit(env,request,'mascot-pet-actions',30,60,user.id))
  return respond({error:'Your sanctuary needs a moment. Try again shortly.'},429);
 let body={};try{body=await request.json()}catch{return respond({error:'Invalid JSON.'},400);}
 if(!body||typeof body!=='object'||Array.isArray(body))return respond({error:'Invalid pet request.'},400);
 if(path==='/api/mascot-pets/care-all'&&request.method==='POST'){
  const kind=typeof body.action==='string'?body.action:'';
  if(kind==='needed'){
   const changes=await careByNeed(env,user.id,Date.now());
   await advanceCareQuests(env,user.id,changes);
   const breakdown=Object.fromEntries(Object.keys(CARE).map(action=>[action,changes.filter(change=>change.kind===action).length]));
   const summary=Object.entries(breakdown).filter(([,count])=>count).map(([action,count])=>({feed:'Fed',play:'Played with',rest:'Settled to rest'}[action]+' '+count)).join(' · ');
   return respond({ok:true,action:kind,cared_for:changes.length,breakdown,
    xp_awarded:changes.reduce((total,change)=>total+CARE[change.kind].xp,0),
    bond_awarded:changes.reduce((total,change)=>total+CARE[change.kind].bond,0),
    message:summary?summary+'.':'Nobody has a low need with care available right now.'});
  }
  if(!Object.hasOwn(CARE,kind))return respond({error:'Choose feed, play, rest, or care by need.'},400);
  const rule=CARE[kind];
  const stamp=new Date().toISOString(),cutoff=new Date(Date.now()-rule.seconds*1000).toISOString();
  // One conditional D1 update for the entire collection: no per-pet browser request
  // flood, no double XP for cooldowns, and always scoped to the authenticated owner.
  const updated=await env.DB.prepare(
   'UPDATE mascot_pets SET '+rule.column+'=?,experience=MIN(experience+?,500000),bond_experience=MIN(bond_experience+'+rule.bond+',500000)'+harvestFeedSQL(kind)+' WHERE user_id=? AND ('+rule.column+' IS NULL OR '+rule.column+'<=?) RETURNING id'
  ).bind(stamp,rule.xp,user.id,cutoff).all();
  const changed=(updated.results||[]).map(row=>Number(row.id)).filter(id=>Number.isSafeInteger(id)&&id>0);
  await advanceCareQuests(env,user.id,changed.map(id=>({id,kind})));
  return respond({ok:true,action:kind,cared_for:changed.length,xp_awarded:changed.length*rule.xp,
   bond_awarded:changed.length*rule.bond,message:changed.length?'Cared for '+changed.length+' companions. Each earned '+rule.xp+' XP and '+rule.bond+' bond.':'Everyone is on cooldown for '+kind+'.'});
 }
 if(path==='/api/mascot-pets/adopt'&&request.method==='POST'){
  const species=typeof body.species==='string'?BY_ID.get(body.species):null;
  if(!species)return respond({error:'Choose an available sanctuary mascot.'},400);
  if(species.exclusive)return respond({error:'This special companion is awarded directly and cannot be adopted from the public catalog.'},403);
  const nickname=body.nickname===undefined?species.name:nameOf(body.nickname);
  if(!nickname)return respond({error:'Pet names must be 1–28 simple characters.'},400);
  const pending=await env.DB.prepare("SELECT id FROM mascot_rescue_eggs WHERE user_id=? AND species=? AND status='incubating'").bind(user.id,species.id).first();
  if(pending)return respond({error:'An egg for this species is incubating. Hatch it instead of spending Cinders.'},409);
  const countRow=await env.DB.prepare('SELECT COUNT(*) AS count,MAX(experience) AS max_xp FROM mascot_pets WHERE user_id=?').bind(user.id).first();
  const count=Number(countRow?.count||0),rank=petLevel(countRow?.max_xp||0);
  if(count>=LIMIT)return respond({error:'All '+LIMIT+' species are already in your collection.'},409);
  if(count===0&&!FREE_STARTER_SPECIES.includes(species.id))return respond({error:'Choose one of the eight free starter companions for your first rescue.'},409);
  if(count>0&&rank<species.unlock_level)return respond({error:'Train a companion to level '+species.unlock_level+' before this rescue.'},409);
  const price=petMarketPrice(species.id,count);
  if(price>0&&await walletFor(env,user)<price)return respond({error:'Not enough Cinders. Earn more in the arcade or daily wallet rewards.'},409);
  try{
   await env.DB.prepare('INSERT INTO mascot_acquisitions(user_id,species,nickname,cost_cinders,acquired_at) VALUES(?,?,?,?,?)')
    .bind(user.id,species.id,nickname,price,new Date().toISOString()).run();
  }catch(error){console.warn('mascot_adoption_rejected',String(error).slice(0,160));return respond({error:'Rescue unavailable: already owned, locked, or insufficient Cinders.'},409)}
  const pet=await env.DB.prepare(ownSelect+' WHERE user_id=? AND species=?').bind(user.id,species.id).first();
  return respond({ok:true,pet:serializePet(pet),paid_cinders:price,message:'Welcome home, '+nickname+'!'},201);
 }
 if(path==='/api/mascot-pets/accessories/buy'&&request.method==='POST'){
  const item=typeof body.sku==='string'?PET_ACCESSORIES[body.sku]:null;
  if(!item)return respond({error:'Unknown accessory.'},400);
  if(item.premium)return respond({error:'This premium cosmetic requires verified Stripe checkout.'},400);
  if(await walletFor(env,user)<item.cinders_price)return respond({error:'Not enough Cinders for this accessory.'},409);
  try{await env.DB.prepare('INSERT INTO mascot_item_purchases(user_id,sku,cost_cinders,created_at) VALUES(?,?,?,?)')
   .bind(user.id,item.sku,item.cinders_price,new Date().toISOString()).run();}
  catch(error){console.warn('mascot_accessory_rejected',String(error).slice(0,160));return respond({error:'Accessory already owned, or insufficient Cinders.'},409)}
  return respond({ok:true,sku:item.sku,message:item.name+' added to your wardrobe.'},201);
 }
 const equipment=path.match(/^\/api\/mascot-pets\/(\d+)\/equipment$/);
 if(equipment&&['PUT','DELETE'].includes(request.method)){
  const petId=Number(equipment[1]);
  if(!Number.isSafeInteger(petId)||petId<1)return respond({error:'Invalid pet.'},400);
  const pet=await env.DB.prepare('SELECT id FROM mascot_pets WHERE id=? AND user_id=?').bind(petId,user.id).first();
  if(!pet)return respond({error:'Not your companion.'},404);
  const slot=String(body.slot||'');
  if(!['head','eyes','neck','aura'].includes(slot))return respond({error:'Invalid accessory slot.'},400);
  if(request.method==='DELETE'){
   await env.DB.prepare('DELETE FROM mascot_equipment WHERE user_id=? AND pet_id=? AND slot=?').bind(user.id,petId,slot).run();
   return respond({ok:true,message:'Accessory removed.'});
  }
  const item=typeof body.sku==='string'?PET_ACCESSORIES[body.sku]:null;
  if(!item||item.slot!==slot)return respond({error:'Accessory does not fit that slot.'},400);
  try{await env.DB.prepare(
    'INSERT INTO mascot_equipment(user_id,pet_id,slot,sku,equipped_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id,pet_id,slot) DO UPDATE SET sku=excluded.sku,equipped_at=excluded.equipped_at'
   ).bind(user.id,petId,slot,item.sku,new Date().toISOString()).run();}
  catch{return respond({error:'Unlock this accessory in your wardrobe before equipping it.'},409)}
  return respond({ok:true,message:item.name+' equipped.'});
 }
 const match=path.match(/^\/api\/mascot-pets\/(\d+)\/(care|interact|nickname|feature)$/);
 if(!match)return respond({error:'Unknown pet action.'},404);
 const id=Number(match[1]);if(!Number.isSafeInteger(id)||id<=0)return respond({error:'Invalid pet.'},400);
 const existing=await env.DB.prepare(ownSelect+' WHERE id=? AND user_id=?').bind(id,user.id).first();
 if(!existing)return respond({error:'Your mascot was not found.'},404);
 const action=match[2];
 if(action==='interact'&&request.method==='POST'){
  const kind=String(body.action||'');
  if(!Object.hasOwn(INTERACTIONS,kind))return respond({error:'Choose talk, cuddle, or groom.'},400);
  const rule=INTERACTIONS[kind];
  const now=Date.now(),stamp=new Date(now).toISOString(),cutoff=new Date(now-rule.seconds*1000).toISOString();
  const pet=await env.DB.prepare(
   'UPDATE mascot_pets SET bond_experience=MIN(bond_experience+? ,500000),'+rule.column+'=? WHERE id=? AND user_id=? AND ('+rule.column+' IS NULL OR '+rule.column+'<=?) RETURNING *'
  ).bind(rule.bond,stamp,id,user.id,cutoff).first();
  if(!pet){
   const current=await env.DB.prepare(ownSelect+' WHERE id=? AND user_id=?').bind(id,user.id).first();
   return respond({error:'That little ritual needs a breather.',pet:serializePet(current)},429);
  }
  const reply=petActionReply(pet,kind,rule.bond,'bond');
  return respond({ok:true,pet:serializePet(pet),bond_awarded:rule.bond,...reply});
 }
 if(action==='nickname'&&request.method==='PATCH'){
  const nickname=nameOf(body.nickname);
  if(!nickname)return respond({error:'Pet names must be 1–28 simple characters.'},400);
  const pet=await env.DB.prepare('UPDATE mascot_pets SET nickname=? WHERE id=? AND user_id=? RETURNING *').bind(nickname,id,user.id).first();
  return respond({ok:true,pet:serializePet(pet)});
 }
 if(action==='feature'&&request.method==='PUT'){
  await env.DB.batch([
   env.DB.prepare('UPDATE mascot_pets SET featured=0 WHERE user_id=? AND featured=1').bind(user.id),
   env.DB.prepare('UPDATE mascot_pets SET featured=1 WHERE user_id=? AND id=?').bind(user.id,id)
  ]);
  const pet=await env.DB.prepare(ownSelect+' WHERE id=? AND user_id=?').bind(id,user.id).first();
  return respond({ok:true,pet:serializePet(pet)});
 }
 if(action==='care'&&request.method==='POST'){
  const kind=String(body.action||'');
  if(!Object.hasOwn(CARE,kind))return respond({error:'Choose feed, play, or rest.'},400);
  const rule=CARE[kind];
  const now=Date.now(),stamp=new Date(now).toISOString(),cutoff=new Date(now-rule.seconds*1000).toISOString();
  const pet=await env.DB.prepare(
   'UPDATE mascot_pets SET '+rule.column+'=?,experience=MIN(experience+?,500000),bond_experience=MIN(bond_experience+'+rule.bond+',500000)'+harvestFeedSQL(kind)+' WHERE id=? AND user_id=? AND ('+rule.column+' IS NULL OR '+rule.column+'<=?) RETURNING *'
  ).bind(stamp,rule.xp,id,user.id,cutoff).first();
  if(!pet){
   const current=await env.DB.prepare(ownSelect+' WHERE id=? AND user_id=?').bind(id,user.id).first();
   return respond({error:'Your companion needs a short cooldown.',pet:serializePet(current)},429);
  }
  try{await careQuestProgress(env,user.id,id,kind)}catch(error){console.error('sanctuary_quest_progress',error)}
  const reply=petActionReply(pet,kind,rule.xp,'XP');
  return respond({ok:true,pet:serializePet(pet),...reply,bond_awarded:rule.bond,message:reply.message+' +'+rule.bond+' bond.'+(pet.species===HARVEST_ID&&kind==='feed'?' +5 Pumpkin Essence.':'')});
 }
 return respond({error:'Unsupported pet action.'},405);
}
