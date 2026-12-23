"""How-to guides for our own games. build_pages.py turns each one into /guides/<game id>/.

Every number here was read from the game's code (originals/<id>/game.js). If a game's rules change, change its guide too.
A guide is {title, desc, intro, parts}. A part is (heading, [blocks]); a block is a paragraph (str),
a bullet list (list) or a table (tuple of rows, first row = headings).
"""
GUIDES = {
'balloon-kaboom': dict(
  title='Balloon Kaboom Guide: Power Darts, Bosses and Three Stars',
  desc='How to get three stars in Balloon Kaboom: when to swap darts, what each power dart costs, how to beat all four bosses and get further in Rush.',
  intro='Balloon Kaboom has 48 levels, four bosses, a daily board and a 90 second rush. This guide covers how stars work, what to spend coins on and how each boss is beaten.',
  parts=[
  ('How stars work', ['Your stars are simply the lives you have left when the board is clear. Finish with all three lives for three stars, two lives for two, and one life for one. The third miss ends the level, so a careful throw is always worth more than a fast one.']),
  ('Clear more with each dart', [[
    'Aim for the balloons that hold others up. Anything left with nothing holding it floats away, and you earn a bonus for it. You also get a coin for every three balloons cut loose.',
    'Tap NEXT to swap to your other dart. Swapping is free, so check both colours before you throw.',
    'Bounce darts off the side walls to reach bunches tucked behind others.',
    'Hit six bunches in a row without a miss and you get a free rainbow dart, which matches any colour.',
    'Any dart sets off a kaboom balloon or a star balloon. The star clears one whole colour from the board.',
    'Silver and frozen balloons need two hits. Popping next to ice melts it as well.']]),
  ('The three power darts', [
    (('Dart', 'Coins', 'Best for'), ('Paint', '15', 'Turning a bunch into the colour of your dart, to join two big groups'), ('Fire', '25', 'Burning straight through up to four bunches in a line'), ('Triple', '30', 'Three rainbow darts at once, for a messy board')),
    'The power darts open up after level 2. Changed your mind? Tap the power button again before you throw and the coins come back. The two side darts of a triple never cost you a life if they miss.']),
  ('How to beat the four bosses', [[
    '<b>Level 12, King Balloon:</b> match his colour. Swap darts if the one you are holding is wrong.',
    '<b>Level 24, the dragon:</b> pop the coloured balloons of his body first, then go for the head.',
    '<b>Level 36, the clown:</b> hit one of the bombs he is juggling to hurt him, and shoot falling bombs before they land.',
    '<b>Level 48, the ice king:</b> aim through the gaps between the spinning stars.',
    'A fire dart does double damage to a boss, so save 25 coins before each one.']]),
  ('Rush and daily board', ['In Rush you start with 90 seconds. Clearing a board adds 12 seconds and popping a present adds 5, but every miss costs 4. The daily board is the same for everybody and changes each day. Play it on days in a row to build a streak.']),
  ('Toys and new darts', ['Winning every third level puts a toy on the prize shelf, 16 in all. Stars unlock new looks for your darts at 12, 30, 55, 85 and 120 stars.'])]),

'bubble-pop-blast': dict(
  title='Bubble Pop Blast Tips: Free Power-Ups, Big Drops and Bosses',
  desc='Bubble Pop Blast tips: use your free power-ups on every level, push the ceiling back up with big drops, hatch eggs and beat the four bosses.',
  intro='Bubble Pop Blast has 48 levels in four worlds. These tips explain the things the game does not spell out, like how to push the ceiling back up and how stars are worked out.',
  parts=[
  ('Use your free power-ups', ['Every level gives you one fire, one rainbow and one bomb shot for free. They do not carry over to the next level, so use them. After the free one, they cost coins.',
    (('Power-up', 'Coins after the free one'), ('Rainbow', '15'), ('Fire', '25'), ('Bomb', '30'))]),
  ('Drop, do not just pop', [[
    'Bubbles that fall score twice as much as bubbles you pop.',
    'Drop 10 or more at once and the ceiling goes back up a row. You also get coins.',
    'Look for a small group near the top that holds up a big cluster, and cut that.',
    'Bounce shots off the walls to reach the top early.']]),
  ('Watch the miss counter', ['A shot that pops nothing counts as a miss. After four to six misses, depending on the level, the ceiling comes down a row. If you have no good match, tap the next bubble to swap first.']),
  ('How to get three stars', ['Stars depend on how many shots you use. Each level has its own target, and beating it gives three stars. Big drops are the quickest way there, because one shot can free several birds.']),
  ('Special bubbles', [[
    '<b>Bomb:</b> pops everything around it when something next to it pops.',
    '<b>Lightning:</b> clears its whole row.',
    '<b>Stone:</b> never pops, so you have to drop it.',
    '<b>Ice:</b> pop a bubble next to it to melt it.',
    '<b>Stripy:</b> changes colour, so check it just before you shoot.',
    '<b>Egg:</b> does not match with anything. Cut it loose and let it fall to hatch it.']]),
  ('Beating the bosses', ['Bosses wait at levels 12, 24, 36 and 48: a crow, a squid, a storm cloud and an owl. Each one takes five hits and hides behind a ring of bubbles. Open a path on one side, then keep shooting through that gap.']),
  ('Daily board and Bubble Storm', ['Your first win on the daily board each day gives 20 extra coins. In Bubble Storm new rows never stop coming, so keep the board short and save your free shots for when it gets low.'])]),

'monster-tamer': dict(
  title='Monster Tamer Guide: Type Chart and Catching Tips',
  desc='Monster Tamer guide with the full type chart, the best way to catch monsters, where to find each one and how to beat all five tamers.',
  intro='Monster Tamer has 13 monsters, five zones and five tamers to beat. Knowing which type beats which is most of the battle.',
  parts=[
  ('Type chart', [
    (('Type', 'Strong against', 'Weak against'), ('Leaf', 'Water, Rock', 'Fire'), ('Fire', 'Leaf', 'Water, Rock'), ('Water', 'Fire, Rock', 'Leaf, Spark'), ('Spark', 'Water', 'Rock'), ('Rock', 'Fire, Spark', 'Leaf, Water')),
    'A strong move does double damage and a weak one does half. A monster also hits a little harder with moves of its own type.']),
  ('How catching works', [[
    'The lower the wild monster’s health, the better your chance. At full health an orb works about 15 times in 100. With hardly any health left it is close to 90.',
    'Finish weakening it with TACKLE, which has no type and will not do double damage by surprise.',
    'If the orb fails, the wild monster gets a turn. Have enough health to take a hit.',
    'Orbs cost $15 at the red tent, and healing there is free.',
    'You carry six monsters. Any more you catch go to the ranch.']]),
  ('Where to go and what to bring', [
    (('Zone', 'Tamer', 'Good types to bring'), ('Sunny Meadow (levels 2 to 4)', 'Ranger Pip', 'Fire for Mossbun, Rock for Zappit'), ('Riverbank (levels 5 to 7)', 'Fisher Mae', 'Spark, plus Fire for Thornox'), ('Crystal Cave (levels 8 to 10)', 'Miner Gus', 'Water or Leaf, plus Rock for Voltwing'), ('Ember Volcano (levels 11 to 13)', 'Chef Blaze', 'Water or Rock'), ('Storm Peak (levels 14 to 16)', 'Champion Nova', 'A mix of types')),
    'Catch a Zappit and a Pebblo in the first zone. Spark helps right away at the Riverbank, and Rock is useful against Miner Gus’s Voltwing and all of Chef Blaze’s team.']),
  ('Beating Champion Nova', ['Nova sends out Tidaloo, Voltwing and Thornox at level 17 and Cindercat at level 18. Use Spark or Leaf on Tidaloo, Rock on Voltwing, Fire on Thornox, and Water or Rock on Cindercat. Heal at the tent first.']),
  ('Level up faster', [[
    'Every monster still standing gets some experience, not just the one that fought, so keep the whole team healthy.',
    'Tamer battles give more experience than wild ones.',
    'Monsters learn a much stronger move of their own type at level 8.',
    'If your whole team faints you lose half your coins. Spend them on orbs before a hard fight.']])]),

'tiny-farm-valley': dict(
  title='Tiny Farm Valley Guide: Best Crops for Every Season',
  desc='Tiny Farm Valley guide: the best crop for every season, the last day you can plant each one, when to buy sprinklers and how to fix the windmill.',
  intro='Each season in Tiny Farm Valley lasts 10 days, and crops from the old season wilt when it changes. This guide shows what to plant, when to stop planting and what to buy first.',
  parts=[
  ('When to plant each crop', [
    (('Crop', 'Days to grow', 'Last day to plant'),
     ('Turnip (spring)', '2', 'Day 8'), ('Carrot (spring)', '3', 'Day 7'), ('Strawberry (spring)', '5, then every 2', 'Day 5'),
     ('Sunflower (summer)', '4', 'Day 6'), ('Tomato (summer)', '4, then every 2', 'Day 6'), ('Corn (summer)', '5', 'Day 5'),
     ('Eggplant (fall)', '4, then every 2', 'Day 6'), ('Grape (fall)', '5, then every day', 'Day 5'), ('Pumpkin (fall)', '6', 'Day 4')),
    'A crop only grows on a day you water it, so one missed day pushes everything back. Strawberries, tomatoes, eggplants and grapes keep growing back and give one or two each time, so plant those on day 1.']),
  ('What each crop earns', [
    (('Crop', 'Seed', 'Sells for'), ('Turnip', '$10', '$24'), ('Carrot', '$15', '$38'), ('Strawberry', '$40', '$30 each'), ('Sunflower', '$20', '$55'), ('Tomato', '$25', '$22 each'), ('Corn', '$30', '$70'), ('Eggplant', '$25', '$30 each'), ('Grape', '$35', '$28 each'), ('Pumpkin', '$50', '$170'))]),
  ('Your first spring', [[
    'You start with $150, six turnip seeds and two carrot seeds. Get them all in the ground on day 1.',
    'Watch the clock. Each day lasts 75 seconds, then night falls by itself.',
    'Hold and drag to till, plant or water several squares in one go.',
    'Rain waters every tilled square for you.']]),
  ('What to buy first', [
    (('Item', 'Price', 'What you get'), ('Sprinkler', '$120', 'Waters the 8 squares around it every morning'), ('Bigger field', '$250, then $500', 'More squares to plant'), ('Chicken coop', '$300', 'One chicken. An egg sells for $15'), ('Cow barn', '$700', 'One cow. Milk sells for $40')),
    'Put a sprinkler in the middle of a 3 by 3 block, with crops on the other eight squares. It saves you a lot of time every day.']),
  ('Sell to the town first', ['Town requests pay about 60% more than the shipping bin. There are up to three at a time and each lasts five days, so look at TOWN before you tap SHIP. Requests are cleared when the season changes.']),
  ('Fixing the old windmill', ['The windmill costs $3000. You can pay in parts of up to $500, so there is no need to save it all up. Fall is the best time to earn it, as each pumpkin makes $120 after the cost of the seed.'])]),

'tower-keep': dict(
  title='Tower Keep Guide: Best Towers, Upgrade Costs and Boss Waves',
  desc='Tower Keep guide: what each tower is good at, what upgrades cost, how armour works and how to get past the boss goblins on every fifth wave.',
  intro='Tower Keep has three maps with 20 waves each. You start with 120 gold and 20 lives. Here is how the towers compare and how to spend your gold well.',
  parts=[
  ('The four towers', [
    (('Tower', 'Price', 'Upgrades', 'What it does'), ('Archer', '$30', '$27, then $54', 'Fast, cheap shots at one enemy'), ('Cannon', '$55', '$49, then $99', 'Slow shots that hit everything close together'), ('Frost', '$45', '$40, then $81', 'Slows enemies for two seconds'), ('Magic', '$80', '$72, then $144', 'Long range. Jumps to 2, 3, then 4 enemies')),
    'Selling a tower gives back 60% of what you spent on it, so a misplaced tower is not a disaster.']),
  ('Know the enemies', [[
    '<b>Goblins</b> come in every wave.',
    '<b>Wolves</b> arrive from wave 3. They are weak but quick.',
    '<b>Trolls</b> arrive from wave 6. Their armour takes 4 off every hit, so a basic archer’s 6 damage drops to 2.',
    '<b>Boss goblins</b> come on waves 5, 10, 15 and 20. Armour takes 3 off each hit, and one that gets through costs five lives.']]),
  ('Beat armour with big hits', ['Armour is taken off each hit, so many small hits lose a lot and one big hit loses little. Use cannons and magic towers for trolls and bosses, and upgrade your archers instead of building lots of basic ones. A fully upgraded archer does 16 damage a shot.']),
  ('Where to build', [[
    'Build on the inside of a bend, where the road stays in range for longer.',
    'Put frost towers next to your strongest towers, so slowed enemies spend more time being hit.',
    'Tap a tower to see how far it can reach.',
    'Towers always aim at the enemy closest to your keep.']]),
  ('Spend before you press WAVE', ['The next wave never starts until you press the button, so take your time between waves. You earn gold for each enemy and a bonus for clearing the wave, which grows as you go. The top bar says BOSS NEXT when a boss is coming.'])]),

'whisker-survivors': dict(
  title='Whisker Survivors Guide: All 7 Weapon Evolutions',
  desc='Every weapon evolution in Whisker Survivors, how to unlock Socks and Midnight, how to open the other maps and tips to survive all ten minutes.',
  intro='The secret to lasting ten minutes in Whisker Survivors is evolving your weapons. Here is every pair you need, plus how to unlock the other cats and maps.',
  parts=[
  ('All seven evolutions', ['Take a weapon to level 6 and own at least one level of its matching power. The evolution is then offered the next time you level up or open a chest.',
    (('Weapon', 'Matching power', 'Becomes'), ('Claw Swipe', 'Sharp Claws', 'Tiger Storm'), ('Yarn Ball', 'Quick Paws', 'Yarn Frenzy'), ('Fish Orbit', 'Sniffer', 'Shark Ring'), ('Catnip Cloud', 'Nine Lives', 'Catnip Jungle'), ('Laser Dot', 'Zoomies', 'Disco Laser'), ('Loud Bell', 'Thick Fur', 'Grand Gong'), ('Furball', 'Lucky Tail', 'Hairy Meteor'))]),
  ('Plan your four weapons', ['You can only carry four weapons, so choose ones you want to evolve. Put levels into one weapon until it reaches level 6 rather than spreading them around. You only need one level of the matching power, so pick it up whenever it is offered.']),
  ('Bosses and chests', ['A boss arrives every two minutes. Each one drops a chest, which gives a free power, and milk, which heals 30 health. Try to have a weapon at level 6 when a boss falls, so the chest can evolve it.']),
  ('Things to pick up', [[
    'Milk heals you.',
    'The magnet pulls in every treat on the map.',
    'The bomb hurts everything near you, so save it for when you are surrounded.',
    'Glowing gold enemies also drop a chest.']]),
  ('Unlocking cats and maps', [
    (('Unlock', 'How'), ('Socks', 'Beat 300 enemies in total. Starts with Yarn Ball and is the fastest'), ('Midnight', 'Beat 1200 enemies in total. Starts with Laser Dot and does 20% more damage'), ('Snow Park', 'Get two stars in the Garden'), ('Night Alley', 'Get two stars in the Snow Park')),
    'You earn stars for surviving 3, 6 and 10 minutes, so two stars means lasting six minutes. Enemies you beat are added up across all your games, so even a short run helps.'])]),

'robot-rumble': dict(
  title='Robot Rumble Guide: Parts, Weapons and Three Stars',
  desc='Robot Rumble guide: how each weapon works, when every part unlocks, what to watch for in the four arenas and how to earn three stars.',
  intro='In Robot Rumble you build a bot and fight 12 rivals across four arenas. This guide covers what each part does and when you unlock it.',
  parts=[
  ('Weapons', [
    (('Weapon', 'Unlocks after', 'How to use it'), ('Spinner', 'Start', 'Drive into them. The faster you hit, the more it hurts'), ('Hammer', 'Start', 'Press for 20 damage, once a second'), ('Flipper', '1 win', 'Low damage, but throws rivals a long way'), ('Saw', '2 wins', 'Keep touching them to grind their armour down'), ('Flamer', '6 wins', 'Hold to roast. It runs out of fuel, so use short bursts'), ('Drill', '9 wins', 'Press to lunge for 28 damage, the biggest single hit'))]),
  ('Wheels, treads and more', [[
    '<b>Wheels:</b> a good all-rounder to start with.',
    '<b>Treads:</b> slow but heavy, so you are harder to push.',
    '<b>Hover (3 wins):</b> the fastest. It floats over pits and ignores conveyor belts, but it slides a lot.',
    '<b>Spider legs (8 wins):</b> turns quickest and grips well, even on ice.']]),
  ('Armour', [
    (('Armour', 'Health', 'Unlocks after'), ('Light', '100', 'Start'), ('Medium', '140', 'Start'), ('Heavy', '185', '4 wins'), ('Spiked', '150', '10 wins')),
    'Heavier armour is harder to push around. Spiked armour hurts whoever hits you.']),
  ('Use the pits', ['There are two pits in every round and they move each time. A bot that falls in loses straight away, however much health it has left. Get your rival between you and a pit, then hit them. A flipper works very well for this.']),
  ('The four arenas', [[
    '<b>Steel Yard:</b> stay away from the spikes in the middle of the top and bottom walls.',
    '<b>Foundry:</b> the flame vents glow before they fire. Move off when you see it.',
    '<b>Ice Rink:</b> most bots slide, so brake early. Hover and spider legs are not affected.',
    '<b>Neon Roof:</b> the belts push you sideways unless you hover.']]),
  ('How to get three stars', ['Win both rounds without losing one, and lose less than one full bar of health across the two. Losing more health gives two stars, and dropping a round gives one. Green repair kits give back 25 health, so grab them even when you are ahead.'])]),

'rocket-builder': dict(
  title='Rocket Builder Guide: How to Reach Orbit',
  desc='How to reach orbit in Rocket Builder: what LIFT and DELTA-V mean, which parts to buy first and when to lean into your gravity turn.',
  intro='Getting to space in Rocket Builder is one thing. Staying up there is another. Here is what the numbers mean and how to make it to orbit.',
  parts=[
  ('What the numbers mean', [[
    '<b>LIFT</b> has to be above 1 or the rocket is too heavy to take off. Green, above 1.15, is a good place to be.',
    '<b>DELTA-V</b> is how much speed your whole rocket can add. The builder says SPACE READY above 1500 and ORBIT READY above 2300.',
    '<b>UPPER LIFT</b> shows whether your higher stages are strong enough. Keep it out of the red.']]),
  ('What to buy first', [
    (('Part', 'Price', 'Why'), ('Medium tank', '$120', 'More than twice the fuel of the small one'), ('Flare engine', '$160', 'More than twice the push, so it can lift bigger tanks'), ('Second stage', '$300', 'Drops the empty bottom half so the rest flies further'), ('Void engine', '$900', 'Gets the most from its fuel, but only high up')),
    'Buy a tank and an engine together. A bigger tank on a small engine can push LIFT below 1. Keep the Void engine for an upper stage, because it is very weak near the ground.']),
  ('Earn coins faster', ['Every flight pays about one coin for each 40 metres you climb. The first time you reach a new height there is a bonus too.',
    (('Goal', 'Height', 'First-time bonus'), ('Clouds', '2 km', '$60'), ('High Sky', '10 km', '$150'), ('Edge of Space', '25 km', '$300'), ('Space', '40 km', '$600'), ('Orbit', 'Above 40 km', '$1500'), ('Deep Space', '200 km', '$3000'))]),
  ('How to reach orbit', [[
    'Go more or less straight up at first. The air is thick near the ground and slows you down.',
    'Lean right little by little as you climb. This is called a gravity turn.',
    'An ORBIT bar appears once you pass 15 km. It fills with sideways speed, not height.',
    'Above 40 km, keep leaning over and burn until the bar is full. You need a sideways speed of roughly 1200.',
    'If you get past 40 km but the bar stays low, lean over sooner next time. If you never get that high, lean later or add more fuel.']]),
  ('Small things that help', ['A sleeker nose cone cuts through the air better, and bigger fins make steering quicker. Stages drop off by themselves when they are empty, so you do not have to press anything.'])]),

'dragon-hatchery': dict(
  title='Dragon Hatchery Guide: Eggs, Training and Every Cup',
  desc='Dragon Hatchery guide: which egg to buy, when to feed and train, how to save stamina in a race and how to win the Bronze to Crystal cups.',
  intro='Raise your dragon well in Dragon Hatchery and the races get a lot easier. This guide covers eggs, training and how to fly a clean race.',
  parts=[
  ('Which egg to buy', [
    (('Egg', 'Price', 'Speed', 'Stamina', 'Agility'), ('Ember', '$60', '2', '1', '1'), ('Tide', '$60', '1', '2', '1'), ('Moss', '$60', '1', '1', '2'), ('Gale', '$250', '3', '2', '2'), ('Storm', '$500', '3', '3', '3'), ('Prism', '$1200', '4', '4', '4')),
    'You start with an Ember. These numbers are a head start added on top of training, so Prism is the best dragon in the end. Your nest holds four dragons.']),
  ('Feed first, then train', [[
    'A baby can only train each stat to 4, a teen to 7 and an adult to 10.',
    'Food costs $10. It takes three meals to become a teen and six more to become an adult, $90 in all.',
    'Training uses one energy and a race uses two. A dragon holds five and gets one back every 15 seconds.',
    'Resting dragons get energy back too, so with two dragons you can train one while the other rests.']]),
  ('What each stat does', [[
    '<b>Speed</b> makes you faster all the time. Train it first.',
    '<b>Stamina</b> lets you flap for longer and rest for less.',
    '<b>Agility</b> makes ring boosts longer and stronger, and storm clouds slow you for less time.']]),
  ('How to fly a race', [[
    'Hold to flap and let go to glide. Flapping uses stamina and gliding brings it back, so use short holds.',
    'Go through the gold rings. Each one makes you almost half as fast again for about a second.',
    'Storm clouds cut your speed in half. Miss a ring if you have to, but do not hit a cloud.',
    'Never touch the ground. You move at about half speed down there.']]),
  ('The four cups', [
    (('Cup', 'First', 'Second', 'Third'), ('Bronze', '$60', '$30', '$15'), ('Silver', '$150', '$70', '$30'), ('Gold', '$350', '$150', '$60'), ('Crystal', '$800', '$300', '$100')),
    'You have to win a cup to open the next one. You can race a cup again after winning it, and it still pays, which is a good way to save for a better egg.'])]),

'star-trader': dict(
  title='Star Trader Guide: Best Trade Routes and Upgrades',
  desc='Star Trader guide: what every planet sells cheaply and pays most for, a strong early trade route, how to handle pirates and what to upgrade.',
  intro='You have 500 credits and 50 days to make a fortune in Star Trader. Every planet makes something cheaply and wants something badly, so here is the full list.',
  parts=[
  ('What each planet buys and sells', [
    (('Planet', 'Cheap here', 'Pays extra for'), ('Krax', 'Ore', 'Food, Meds'), ('Olumbra', 'Food', 'Tech, Ore'), ('Pellis', 'Ice', 'Food, Meds'), ('Zentari (shipyard)', 'Tech', 'Ore, Ice'), ('Mirabo', 'Nothing', 'Gems, Food, Ice'), ('Quill', 'Gems', 'Ice, Food'), ('Thessa (shipyard)', 'Meds', 'Tech, Food'), ('Arven', 'Nothing', 'Meds, Tech, Food')),
    'Goods cost a bit over half the normal price where they are made and about one and a half times as much where they are wanted. Prices wobble a little every day.']),
  ('What goods are worth', [
    (('Goods', 'Where it is made', 'Normal price', 'Where it is wanted'), ('Food', 'About 11', '20', 'About 30'), ('Ice', 'About 18', '32', 'About 48'), ('Ore', 'About 26', '48', 'About 72'), ('Meds', 'About 52', '95', 'About 142'), ('Tech', 'About 82', '150', 'About 225'), ('Gems', 'About 148', '270', 'About 405')),
    'You get a little less when you sell than the price on show, so do not trade back and forth for tiny gains.']),
  ('A good way to start', [[
    'You begin on Olumbra, where food is cheap. Fill your hold with it.',
    'Quill pays extra for food and sells gems cheaply, so take it there and swap it for gems.',
    'Fly the gems to Mirabo, which is close to Quill and pays the most for them.',
    'When you can afford it, add the Zentari to Thessa run: tech one way, then medicine on to Arven.']]),
  ('Read the news', ['A shortage can more than double a price, and a glut can cut it in half. Both last four to eight days, so check how long the trip takes before you chase one.']),
  ('Pirates', ['You can pay or try to escape. Without shields, escaping works half the time, and if it fails you lose half of everything you are carrying. Pay if your hold is full of gems. Run if it is empty. Each shield adds 15% to your chance and makes the toll smaller.']),
  ('What to upgrade', [[
    '<b>Bigger hold first:</b> 400 credits for 10 more spaces. It pays for itself quickly once you carry medicine, tech or gems.',
    '<b>Fuel tank:</b> 300 credits. Handy for long trips across the map.',
    '<b>Shields:</b> 500 credits for the first. Worth it once your cargo is expensive.',
    'Stop upgrading near the end. Your score is your credits plus the cargo in your hold, and upgrades do not count.']])]),

'plank-bridge': dict(
  title='Plank Bridge Guide: How to Build Strong, Cheap Bridges',
  desc='Plank Bridge guide: why triangles work, what planks cost, the three-star price for all eight bridges and how to fix a bridge that keeps snapping.',
  intro='A strong bridge in Plank Bridge does not need lots of planks. It needs them in the right places. This guide explains how to spread the weight and build for less.',
  parts=[
  ('Build triangles', ['A square can lean and fold up. A triangle cannot. Lay the road first, then run beams from the road joints to a point above or below and join those points together. You will end up with a zigzag of triangles along the bridge.']),
  ('What planks cost', [[
    'Road costs $90 for each grid square of length, and beams cost $60.',
    'Both are equally strong. Only use road where the wheels go, and beams for everything else.',
    'One plank can be up to four squares long.',
    'Slanted planks are longer, so they cost more than they look.']]),
  ('Three-star prices', ['Finish at or under the three-star price for full marks. You cannot run a test at all if you are over budget.',
    (('Bridge', 'Vehicle', 'Budget', 'Three stars'), ('1. Little Creek', 'Cart', '$1700', '$1300'), ('2. Fox Gully', 'Cart', '$2500', '$1950'), ('3. Mill Stream', 'Truck', '$3100', '$2400'), ('4. Rocky Pass', 'Truck', '$4000', '$3100'), ('5. Deep Ravine', 'Truck', '$3900', '$3000'), ('6. Twin Rocks', 'Bus', '$5400', '$4200'), ('7. Wide River', 'Bus', '$5400', '$4200'), ('8. Grand Canyon', 'Bus', '$5700', '$4400'))]),
  ('If it keeps snapping', [[
    'Watch the test closely. Planks glow red as the strain builds, so you can see which one is about to go.',
    'Add a beam that shares the load at that spot instead of rebuilding everything.',
    'Use the red anchors on the rocks and lower cliffs. A beam from an anchor holds up the middle for very little money.',
    'The middle of a long bridge sags the most, so support it first.']]),
  ('Then make it cheaper', ['Get a bridge that works first. After that, take away one beam at a time and test again. If it still holds, you did not need that beam. UNDO puts it straight back if you did.'])]),

'dungeon-dice': dict(
  title='Dungeon Dice Guide: Every Combo, Dice Face and Boss',
  desc='Dungeon Dice guide: the damage for every combo, which magic faces to pick, what to do at camp and how to beat the Rat King, Bone Knight and Dice Dragon.',
  intro='Dungeon Dice picks your best combo for you, but it is up to you which dice to keep. Here is what every combo is worth and how to build a winning set of dice.',
  parts=[
  ('What every combo does', [
    (('Combo', 'Damage', 'Shield'), ('High roll', 'Your highest die', '0'), ('Pair', 'The two dice added up, plus 2', '0'), ('Two pair', 'All four dice added up, plus 4', '0'), ('Three of a kind', 'The three dice added up, times 2', '0'), ('Small straight (4 in a row)', '10', '10'), ('Full house', 'All dice added up, times 1.3', '6'), ('Big straight (5 in a row)', '22', '12'), ('Four of a kind', 'The four dice added up, times 3', '0'), ('Five of a kind', '45, plus all dice added up', '10')),
    'High numbers matter a lot. Three sixes do 36 damage, but three ones do only 6.']),
  ('Which dice to hold', [[
    'Keep a pair of fives or sixes and reroll the rest.',
    'With four in a row already, stop if you need the shield. A small straight blocks 10.',
    'Look at the enemy’s next move above the fight. If a big hit is coming, a straight or full house may be better than pure damage.',
    'Your shield only lasts for the enemy’s next turn, so do not try to save it up.']]),
  ('The magic faces', [
    (('Face', 'Counts as', 'Extra'), ('Star', 'Any number you need', 'The best face in the game'), ('Fire', '6', 'Burns the enemy for 2'), ('Guard', '3', 'Adds 4 shield'), ('Heart', '1', 'Heals 3')),
    'A new face replaces a 1 or 2 on the die if there is one, so nearly every face makes a die better. Stars and fire are the strongest, because they help you make big matches.']),
  ('Rewards and the camp', [[
    'An extra reroll is worth taking early, because you use it every single turn. You can have up to five rolls.',
    'The reward that turns every 1 into a 6 upgrades all five dice at once.',
    'The third room of each floor is a camp. Rest to get back 40% of your health, or forge and be offered a star. Forge if you are healthy.',
    'Beating a floor’s boss heals 15.']]),
  ('The three bosses', [
    (('Boss', 'Floor', 'Watch out for'), ('Rat King', '1', 'Steady hits, so keep some shield'), ('Bone Knight', '2', 'Armour takes 2 off every attack, so go for one big combo'), ('Dice Dragon', '3', 'Hits hardest of all, and sometimes even harder')),
    'Each boss comes in the sixth room of its floor. Rest at camp if you are low, since there are only two rooms between it and the boss.'])]),
}
