/* Usernames that everybody can see. Letters, numbers, one space at a time; 3 to 12 long. bad() says why a name is refused, or ''.
   The lists hold rude words so that children do not have to read them. Players can also report a name (board.js). */
const ANYWHERE = 'fuck fuk fck phuck shit sh1t cunt cock dick d1ck penis vagina pussy bitch bastard wank twat slut whore whor rape rapist porn nigger nigga nigg faggot fagot retard tranny spastic paedo pedo nazi hitler kkk boob titties testicle dildo orgasm jizz bollock arsehole asshole buttsex blowjob suicide killyour killmy sexy hentai incest molest terrorist heroin cocaine clitoris erection horny milf anus'.split(' ');
const ALONE = 'ass arse tit tits cum sex nig fag hoe hoes die kill kys anal meth weed cok dik fuc fuq sht coon spic chink gook paki abo homo isis stfu wtf nude nudes tranny rapey perv pervert simp thot damn hell crap piss pissed prick'.split(' ');
const OURS = 'admin moderator official pixelpocket staff support mysterymouse sirsmarty'.split(' ');
// ordinary words with a rude one hiding inside
const FINE = /scunthorpe|shuttlecock|peacock|cockatoo|cockatiel|cocktail|cockpit|cockle|hancock|dickens|dickson|torpedo|grape|drape|scrape|trapeze|therape?|janus|uranus|thorny|shiitake/g;
export const clean = v => String(v ?? '').slice(0, 60).normalize('NFKC').replace(/[^A-Za-z0-9 _]/g, '').replace(/[ _]+/g, ' ').trim();
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 6: 'g', 7: 't', 8: 'b', 9: 'g' };
export function bad(name) {
  if (name.length < 3) return 'short'; if (name.length > 12) return 'long'; if (!/[A-Za-z]/.test(name)) return 'letters';
  if ((name.match(/\d/g) || []).length > 4) return 'private'; // phone numbers, birthdays
  const flat = name.toLowerCase().replace(/ /g, '').replace(FINE, '-'), plain = [flat, flat.replace(/\d/g, ''), flat.replace(/\d/g, d => LEET[d] || ''), flat.replace(/1/g, 'l').replace(/\d/g, d => LEET[d] || '')];
  const long = plain.map(s => s.replace(/(.)\1\1+/g, '$1')), once = plain.map(s => s.replace(/(.)\1+/g, '$1')), all = [...plain, ...once];
  if (ANYWHERE.some(w => [...plain, ...long].some(s => s.includes(w)) || once.some(s => s.includes(w.replace(/(.)\1+/g, '$1')) && (w.length > 4 || /^(fuck|cunt|slut)$/.test(w))))) return 'rude';
  const parts = name.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(/[\s\d]+/); if (ALONE.some(w => parts.includes(w) || all.includes(w))) return 'rude';
  return OURS.some(w => flat.includes(w)) ? 'ours' : '';
}
