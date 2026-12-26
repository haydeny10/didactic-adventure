/* River Kingdom: the valleys. rivers run from the hills (small z) to the sea (big z). r: 1 turns a thing sideways. */
const V_ = (n, s, o) => ({ n, s, dirt: 60, ...o });
const LEVELS = [
  /* ---- Spring Hills: one thing at a time ---- */
  V_('First Furrow', 3, { rivers: [[[-6, -27], [-7, -16], [-9, -6], [-8, 4], [-9, 14], [-8, 26]]], goals: [['field', 3, 6]], homes: [], say: 'Drag from the river to the field. Water only runs downhill, so start a little higher up the river.' }),
  V_('Duck Down', 8, { rivers: [[[7, -27], [6, -15], [8, -4], [7, 6], [8, 16], [7, 26]]], goals: [['pond', -5, 8]], homes: [[-9, 14], [-6, 16]], say: 'Fill the pond for the ducks.' }),
  V_('Two Dry Fields', 5, { rivers: [[[0, -27], [1, -17], [-1, -7], [0, 3], [1, 13], [0, 26]]], goals: [['field', -9, 5], ['field', 9, 8]], homes: [[5, 17]], say: 'Two fields, two channels.' }),
  V_('The Old Mill', 14, { rivers: [[[-9, -27], [-8, -16], [-10, -6], [-9, 4], [-11, 14], [-10, 26]]], goals: [['mill', 2, 2], ['field', 7, 13]], homes: [[-2, 14]], say: 'The mill needs fast water. Send it on to the field afterwards.' }),
  V_('Moat Point', 21, { rivers: [[[9, -27], [10, -17], [9, -8], [11, 2], [10, 13], [11, 26]]], goals: [['moat', -4, 5]], homes: [[3, 16], [-10, 16]], say: 'A castle without a moat is just a big house.' }),
  V_('Mind the Village', 27, { rivers: [[[-2, -27], [-1, -17], [-3, -8], [-2, 2], [-3, 12], [-2, 26]]], goals: [['field', 8, 4], ['pond', 9, 14]], homes: [[4, 10], [13, 9], [4, 17]], say: 'When everything is done, the spring flood comes. Keep the houses dry.' }),
  /* ---- Orchard Vale: banks and gates ---- */
  V_('Hold Your Banks', 33, { fl: 2, rivers: [[[4, -27], [2, -17], [5, -8], [3, 1], [5, 12], [4, 26]]], goals: [['field', -8, 3], ['field', -8, 12]], homes: [[-3, 8], [-3, 16], [9, 8]], say: 'Banks keep water where you want it. Build one between the river and the houses.' }),
  V_('Gatekeeper', 41, { rivers: [[[-7, -27], [-6, -17], [-8, -8], [-7, 2], [-8, 13], [-7, 26]]], goals: [['mill', 1, -4], ['pond', 8, 4], ['field', 6, 14]], homes: [[1, 9]], say: 'Put a gate across a channel, then tap it to open and shut.' }),
  V_('Round the Hill', 47, { hills: [[1, 2, 7, 3.2]], rivers: [[[-10, -27], [-9, -17], [-11, -8], [-10, 2], [-11, 13], [-10, 26]]], goals: [['field', 10, 4], ['field', 8, 14]], homes: [[-4, 14]], say: 'Go round the hill, not through it.' }),
  V_('Twin Streams', 52, { rate: 0.75, rivers: [[[-11, -27], [-10, -15], [-12, -3], [-11, 9], [-12, 26]], [[11, -27], [12, -15], [10, -3], [12, 9], [11, 26]]], goals: [['moat', 0, 2], ['field', 1, 14]], homes: [[-6, 12], [7, 12]], say: 'Two small streams. You may need them both.' }),
  V_('Miller’s Row', 58, { rivers: [[[8, -27], [9, -17], [8, -8], [10, 2], [9, 13], [10, 26]]], goals: [['mill', 1, -7], ['mill', -5, 1], ['mill', -8, 10]], homes: [[2, 9], [-2, 16]], say: 'One stream can turn three wheels.' }),
  V_('Orchard Castle', 66, { rivers: [[[0, -27], [-2, -18], [0, -9], [9, -2], [11, 8], [10, 26]]], goals: [['moat', -6, 5], ['field', 3, 12], ['pond', -11, 15]], homes: [[3, 5], [5, 18]] }),
  /* ---- High Country: steep, with little to spare ---- */
  V_('Goat Steps', 71, { top: 11, amp: 2, rivers: [[[6, -27], [7, -17], [5, -8], [7, 2], [6, 13], [7, 26]]], goals: [['field', -5, -4], ['field', -8, 7], ['pond', -3, 15]], homes: [[-1, 4], [-10, 15]] }),
  V_('Thunder Mill', 77, { rate: 2, top: 11, rivers: [[[-5, -27], [-6, -17], [-4, -8], [-6, 2], [-5, 13], [-6, 26]]], goals: [['mill', 4, -7], ['mill', 9, 1], ['moat', 5, 13]], homes: [[0, 6], [12, 9]] }),
  V_('The Dry Side', 83, { top: 10, hills: [[-2, -4, 6, 2.6], [3, 8, 5, 1.8]], rivers: [[[-12, -27], [-11, -17], [-13, -8], [-12, 2], [-13, 13], [-12, 26]]], goals: [['field', 10, -2], ['field', 11, 8], ['field', 6, 16]], homes: [[-6, 12]] }),
  V_('Ladder of Ponds', 88, { rate: 1.25, top: 10, rivers: [[[10, -27], [11, -17], [10, -8], [12, 2], [11, 13], [12, 26]]], goals: [['pond', 0, -9], ['pond', -5, 0], ['pond', -9, 9], ['field', 1, 13]], homes: [[2, 4], [-3, 17]] }),
  V_('Cold Water', 94, { rate: 1.9, top: 11, fl: 2.2, rivers: [[[1, -27], [0, -18], [2, -9], [0, 0], [2, 11], [1, 26]]], goals: [['moat', -9, 3], ['mill', 8, -2], ['field', 9, 11]], homes: [[-3, 11], [5, 5], [-9, 15]] }),
  V_('Eagle’s Nest', 101, { rate: 1.6, top: 12, amp: 2.1, rivers: [[[-9, -27], [-10, -17], [-8, -8], [-10, 2], [-9, 13], [-10, 26]]], goals: [['moat', 6, -6], ['field', 10, 8], ['mill', 0, 7], ['pond', 6, 16]], homes: [[-3, 14], [12, 14]] }),
  /* ---- River Kingdom: everything at once ---- */
  V_('Three Villages', 107, { rate: 1.4, fl: 2.2, rivers: [[[0, -27], [1, -18], [-1, -9], [1, 0], [-1, 11], [0, 26]]], goals: [['field', -9, -3], ['field', 9, 0], ['pond', -9, 10], ['mill', 8, 9]], homes: [[-4, 5], [-5, 16], [4, 5], [12, 7], [4, 17]] }),
  V_('Double Moat', 113, { rate: 1.27, rivers: [[[0, -27], [1, -18], [0, -10], [1, 0], [0, 12], [1, 26]]], goals: [['moat', -10, 1], ['moat', 11, 5]], homes: [[-5, 11], [5, 14], [-12, 13]] }),
  V_('Working Water', 119, { top: 10, rate: 1.18, rivers: [[[11, -27], [10, -18], [12, -9], [11, 1], [12, 12], [11, 26]]], goals: [['mill', 4, -10], ['mill', -3, -5], ['field', -9, 3], ['field', 2, 5], ['pond', -7, 14]], homes: [[5, 12], [-2, 11]] }),
  V_('Between Two Rivers', 126, { rate: 0.86, fl: 2.4, rivers: [[[-9, -27], [-8, -18], [-10, -8], [-9, 3], [-11, 14], [-10, 26]], [[9, -27], [10, -18], [8, -8], [10, 3], [9, 14], [10, 26]]], goals: [['moat', 0, -3], ['field', -3, 9], ['field', 4, 11]], homes: [[-5, 4], [5, 5], [0, 17]] }),
  V_('The King’s Garden', 131, { rate: 1.6, top: 10, hills: [[2, 6, 5, 1.6]], rivers: [[[-11, -27], [-12, -18], [-10, -9], [-12, 1], [-11, 12], [-12, 26]]], goals: [['pond', 0, -10], ['moat', 9, -3], ['field', 10, 9], ['field', 2, 15], ['mill', -4, 3]], homes: [[-5, 11], [7, 16]] }),
  V_('River Kingdom', 139, { top: 11, rate: 1.36, fl: 2.2, rivers: [[[0, -27], [2, -18], [0, -10], [2, -1], [0, 11], [1, 26]]], goals: [['moat', -10, -4], ['mill', 8, -9], ['field', 10, 0], ['pond', 9, 10], ['field', -9, 8], ['mill', -5, 13]], homes: [[5, 5], [12, 5], [-4, 3], [5, 16], [-11, 15]], say: 'The whole kingdom is thirsty.' }),
];
if (typeof module !== 'undefined') module.exports = { LEVELS };
