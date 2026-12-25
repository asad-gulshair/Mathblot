/* Blot's mistakes, by code. Each one is a real misconception that learners have too.
   A wrong option built on one starts its message with "@CODE ". When the learner falls for it, that is recorded.
   t = how the parent report says it, home = a two-minute activity that helps.
   M codes are shared with the 2-minute fraction check. */
export const MISTAKES = {
  M1: { t: 'Thinks unequal parts can still be quarters', home: 'Tear a roti or sandwich into 4 uneven pieces. Ask: is each one a quarter? Then cut one fairly and compare.' },
  M2: { t: 'Thinks a bigger bottom number means a bigger fraction', home: 'Ask: would you rather have 1/3 or 1/8 of a cake? Draw both cakes to check.' },
  M4: { t: 'Counts the wrong parts for the bottom number', home: 'Colour 3 of 5 squares. Ask: what fraction is coloured? Count all 5 for the bottom number.' },
  M5: { t: 'Divides by the top number to find a fraction of a set', home: 'Share 12 beans into 3 groups to find 2/3. Ask: which number told you how many groups?' },
  M6: { t: 'Stops at one part when finding a fraction of a set', home: 'Find 1/4 of 12 coins. Then ask for 3/4, and count the groups out loud.' },
  M7: { t: 'Counts tick marks instead of gaps on a number line', home: 'Draw a line from 0 to 1 with quarters. Hop a toy along it and count the hops, not the marks.' },
  M19: { t: 'Thinks multiplying always makes a number bigger', home: 'Ask: is 10 × a half bigger or smaller than 10? Show it with 10 coins.' },
  M20: { t: 'Thinks dividing always makes a number smaller', home: 'Cut 3 strips of paper into halves. Ask: how many pieces is 3 ÷ a half?' },
  F1: { t: 'Mixes up how many groups with how many in each group', home: 'Share 12 sweets into 3 cups. Ask: how many cups? How many in one cup?' },
  T1: { t: 'Adds when the question needs multiplying', home: 'Put out 4 rows of 6 beans. Ask: is that 4 + 6? Count to check.' },
  T2: { t: 'Forgets that every extra row is a full row', home: 'Make 5 rows of 6 coins, then add 2 more rows. Ask: how many coins did we add?' },
  T3: { t: 'Thinks more rows always means more', home: 'Make 3 rows of 5, then turn the tray. Ask: are there more now?' },
  T4: { t: 'Loses or adds a zero when multiplying by tens', home: 'Ask for 6 × 4, then 6 × 40. Say: "24, or 24 tens?"' },
  T5: { t: 'Leaves out parts of a long multiplication', home: 'Draw a 23 by 14 rectangle and cut it at 20 and 10. Count the four parts together.' },
  T6: { t: 'Unsure what to do with leftovers when dividing', home: 'Ask: 14 people, 4 in each car, how many cars? Then: 14 eggs, 4 in a box, how many full boxes?' },
  T7: { t: 'Thinks a few examples prove a rule', home: 'Say "all birds can fly". Look for one bird that breaks the rule.' },
  D1: { t: 'Thinks a longer decimal is always bigger', home: 'Ask: which is more, 0.5 or 0.45? Think of it as money: 50 or 45.' },
  D2: { t: 'Mixes up tenths and hundredths, like 0.7 and 0.07', home: 'Measure 7 cm and 70 cm. Write both in metres: 0.07 and 0.7.' },
  D3: { t: 'Adds decimals without lining up the points', home: 'Add two shop prices on paper. Put the points under each other first.' },
  D4: { t: 'Writes a zero on the end to multiply a decimal by 10', home: 'Ask: what is 2.5 × 10? If they say 2.50, ask if that is really any bigger.' },
  D5: { t: 'Forgets that 10 tenths make a whole', home: 'Count up together in tenths from 0.7: 0.8, 0.9, then what?' },
  P1: { t: 'Treats a percent as an amount, like 20% being 20', home: 'Ask for 20% of 100, then 20% of 50. Ask: why are they different?' },
  P2: { t: 'Adds percentages that are taken from different amounts', home: 'Take 20% off 100, then 20% off the new price. Is it 60?' },
  P3: { t: 'Compares a change with the new number, not the starting one', home: 'A price goes from 40 to 50. Ask: 10 is how much of the price it started at?' },
  P4: { t: 'Builds a percent from the digits of a fraction', home: 'Cut 100 beans into 4 equal groups. How many in one group? That is 1/4 as a percent.' },
  P5: { t: 'Divides by the percent number', home: 'Find 10% of 60 by sharing it into 10 parts. Then use that to build 20%.' }
};

const TAG = /^@([A-Z]\d+) /;
/** Split "@M4 Count all the parts" into its code and the words the learner sees. */
export const untag = msg => { const m = TAG.exec(msg || ''); return m ? [m[1], msg.slice(m[0].length)] : ['', msg]; };
/** Every code that appears in these messages. */
export const codesIn = msgs => [...new Set(msgs.map(m => untag(typeof m === 'string' ? m : '')[0]).filter(Boolean))];
