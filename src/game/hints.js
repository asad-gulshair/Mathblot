/* Hints for Blot's "Hint" button: a way to think, never the answer. Two per chapter, and one for each kind of puzzle. */
export const HINTS = {
  '1.0': ['Do not only count the pieces. Compare the <b>biggest</b> with the <b>smallest</b>.', 'Fair means every piece is the same size. Could you swap two pieces without anyone noticing?'],
  '1.1': ['The <b>bottom</b> number counts all the equal parts in the whole.', 'Imagine laying one part along the whole again and again. How many times does it fit?'],
  '2.0': ['Count <b>all</b> the parts first. That is the bottom number.', 'Now count only the parts you want. That is the top number.'],
  '2.1': ['The bottom number says how many <b>equal groups</b> to make.', 'Find one group first. Then ask: how many groups does the top number want?'],
  '3.0': ['Put your finger on 0 and count the <b>jumps</b>, not the marks.', 'How many jumps make 1? That is the bottom number.'],
  '3.1': ['Picture two bars of the same length. Which one is cut into more pieces?', 'If more people share one cake, does each get more or less?'],
  '11.0': ['How many rows are there? How many in <b>each</b> row?', 'Add the rows one at a time if you are not sure: one row, two rows...'],
  '11.1': ['Can you cut it into a part you already know, like 5 rows, and the rest?', 'Find each part, then add them.'],
  '12.0': ['Split the big number into tens and ones. Then do each part.', 'Did you use every part? Draw a rectangle and check each box.'],
  '12.1': ['Try a few numbers. What stays the same each time?', 'To break a rule you only need <b>one</b> example that does not fit.'],
  '13.0': ['How many full groups can you make? What is left over?', 'Read the question again: what should happen to the ones left over?'],
  '13.1': ['Is the number you multiply by more than 1, or less than 1?', 'Try it with 10. Does 10 get bigger or smaller?'],
  '21.0': ['Think of money: the first place after the point is tens of cents.', 'How many tenths? How many hundredths? Say them separately.'],
  '21.1': ['Give both numbers the same number of places. 0.5 is the same as 0.50.', 'Compare the first place after the point before the next one.'],
  '22.0': ['Line up the <b>points</b>, one under the other.', '10 tenths make one whole. Did you carry it?'],
  '22.1': ['When you multiply by 10, every digit moves one place. The point stays still.', 'Is your answer bigger or smaller than the start? Should it be?'],
  '23.0': ['Percent means out of 100. What is 10% first?', 'Build it from easy parts: 10%, 5% and 1%.'],
  '23.1': ['A percent of <b>what</b>? Find the amount it is taken from.', 'After the first change the amount is different. Use the new amount.']
};
export const KIND_HINTS = {
  wrong: ['Read line 1 and ask: is this true? Only then go to line 2.', 'A line can follow neatly from the one above and still be wrong, if the one above is wrong. Find the <b>first</b> line that is not true.'],
  think: ['Decide for yourself before you listen to me. I sound sure even when I am wrong!', 'Ask why. Does my reason really match the picture?'],
  order: ['Find the smallest one first. Then look for the next smallest.', 'Compare them two at a time.'],
  share: ['Everyone must get the same amount. Can the slices be shared with none left over?', 'Cut both pizzas the same way, then count the slices and the friends.'],
  other: ['Say the question in your own words. What do you know? What do you need to find?', 'Try an easier one first: what if the numbers were smaller?']
};
