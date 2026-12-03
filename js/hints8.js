// Coach Owl's step-by-step hints for every Grade 8 question (and the Final Mixed Review).
// Written by hand, no AI. Kept apart from content.js, which is generated from the workbook,
// so re-exporting the workbook never wipes these out.
//
// Each entry:  "question text": [steps, traps]
//   steps: hints revealed one at a time (the last one may show the answer).
//   traps: common wrong answers as [message, value, value...] so the coach can say what went wrong.
// Keys are the question as plain text (see hintKey). Explain ("Think about it") questions use "E".
import { plain } from "./checker.js";

const R = "<b>Rational</b> means it can be written as a fraction of two integers.";
const SQ = "Perfect squares: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144.";
const BEDMAS = "Order: <b>B</b>rackets, <b>E</b>xponents, <b>D</b>ivide and <b>M</b>ultiply (left to right), <b>A</b>dd and <b>S</b>ubtract (left to right).";
const PI = "Use π ≈ 3.14.";
const ADDTOPS = "You added the tops and the bottoms. Find a <b>common denominator</b> first, then add only the tops.";
const NOTHALF = "√ is not \"divide by 2\". Ask: which number <b>times itself</b> gives this?";
const SQUARE = "x^2 means x × x, not x × 2.";
const KCF = "To divide fractions: <b>keep</b> the first, <b>change</b> ÷ to ×, <b>flip</b> the second.";
const MULT_NOT_DIV = "That's what you get by multiplying. For ÷, flip the second fraction first, then multiply.";
const ALL_OUTCOMES = "Divide by <b>all</b> the possible outcomes, not just the others.";
const AND_MULT = "For \"A <b>and</b> B\" with a spinner and a coin, multiply the probabilities (or count in an 8-outcome list). Don't add.";
const SIGN = "Check the sign. Same signs give a <b>positive</b>; different signs give a <b>negative</b>.";
const HYP_SUB = "The hypotenuse is already given, so <b>subtract</b>: leg^2 = hyp^2 − other leg^2.";
const ROOT_LAST = "Nearly there! Take the <b>square root</b> at the end.";
const PYTH_ADD = "Square each side first: a^2 + b^2 = c^2. Don't just add the sides.";
const C_NOT_A = "That's the <b>area</b> (π × r^2). Circumference is the distance around: C = 2 × π × r.";
const A_NOT_C = "That's the <b>circumference</b>. Area uses r^2: A = π × r × r.";
const USE_R = "The formula needs the <b>radius</b> (half the diameter).";
const REFX = "Reflecting in the <b>x-axis</b> flips up and down: only the y sign changes.";
const REFY = "Reflecting in the <b>y-axis</b> flips left and right: only the x sign changes.";

export const HINTS8 = {
  // ---------------------------------------------------------------- Unit 1
  g8u1: {
    "3/8": [["Is it a fraction of two integers?", "3 and 8 are both integers. " + R], [["3/8 is already a fraction of two integers, so it is rational.", "I"]]],
    "√49": [["Is 49 a perfect square? " + SQ, "√49 = 7, and 7 = 7/1."], [["Check first: 49 is a perfect square, so √49 = 7, a whole number. That's rational.", "I"]]],
    "π": [["π = 3.14159265... Does the decimal ever stop or repeat?", "It never stops and never repeats."], [["π's decimals never stop and never repeat, so it can't be a fraction. It's irrational.", "R"]]],
    "0.333...": [["Does the decimal stop, repeat, or neither?", "The 3s repeat forever. 0.333... = 1/3."], [["0.333... repeats, and every repeating decimal is a fraction (1/3). So it's rational.", "I"]]],
    "√10": [["Is 10 a perfect square? " + SQ, "10 is not, so √10 = 3.1622776... never stops or repeats."], [["10 is not a perfect square, so √10 has a never-ending, non-repeating decimal. Irrational.", "R"]]],
    "−12": [["Can you write −12 as a fraction?", "−12 = −12/1."], [["Negative integers count too: −12 = −12/1, so it's rational.", "I"]]],
    "1.0100100...": [["Look at the pattern: 1.01 001 0001... Is the same block repeating?", "The gaps keep growing, so no block repeats. It never stops either."], [["The zeros keep growing (01, 001, 0001...), so nothing repeats. That makes it irrational.", "R"]]],
    "0.25": [["Does the decimal stop?", "0.25 stops, and 0.25 = 25/100 = 1/4."], [["0.25 stops, so it is 25/100 = 1/4. Rational.", "I"]]],
    "3/8 =": [["A fraction bar means divide: top ÷ bottom.", "Work out 3 ÷ 8. Write 3 as 3.000 and divide.", "8 into 30 is 3 (24), remainder 6; 8 into 60 is 7 (56), remainder 4; 8 into 40 is 5."],
      [["You divided 8 by 3. Divide the <b>top by the bottom</b>: 3 ÷ 8.", 2.67, 2.667, 2.6667], ["Don't round. 3 ÷ 8 ends exactly at three decimal places.", 0.38, 0.4]]],
    "2/3 =": [["Work out 2 ÷ 3 (write 2 as 2.000).", "3 into 20 is 6, remainder 2, again and again.", "The 6 repeats forever: write 0.666... or 0.667."],
      [["You divided 3 by 2. Divide the <b>top by the bottom</b>: 2 ÷ 3.", 1.5]]],
    "7/4 =": [["Work out 7 ÷ 4.", "4 goes into 7 once with 3 left over, so it's 1 and 3/4.", "3/4 = 0.75."], [["You divided 4 by 7. Divide the <b>top by the bottom</b>: 7 ÷ 4.", 0.57, 0.571]]],
    "5/11 =": [["Work out 5 ÷ 11 (write 5 as 5.0000).", "11 into 50 is 4 (44), remainder 6; 11 into 60 is 5 (55), remainder 5... and it starts again.", "So the block 45 repeats: 0.4545..."],
      [["You divided 11 by 5. Divide the <b>top by the bottom</b>: 5 ÷ 11.", 2.2]]],
    "1.3, √2, 5/4, 1.2": [["Change everything to a decimal first.", "√2 ≈ 1.414 and 5/4 = 1.25.", "Now order 1.3, 1.414, 1.25, 1.2 from smallest to biggest."],
      [["That's greatest to least. Least means start with the <b>smallest</b>.", "√2, 1.3, 5/4, 1.2"]]],
    "−0.6, −2/3, −0.7": [["Change −2/3 to a decimal: −0.666...", "With negatives, the number <b>farthest from zero</b> is the smallest.", "Order −0.6, −0.667, −0.7 so the most negative comes first."],
      [["With negatives it flips: −0.7 is <b>less</b> than −0.6, because it's farther below zero.", "−0.6, −2/3, −0.7"]]],
    E: [["Pick any integer, like 4 or −5.", "Can you write it as a fraction? Try putting it over 1.", "If every integer works that way, what does that tell you?"]],
  },
  // ---------------------------------------------------------------- Unit 2
  g8u2: {
    "12^2 =": [[SQUARE, "12 × 12 = 12 × 10 + 12 × 2.", "120 + 24 = ?"], [[SQUARE + " So 12^2 = 12 × 12.", 24], ["The little 2 means multiply 12 by itself, not add 2.", 14]]],
    "15^2 =": [[SQUARE, "15 × 15 = 15 × 10 + 15 × 5.", "150 + 75 = ?"], [[SQUARE + " So 15^2 = 15 × 15.", 30], ["The little 2 means multiply 15 by itself, not add 2.", 17]]],
    "√81 =": [["Which number times itself is 81?", SQ], [[NOTHALF, 40.5], ["That's 81 squared. √ goes the other way: find the number that squares to 81.", 6561]]],
    "√121 =": [["Which number times itself is 121?", "Try 10 × 10 = 100, then the next one up."], [[NOTHALF, 60.5]]],
    "√0.36 =": [["Ignore the decimal first: √36 = 6.", "Now check where the decimal goes: try 0.6 × 0.6."], [["Check it: 0.06 × 0.06 = 0.0036, too small. Try 0.6 × 0.6.", 0.06], [NOTHALF, 0.18]]],
    "√(4/9) =": [["Take the square root of the top and the bottom separately.", "√4 = 2 and √9 = 3."], [["Take the root of the <b>bottom</b> too: √9 = 3.", "2/9"], ["Take the root of the <b>top</b> too: √4 = 2.", "4/3"]]],
    "√20 ≈": [["Find the perfect squares on each side of 20: 16 and 25.", "So √20 is between 4 and 5. 20 is a bit under halfway from 16 to 25.", "Test: 4.4 × 4.4 = 19.36 and 4.5 × 4.5 = 20.25. Which is closer to 20?"], [[NOTHALF, 10]]],
    "√70 ≈": [["Find the perfect squares on each side of 70: 64 and 81.", "So √70 is between 8 and 9, closer to 8.", "Test: 8.3 × 8.3 = 68.89 and 8.4 × 8.4 = 70.56. Which is closer to 70?"], [[NOTHALF, 35]]],
    "√3 ≈": [["Find the perfect squares on each side of 3: 1 and 4.", "So √3 is between 1 and 2.", "Test: 1.7 × 1.7 = 2.89 and 1.8 × 1.8 = 3.24. Which is closer to 3?"], [[NOTHALF, 1.5]]],
    "√90 ≈": [["Find the perfect squares on each side of 90: 81 and 100.", "So √90 is between 9 and 10, about halfway.", "Test: 9.4 × 9.4 = 88.36 and 9.5 × 9.5 = 90.25. Which is closer to 90?"], [[NOTHALF, 45]]],
    "A square garden has an area of 64 m^2. How long is each side?": [["Area of a square = side × side.", "Which number times itself is 64?"],
      [["64 ÷ 4 works for perimeter, not area. Area = side × side, so find √64.", 16], ["That's 64 ÷ 2. Find the number that times itself makes 64.", 32]]],
    "What is the perimeter of that garden?": [["Perimeter is the distance all the way around.", "A square has 4 equal sides, each 8 m."], [["A square has <b>4</b> sides. You added only two.", 16], ["64 m^2 is the area. Perimeter is the 4 sides added up.", 64]]],
    E: [["List the perfect squares near 30: 16, 25, 36, 49.", "Which two are just below and just above 30?", "Their square roots are the two whole numbers."]],
  },
  // ---------------------------------------------------------------- Unit 3
  g8u3: {
    "5 600 000 → sci. notation": [["Scientific notation = (a number from 1 to under 10) × 10^power.", "Put the decimal after the first digit: 5.6", "Count how many places the decimal jumps from 5.6 to 5 600 000. That's the power."],
      [["Count the jumps again: from 5.6 to 5 600 000 the decimal moves 6 places.", "5.6 × 10^5", "5.6 × 10^7"]]],
    "0.0009 → sci. notation": [["The front number must be from 1 to under 10: that's 9.", "Count how many places the decimal moves from 0.0009 to 9.", "Numbers smaller than 1 get a <b>negative</b> power."],
      [["Numbers smaller than 1 get a <b>negative</b> power of ten.", "9 × 10^4"], ["Count again: 0.0009 → 9 is 4 jumps to the right.", "9 × 10^-3", "9 × 10^-5"]]],
    "3.2 × 10^5 → standard": [["10^5 means move the decimal 5 places to the right.", "3.2 → 32 → 320 → 3 200 → 32 000 → 320 000."], [["That's 4 jumps. 10^5 means 5 jumps.", 32000], ["That's 6 jumps. 10^5 means 5 jumps.", 3200000]]],
    "7.05 × 10^-2 → standard": [["A negative power means the number gets <b>smaller</b>: move the decimal left.", "10^-2 means 2 places left: 7.05 → 0.705 → 0.0705."],
      [["A negative power moves the decimal <b>left</b> (smaller), not right.", 705], ["That's only 1 jump. 10^-2 means 2 jumps left.", 0.705]]],
    "0.83 × 1 000 =": [["× 1 000 moves the decimal 3 places to the right (one for each zero).", "0.83 → 8.3 → 83 → 830."], [["That's 2 jumps. 1 000 has <b>3</b> zeros, so move 3 places.", 83], ["Multiplying by 1 000 makes the number bigger: move right, not left.", 0.00083]]],
    "46 ÷ 10^4 =": [["÷ 10^4 moves the decimal 4 places to the <b>left</b>.", "46 → 4.6 → 0.46 → 0.046 → 0.0046."], [["Dividing makes the number smaller: move the decimal left.", 460000], ["That's 3 jumps. 10^4 means 4 jumps.", 0.046]]],
    "4 × 10^6 ___ 9 × 10^5": [["Compare the powers of ten <b>first</b>.", "10^6 is a million; 10^5 is a hundred thousand.", "4 million vs 900 thousand: which is bigger?"],
      [["Look at the powers first. 4 × 10^6 = 4 000 000 and 9 × 10^5 = 900 000.", "<"]]],
    "1.2 × 10^-3 ___ 1.2 × 10^-2": [["The front numbers are the same, so compare the powers.", "−3 is smaller than −2.", "Write them out: 0.0012 and 0.012."],
      [["−3 is smaller than −2, so 1.2 × 10^-3 = 0.0012 is the smaller number.", ">"], ["Same front number, but different powers, so they can't be equal.", "="]]],
    E: [["Put a decimal after the first digit: 8.1", "Count the jumps from 8.1 to 8 100 000 000.", "Explain: each jump is one power of ten."]],
  },
  // ---------------------------------------------------------------- Unit 4
  g8u4: {
    "2/3 + 1/4 =": [["Find a common denominator: 12 works for 3 and 4.", "2/3 = 8/12 and 1/4 = 3/12.", "Add the tops: 8 + 3. Keep the 12."], [[ADDTOPS, "3/7"]]],
    "5/6 − 1/2 =": [["Common denominator: 6.", "1/2 = 3/6, so 5/6 − 3/6 = 2/6.", "Simplify 2/6 by dividing top and bottom by 2."], [["You subtracted the tops and the bottoms. Change 1/2 to 3/6 first.", "4/4", 1]]],
    "1 3/4 + 2 2/3 =": [["Add the whole numbers: 1 + 2 = 3.", "Add the fractions with denominator 12: 9/12 + 8/12 = 17/12.", "17/12 = 1 5/12, so carry the 1 to the wholes."],
      [["17/12 is more than 1. Carry the extra whole: 17/12 = 1 5/12.", "3 5/12"], [ADDTOPS, "3 5/7"]]],
    "3 1/5 − 1 1/2 =": [["Change to improper fractions: 3 1/5 = 16/5 and 1 1/2 = 3/2.", "Common denominator 10: 32/10 − 15/10.", "17/10 = 1 7/10."],
      [["1/5 is smaller than 1/2, so you can't subtract them that way round. Use improper fractions: 16/5 − 3/2.", "2 3/10", 2.3]]],
    "3/4 × 2/5 =": [["Multiply straight across: top × top, bottom × bottom.", "3 × 2 = 6 and 4 × 5 = 20, so 6/20.", "Simplify 6/20 by dividing by 2."], [["That's division (you flipped one). For ×, multiply straight across.", "15/8", "1 7/8"]]],
    "2 1/3 × 3/7 =": [["Change the mixed number to an improper fraction: 2 1/3 = 7/3.", "7/3 × 3/7 = 21/21.", "21/21 is one whole."], [["Change 2 1/3 to an improper fraction first (7/3), then multiply.", "2 1/7"]]],
    "5/8 ÷ 1/4 =": [[KCF, "5/8 × 4/1 = 20/8.", "20/8 = 2 4/8 = 2 1/2."], [[MULT_NOT_DIV, "5/32"]]],
    "3 ÷ 3/5 =": [[KCF, "3 × 5/3 = 15/3.", "15 ÷ 3 = ?"], [[MULT_NOT_DIV, "9/5", "1 4/5"]]],
    "1 1/2 ÷ 2 1/4 =": [["Change to improper fractions: 3/2 ÷ 9/4.", KCF + " 3/2 × 4/9 = 12/18.", "Simplify 12/18 by dividing by 6."],
      [["You divided the other way round. Start with the first number: 3/2 ÷ 9/4.", "3/2", "1 1/2"], [MULT_NOT_DIV, "27/8", "3 3/8"]]],
    "A recipe needs 3/4 cup of sugar per batch. How much sugar for 2 1/2 batches?": [["\"Per batch\" means multiply: 3/4 × 2 1/2.", "2 1/2 = 5/2, so 3/4 × 5/2 = 15/8.", "15/8 = 1 7/8 cups."],
      [["Each batch needs 3/4 cup, so <b>multiply</b> by the number of batches. Don't add.", "3 1/4"], ["Don't forget the half batch: it's 2 <b>1/2</b> batches.", "1 1/2"]]],
    E: [["Think: how many halves fit into 1 whole?", "So how many halves fit into 3 wholes?", "Dividing by a number smaller than 1 asks \"how many pieces fit?\", and lots of small pieces fit."]],
  },
  // ---------------------------------------------------------------- Unit 5
  g8u5: {
    "−7 + 12 =": [["Start at −7 on a number line.", "Adding 12 moves 12 steps to the <b>right</b>.", "7 steps gets you to 0, then 5 more."], [["Adding a positive moves <b>right</b>. Start at −7 and go up 12.", -19], ["−7 + 12 is the same as 12 − 7.", 19]]],
    "−5 − 9 =": [["Start at −5.", "Subtracting 9 moves 9 steps to the <b>left</b>.", "You go further below zero."], [["Subtracting moves <b>left</b>. From −5, go 9 more steps down.", 4, -4], [SIGN + " You go further below zero here.", 14]]],
    "8 − (−6) =": [["Subtracting a negative is the same as <b>adding</b>.", "8 − (−6) = 8 + 6."], [["Two minus signs together make a plus: 8 − (−6) = 8 + 6.", 2]]],
    "−4 × 6 =": [["First ignore the signs: 4 × 6 = 24.", "Negative × positive = negative."], [[SIGN, 24]]],
    "−36 ÷ (−4) =": [["First ignore the signs: 36 ÷ 4 = 9.", "Negative ÷ negative = positive."], [[SIGN, -9]]],
    "(−2) × (−3) × (−5) =": [["Ignore the signs: 2 × 3 × 5 = 30.", "Count the negatives: there are 3.", "An <b>odd</b> number of negatives gives a negative answer."], [["Count the negatives: 3 is odd, so the answer is negative.", 30]]],
    "18 ÷ (−3) + 2 × 5 =": [[BEDMAS, "Do ÷ and × first: 18 ÷ (−3) = −6 and 2 × 5 = 10.", "Then add: −6 + 10."],
      [["You worked left to right. Do ÷ and × <b>before</b> +.", -20], ["18 ÷ (−3) is negative: −6.", 16]]],
    "(−4 + 10)^2 ÷ 4 =": [["Brackets first: −4 + 10 = 6.", "Exponent next: 6^2 = 6 × 6 = 36.", "Then 36 ÷ 4."], [[SQUARE + " So 6^2 = 36.", 3]]],
    "−2 × (3 − 8) − 6 =": [["Brackets first: 3 − 8 = −5.", "Then −2 × (−5) = 10 (negative × negative = positive).", "Then 10 − 6."], [["−2 × (−5) is <b>positive</b> 10. Two negatives multiply to a positive.", -16], ["After 10, you <b>subtract</b> 6.", 16]]],
    "5 − 3^2 × 2 =": [["Exponent first: 3^2 = 9.", "Multiply next: 9 × 2 = 18.", "Then 5 − 18."],
      [["Powers come before subtraction. Do 3^2 first, not 5 − 3.", 8], [SQUARE, -7], ["Multiply before you subtract: 9 × 2 = 18, then 5 − 18.", -8], [SIGN + " 5 − 18 goes below zero.", 13]]],
    "At 6 a.m. it is −8°C. The temperature rises 3°C every hour. What is it at 11 a.m.?": [["How many hours from 6 a.m. to 11 a.m.? Count them: 7, 8, 9, 10, 11.", "5 hours × 3°C = 15°C warmer.", "Start at −8 and go up 15."],
      [["Start from −8°C, not 0. −8 + 15 = ?", 15], ["Count the hours again: 6 a.m. to 11 a.m. is 5 hours, not 6.", 10], ["Rising means going <b>up</b>, so add the 15°C.", -23]]],
    E: [["Look at the answers: −6, −3, 0, ...", "How much does each answer go up by?", "Keep the pattern going one more step."]],
  },
  // ---------------------------------------------------------------- Unit 6
  g8u6: {
    "Simplify 12 : 18": [["Find the biggest number that divides both 12 and 18.", "6 goes into both: 12 ÷ 6 and 18 ÷ 6."], [["Good start, but you can still divide both by 2.", "6 : 9"], ["Good start, but you can still divide both by 3.", "4 : 6"], ["Keep the order: 12 comes first, so its part comes first.", "3 : 2"]]],
    "240 km in 3 h = ___ km/h": [["km/h means \"km in <b>one</b> hour\".", "Share 240 km over 3 hours: 240 ÷ 3."], [["You multiplied. For km per hour, <b>divide</b> the km by the hours.", 720]]],
    "25% of 84 =": [["25% = 25/100 = 1/4.", "So find a quarter of 84: 84 ÷ 4."], [["% means \"out of 100\". 25% of 84 = 25/100 × 84.", 2100], ["That's 84 ÷ 25. 25% means a quarter, so divide by 4.", 3.36]]],
    "15% of 60 =": [["Find 10% first: 60 ÷ 10 = 6.", "5% is half of that: 3.", "15% = 10% + 5%."], [["% means \"out of 100\". 15% of 60 = 15/100 × 60.", 900], ["That's 60 ÷ 15. Find 10% (6) and 5% (3), then add.", 4]]],
    "7 is what % of 20?": [["Write it as a fraction: part over whole = 7/20.", "Make the bottom 100: multiply top and bottom by 5."], [["Put the part (7) on top: 7 ÷ 20.", 285.71, 285.7, 286], ["Nearly! Multiply by 100 to turn 0.35 into a percent.", 0.35]]],
    "120% of 45 =": [["120% = 100% + 20%.", "100% of 45 is 45. 20% of 45 is 9.", "Add them."], [["That's only the extra 20%. 120% means all of it (45) plus 20%.", 9], ["% means \"out of 100\". 120% = 1.2.", 5400]]],
    "A $80 jacket is 25% off. What is the sale price?": [["Find the discount: 25% of $80 = $80 ÷ 4 = $20.", "\"Off\" means subtract: $80 − $20."], [["That's the discount. Take it <b>off</b> the price: $80 − $20.", 20], ["\"Off\" means subtract, not add.", 100]]],
    "Add 13% HST to the sale price. What is the total?": [["The sale price is $60.", "13% of $60 = 0.13 × 60 = $7.80.", "Add it on: $60 + $7.80."], [["That's just the tax. Add it to the $60.", 7.8], ["Use the <b>sale</b> price, $60, not $80.", 90.4]]],
    "A price goes from $40 to $50. What is the percent increase?": [["How much did it go up? $50 − $40 = $10.", "Percent increase = increase ÷ <b>original</b> price.", "10 ÷ 40 = 0.25. Change to a percent."],
      [["Divide by the <b>original</b> price ($40), not the new one.", 20], ["$10 is the increase in dollars. Divide by $40 to get the percent.", 10]]],
    "3 pencils cost $1.35. How much do 10 pencils cost?": [["Find the cost of 1 pencil: $1.35 ÷ 3.", "That's $0.45 each.", "Now 10 × $0.45."], [["$1.35 × 10 would be 30 pencils. Find the price of one first.", 13.5]]],
    "The ratio of boys to girls is 4 : 5. There are 36 students. How many are girls?": [["Add the parts: 4 + 5 = 9 parts in total.", "Each part is 36 ÷ 9 = 4 students.", "Girls have 5 parts."],
      [["That's the boys (4 parts). The girls have 5 parts.", 16], ["The 36 is split into 4 + 5 = <b>9</b> parts, not 4.", 45]]],
    E: [["Try it with a price, like $100.", "50% off gives $50. Now take 50% off <b>that</b>.", "Is the final price $0?"]],
  },
  // ---------------------------------------------------------------- Unit 7
  g8u7: {
    "4, 9, 14, 19, ___, ___ Rule:": [["What do you add each time? 9 − 4 = 5.", "Keep adding 5 for the next two terms.", "The rule starts with 5n. Check n = 1: 5 × 1 = 5, but the first term is 4. What do you add or take away?"]],
    "20, 17, 14, 11, ___, ___ Rule:": [["What happens each time? 17 − 20 = −3.", "Keep subtracting 3 for the next two terms.", "The rule has −3n. Check n = 1: what number minus 3 gives 20?"]],
    "2, 6, 10, 14, ___, ___ Rule:": [["What do you add each time? 6 − 2 = 4.", "Keep adding 4 for the next two terms.", "The rule starts with 4n. Check n = 1: 4 × 1 = 4, but the first term is 2."]],
    "Term 1 =": [["Put n = 1 into t = 6n + 1.", "6 × 1 + 1 = ?"], [["Don't forget the <b>+ 1</b>.", 6]]],
    "Term 5 =": [["Put n = 5 into t = 6n + 1.", "Multiply first: 6 × 5 = 30.", "Then add 1."], [["Don't forget the <b>+ 1</b>.", 30], ["Multiply first (6 × 5), then add 1.", 36]]],
    "Term 10 =": [["Put n = 10 into t = 6n + 1.", "6 × 10 = 60, then add 1."], [["Don't forget the <b>+ 1</b>.", 60], ["Multiply first (6 × 10), then add 1.", 66]]],
    "Which term equals 79?": [["Now you know t and need n: 6n + 1 = 79.", "Subtract 1 from both sides: 6n = 78.", "Divide by 6."], [["79 is the term's value. Solve 6n + 1 = 79 to find n.", 475], ["Subtract the 1 first, then divide by 6.", 13.17, 13.2]]],
    "Write an equation for the cost C for g GB.": [["What changes? $5 for <b>each</b> GB, so 5g.", "What stays the same each month? $15.", "C = (changing part) + (fixed part)."],
      [["The $5 goes with each GB (5g). The $15 is the fixed monthly part.", "C = 15g + 5", "c=15g+5"]]],
    "Cost for 4 GB =": [["Use C = 5g + 15 with g = 4.", "5 × 4 = 20, then add 15."], [["Add the $15 monthly fee too.", 20], ["$5 is per GB and $15 is fixed. Use C = 5 × 4 + 15.", 65]]],
    "Cost for 7 GB =": [["Use C = 5g + 15 with g = 7.", "5 × 7 = 35, then add 15."], [["Add the $15 monthly fee too.", 35], ["$5 is per GB and $15 is fixed. Use C = 5 × 7 + 15.", 110]]],
    "How many GB for a $60 bill?": [["Solve 5g + 15 = 60.", "Take off the fixed $15: 5g = 45.", "Divide by 5."], [["Take off the fixed $15 first, then divide by 5.", 12]]],
    E: [["Look at the outputs in the table.", "Find the difference between each output and the next.", "What do you notice if the differences are all the same?"]],
  },
  // ---------------------------------------------------------------- Unit 8
  g8u8: {
    "x + 9 = 4": [["Undo + 9 by subtracting 9 from both sides.", "x = 4 − 9.", "Check: your answer + 9 should equal 4."], [["To undo + 9, <b>subtract</b> 9 from both sides: 4 − 9.", 13], [SIGN + " 4 − 9 goes below zero.", 5]]],
    "5x = −35": [["5x means 5 × x. Undo it by dividing both sides by 5.", "x = −35 ÷ 5."], [[SIGN, 7], ["5x means 5 × x, so <b>divide</b> by 5.", -175, -30, -40]]],
    "2x − 3 = 11": [["Undo − 3 first: add 3 to both sides. 2x = 14.", "Then divide both sides by 2.", "Check: 2 × (your answer) − 3 = 11?"], [["To undo − 3, <b>add</b> 3 (11 + 3 = 14).", 4], ["Nearly! 2x = 14, so divide by 2.", 14]]],
    "x/4 + 2 = 6": [["Undo + 2 first: x/4 = 4.", "x/4 means x ÷ 4. Undo it by multiplying by 4.", "Check: (your answer) ÷ 4 + 2 = 6?"], [["x/4 = 4 means x ÷ 4 = 4, so multiply: 4 × 4.", 1], ["To undo + 2, <b>subtract</b> 2: 6 − 2 = 4.", 32], ["Undo the + 2 first, then multiply by 4.", 24]]],
    "3(x + 2) = 27": [["Divide both sides by 3: x + 2 = 9.", "Then subtract 2.", "Check: 3 × (your answer + 2) = 27?"], [["The 3 multiplies the whole bracket. Divide both sides by 3 first.", 8.33, 8.3, 25 / 3], ["After 27 ÷ 3 = 9, <b>subtract</b> the 2.", 11], ["Nearly: x + 2 = 9, so take away 2.", 9]]],
    "4x + 5 = 2x + 17": [["Get the x's on one side: subtract 2x from both sides. 2x + 5 = 17.", "Subtract 5: 2x = 12.", "Divide by 2."], [["Subtract 2x from both sides (don't add it).", 2], ["Nearly! 2x = 12, so divide by 2.", 12]]],
    "x + 4 > 10": [["Solve it like an equation: subtract 4 from both sides.", "Keep the &gt; sign the same."], [["To undo + 4, <b>subtract</b> 4: 10 − 4.", "x > 14"], ["Keep the sign the same way round: x &gt; 6.", "x < 6"]]],
    "3x ≤ 18": [["Divide both sides by 3.", "Dividing by a positive number keeps the sign the same."], [["3x means 3 × x, so divide by 3.", "x ≤ 15", "x <= 15"], ["Dividing by a positive number keeps ≤ the same way round.", "x ≥ 6", "x >= 6"]]],
    "2x − 1 ≥ 9": [["Add 1 to both sides: 2x ≥ 10.", "Divide by 2. The sign stays the same."], [["To undo − 1, <b>add</b> 1: 9 + 1 = 10.", "x ≥ 4", "x >= 4"], ["Keep the sign the same way round: ≥.", "x ≤ 5", "x <= 5"]]],
    "Movie tickets cost $12 each, plus one $8 popcorn. The total is $56. Write and solve an equation for t, the number of tickets.": [["Tickets cost 12t. Popcorn adds 8. Together they make 56.", "So 12t + 8 = 56.", "Subtract 8, then divide by 12."]],
    E: [["Look at Sam's first step: 2x + 6 = 14 became 2x = 20.", "To undo + 6, should you add or subtract 6?", "Redo it and check your answer in the original equation."]],
  },
  // ---------------------------------------------------------------- Unit 9
  g8u9: {
    "x = 5 x = x * 3 x = x - 4 print(x)": [["Run it line by line, like the computer does.", "x starts at 5. Then x = 5 × 3 = 15.", "Then x = 15 − 4."], [["Each line changes x. Keep going after x = 15.", 15], ["x changes as the program runs. Follow every line.", 5, 1]]],
    "for i in range(1, 4): print(i * i)": [["range(1, 4) gives 1, 2, 3. It stops <b>before</b> 4.", "For each i, print i × i.", "1 × 1, 2 × 2, 3 × 3."], [["range(1, 4) stops <b>before</b> 4, so i is 1, 2, 3.", "1, 4, 9, 16"], ["range(1, 4) starts at 1, not 0.", "0, 1, 4, 9"], ["It prints i * i, not just i.", "1, 2, 3"]]],
    "n = 20 while n > 5: n = n - 6 print(n)": [["Keep a list of n: start at 20.", "Each time n &gt; 5, take away 6: 20 → 14 → 8 → ...", "Stop as soon as n &gt; 5 is false. print(n) runs only once, at the end."],
      [["Check again: is 8 &gt; 5? Yes, so the loop runs once more.", 8], ["After 2, is 2 &gt; 5? No, so the loop stops before going below zero.", -4], ["print is not inside the loop, so it prints only the last value.", "14, 8, 2"]]],
    'temp = -3 if temp < 0: print("Freezing") else: print("Above zero")': [["Put temp = −3 into the test: is −3 &lt; 0?", "If the test is true, the first print runs."], [["−3 &lt; 0 is true, so the <b>if</b> part runs.", "Above zero"]]],
    "for n in range(1, 6): print(3 * n - 2)": [["Test it with n = 1: 3 × 1 − 2 = ?", "The first number should be 5. What would 3 × 1 need to have added to make 5?", "Compare the code with the rule 3n + 2."]],
    E: [["You need a loop over the list: for price in [10, 25, 40]:", "Adding 13% is the same as multiplying by 1.13.", "Print each result (round to 2 decimals for money)."]],
  },
  // ---------------------------------------------------------------- Unit 10
  g8u10: {
    "Mean =": [["Add all the numbers: 12 + 15 + 9 + 15 + 20 + 13.", "The total is 84. How many numbers are there?", "Mean = total ÷ how many."], [["There are 6 numbers, so divide by 6.", 16.8], ["That's the mode. Mean = total ÷ how many.", 15]]],
    "Median =": [["Put the numbers in order: 9, 12, 13, 15, 15, 20.", "There are 6, so there are two middle numbers: 13 and 15.", "The median is halfway between them."],
      [["Put the numbers in order first: 9, 12, 13, 15, 15, 20.", 12], ["There are two middle numbers (13 and 15). Find the number halfway between them.", 13, 15]]],
    "Mode =": [["The mode is the number that appears most often.", "Which number appears twice?"], [["15 appears 2 times. The mode is the <b>number</b> (15), not how many times.", 2]]],
    "Range =": [["Range = biggest − smallest.", "Biggest is 20. Smallest is 9."], [["Use the <b>smallest</b> number (9), not the first one.", 8]]],
    "New mean (1 decimal) =": [["New total: 84 + 60 = 144.", "Now there are <b>7</b> numbers.", "144 ÷ 7, rounded to 1 decimal."], [["There are now <b>7</b> numbers, so divide by 7.", 24]]],
    "New median =": [["In order: 9, 12, 13, 15, 15, 20, 60.", "7 numbers, so the middle is the 4th one."], [["With 7 numbers there is one middle number: the 4th.", 14]]],
    "Which changed more?": [["The mean went from 14 to 20.6.", "The median went from 14 to 15.", "Which one moved further?"], [["The median moved 1 (14 → 15). The mean moved 6.6 (14 → 20.6).", "The median", "median"]]],
    "Heights of 30 students in intervals": [["The data is <b>numbers</b> grouped into ranges (intervals).", "Which graph shows ranges as bars that touch?"], [["Heights in number ranges use a <b>histogram</b>. Bar graphs are for categories.", "Bar graph", "bar"]]],
    "Hours studied vs test mark": [["Each student gives <b>two</b> numbers: hours and mark.", "Which graph plots pairs of numbers as dots?"], [["Two measurements for each student are shown with dots: a <b>scatter plot</b>.", "Line graph", "line"]]],
    "Favourite sport": [["The answers are categories (hockey, soccer...), not numbers.", "Which graph has separate bars for categories?"], [["Sports are categories, not number ranges, so use a <b>bar graph</b>.", "Histogram"]]],
    "Temperature each day for a month": [["The data changes over <b>time</b>.", "Which graph joins points in time with a line?"], [["Change over time is shown best with a <b>line graph</b>.", "Bar graph", "Scatter plot", "bar", "scatter"]]],
    "Hours of practice vs free throws made": [["When practice goes up, what usually happens to free throws?", "Both going up together is a positive relationship."], [["More practice usually means more baskets: both go up together.", "Negative"]]],
    "Age of a car vs its value": [["As a car gets older, what happens to its price?", "One goes up while the other goes down."], [["As age goes <b>up</b>, value goes <b>down</b>. That's negative.", "Positive"]]],
    "Shoe size vs math mark": [["Does having bigger feet make you better at math?", "If one doesn't affect the other, there's no relationship."], [["Bigger feet don't make better math marks. There's no link.", "Positive", "Negative"]]],
    E: [["Think about <b>who</b> was asked: people at a hockey game.", "Would they choose hockey more than the whole school would?", "Also think about <b>how many</b> were asked."]],
  },
  // ---------------------------------------------------------------- Unit 11
  g8u11: {
    "P(red) =": [["P = favourable outcomes ÷ all outcomes.", "Total marbles: 3 + 5 + 2 = 10.", "Red marbles: 3."], [[ALL_OUTCOMES, "3/7"], ["Write probability as a fraction: red out of all.", 3]]],
    "P(not blue) =": [["Not blue = red or green: 3 + 2 = 5 marbles.", "Total: 10 marbles.", "5/10 simplifies."], [["\"Not blue\" includes red <b>and</b> green.", "3/10", "2/10", "1/5"]]],
    "P(yellow) =": [["How many yellow marbles are in the bag?", "If something can't happen, its probability is 0."]],
    "P(red or green) =": [["Red or green: 3 + 2 = 5 marbles.", "Out of 10 in total.", "5/10 simplifies."], [["For \"or\", <b>add</b> the favourable outcomes: 3 + 2.", "6/100", 0.06]]],
    "How many outcomes in total?": [["The spinner has 4 outcomes. The coin has 2.", "Each spinner number can go with heads or tails.", "Multiply: 4 × 2."], [["Multiply, don't add: each of the 4 numbers can pair with 2 coin sides.", 6]]],
    "P(3 and heads) =": [["P(3) = 1/4 and P(heads) = 1/2.", "For \"and\", multiply: 1/4 × 1/2.", "Or count: \"3 and heads\" is 1 outcome out of 8."], [[AND_MULT, "3/4", 0.75]]],
    "P(even and tails) =": [["Even numbers on the spinner: 2 and 4, so P(even) = 2/4.", "P(tails) = 1/2.", "Multiply: 2/4 × 1/2."], [[AND_MULT, 1], ["There are <b>two</b> even numbers: 2 and 4.", "1/8"]]],
    "Experimental P(4) =": [["Experimental means what <b>actually happened</b>.", "A 4 came up 12 times out of 60 rolls.", "Simplify 12/60."], [["That's the theoretical answer. Use what happened: 12 out of 60.", "1/6"]]],
    "Theoretical P(4) =": [["Theoretical means what <b>should</b> happen.", "A die has 6 equal faces, and one of them is a 4."], [["That's the experimental answer (12/60). Theoretical uses the die: 1 face out of 6.", "1/5", "12/60"]]],
    "Expected number of 4s in 60 rolls =": [["Expected = theoretical probability × number of rolls.", "1/6 × 60."], [["12 is what actually happened. Expected uses the theory: 1/6 of 60.", 12]]],
    E: [["Think about flipping a coin just 4 times. Do you always get 2 heads?", "What happens to the results if you flip it 1 000 times?"]],
  },
  // ---------------------------------------------------------------- Unit 12
  g8u12: {
    "Complement of 35°": [["Complementary angles add up to <b>90°</b>.", "90 − 35 = ?"], [["Complementary means adding to <b>90°</b> (supplementary is 180°).", 145], ["Complementary angles add up to 90°, not 360°.", 325]]],
    "Supplement of 128°": [["Supplementary angles add up to <b>180°</b> (a straight line).", "180 − 128 = ?"], [["Supplementary angles add up to <b>180°</b>, not 360°.", 232]]],
    "Triangle: 47°, 68°, ?": [["The angles in a triangle add up to <b>180°</b>.", "47 + 68 = 115.", "180 − 115 = ?"], [["Angles in a triangle add up to 180°, not 360°.", 245], ["That's the two angles added. Subtract it from 180°.", 115]]],
    "Isosceles, top 40°. Base angle?": [["All three angles add to 180°.", "180 − 40 = 140 is shared by the two <b>equal</b> base angles.", "140 ÷ 2 = ?"], [["The 140° is split between <b>two</b> equal base angles.", 140], ["The top angle is the odd one out. The two base angles are equal to each other.", 40]]],
    "Around a point: 150°, 95°, ?": [["Angles around a point add up to <b>360°</b>.", "150 + 95 = 245.", "360 − 245 = ?"], [["Around a point is a full turn: <b>360°</b>.", -65], ["That's the two angles added. Subtract from 360°.", 245]]],
    "Angle 3 = ___ Reason:": [["Find angle 3 on the diagram. Which angle is directly across from it, where the lines cross?", "Vertically opposite angles are <b>equal</b>."]],
    "Angle 1 = ___ Reason:": [["Angle 1 and angle 2 sit together on a straight line.", "Angles on a straight line add up to 180°."]],
    "Angle 6 = ___ Reason:": [["Angle 6 is in the same position at the other parallel line as angle 2.", "Corresponding angles (the \"F\" shape) are equal."]],
    "Angle 5 = ___ Reason:": [["Angle 5 and angle 4 are between the parallel lines on opposite sides of the transversal.", "Alternate angles (the \"Z\" shape) are equal."]],
    "Angle 8 = ___ Reason:": [["Angle 8 is in the same position at the other parallel line as angle 4.", "Corresponding angles (the \"F\" shape) are equal."]],
    E: [["What is the smallest an obtuse angle can be? (more than 90°)", "What would two of them add up to?", "Compare with the 180° total for a triangle."]],
  },
  // ---------------------------------------------------------------- Unit 13
  g8u13: {
    "Legs 5 and 12, hypotenuse =": [["a^2 + b^2 = c^2.", "5^2 + 12^2 = 25 + 144 = 169.", "c = √169."], [[PYTH_ADD, 17], [ROOT_LAST, 169]]],
    "Legs 9 and 12, hypotenuse =": [["a^2 + b^2 = c^2.", "9^2 + 12^2 = 81 + 144 = 225.", "c = √225."], [[PYTH_ADD, 21], [ROOT_LAST, 225]]],
    "Hypotenuse 25, leg 7, other leg =": [[HYP_SUB, "25^2 − 7^2 = 625 − 49 = 576.", "√576 = ?"], [[HYP_SUB, 25.96, 26, 674], ["Square first, then subtract: 25^2 − 7^2.", 18], [ROOT_LAST, 576]]],
    "Hypotenuse 10, leg 6, other leg =": [[HYP_SUB, "10^2 − 6^2 = 100 − 36 = 64.", "√64 = ?"], [[HYP_SUB, 11.66, 11.7, 136], ["Square first, then subtract: 10^2 − 6^2.", 4], [ROOT_LAST, 64]]],
    "Legs 4 and 7, hypotenuse ≈": [["a^2 + b^2 = c^2.", "4^2 + 7^2 = 16 + 49 = 65.", "√65 is just over 8 (8^2 = 64). Round to 1 decimal."], [[PYTH_ADD, 11], [ROOT_LAST, 65], ["Both are legs, so <b>add</b> the squares: 16 + 49.", 5.7, 5.74]]],
    "Sides 8, 15, 17": [["The longest side (17) would be the hypotenuse.", "Check: does 8^2 + 15^2 equal 17^2?", "64 + 225 = ? and 17^2 = 289."]],
    "Sides 5, 6, 8": [["The longest side (8) would be the hypotenuse.", "Check: does 5^2 + 6^2 equal 8^2?", "25 + 36 = ? and 8^2 = 64."]],
    "A 5 m ladder leans on a wall with its base 3 m from the wall. How high does it reach?": [["Draw it: the ladder is the <b>hypotenuse</b> (the slanted side).", "height^2 = 5^2 − 3^2 = 25 − 9 = 16.", "height = √16."],
      [["The ladder is the longest side (hypotenuse), so subtract: 5^2 − 3^2.", 5.83, 5.8, 34], [ROOT_LAST, 16], ["Square first, then subtract: 5^2 − 3^2.", 2]]],
    "A field is 40 m by 30 m. How long is the diagonal path across it?": [["The diagonal is the hypotenuse of a right triangle with legs 40 and 30.", "40^2 + 30^2 = 1 600 + 900 = 2 500.", "√2 500 = ?"],
      [[PYTH_ADD, 70], [ROOT_LAST, 2500], ["That's the area of the field. The path is the diagonal.", 1200]]],
    E: [["Find the right angle (the little square) on the triangle.", "The hypotenuse is across from it.", "Compare its length with the other sides."]],
  },
  // ---------------------------------------------------------------- Unit 14
  g8u14: {
    "r = 3 cm, C =": [["Circumference C = 2 × π × r.", "2 × 3.14 × 3.", PI], [[C_NOT_A, 28.26], ["You need 2 × π × r. Don't forget the 2.", 9.42]]],
    "d = 10 cm, C =": [["Circumference C = π × d.", "3.14 × 10."], [["The diameter is already the full width: C = π × d. Don't double it.", 62.8], [C_NOT_A, 78.5]]],
    "r = 4 cm, A =": [["Area A = π × r^2.", "r^2 = 4 × 4 = 16.", "3.14 × 16 = ?"], [[A_NOT_C, 25.12], ["Square the radius first: 4^2 = 16.", 12.56], ["Square only the r, then multiply by π.", 157.75]]],
    "d = 12 cm, A =": [[USE_R + " r = 12 ÷ 2 = 6.", "A = π × 6^2 = 3.14 × 36."], [[USE_R + " Use 6, not 12.", 452.16], [A_NOT_C, 37.68]]],
    "C = 62.8 cm, d =": [["C = π × d, so d = C ÷ π.", "62.8 ÷ 3.14 = ?"], [["Go backwards: <b>divide</b> by π, don't multiply.", 197.19, 197.2], ["That's the radius. The diameter is twice as long.", 10]]],
    "C = 62.8 cm, r =": [["First find d = 62.8 ÷ 3.14 = 20.", "The radius is half the diameter."], [["That's the diameter. The radius is half of it.", 20]]],
    "A pizza has a diameter of 30 cm. What is its area?": [[USE_R + " r = 15 cm.", "A = π × 15^2 = 3.14 × 225."], [[USE_R + " Use 15, not 30.", 2826], [A_NOT_C, 94.2]]],
    "A half-circle garden has a radius of 2 m. What is its area?": [["Find the full circle first: π × 2^2 = 3.14 × 4 = 12.56.", "It's only <b>half</b> a circle."], [["It's only <b>half</b> a circle. Divide by 2.", 12.56]]],
    "A bike wheel has a diameter of 66 cm. How far does it roll in one turn?": [["One turn rolls the distance around the wheel: the circumference.", "C = π × d = 3.14 × 66."], [["C = π × d. The diameter is already the full width, so don't double it.", 414.48], ["That's the area. Rolling distance is the circumference.", 3419.46]]],
    "How far does it roll in 100 turns, in metres?": [["One turn is 207.24 cm, so 100 turns is 20 724 cm.", "100 cm = 1 m, so divide by 100."], [["Change cm to metres: divide by 100.", 20724], ["Divide by 100 only once.", 2.07, 2.0724]]],
    E: [["Try it: r = 1 gives A = π × 1 × 1. What does r = 2 give?", "Compare the two areas.", "Think about why: the radius is used <b>twice</b> (r × r)."]],
  },
  // ---------------------------------------------------------------- Unit 15
  g8u15: {
    "Rectangular prism 4 × 5 × 6 cm. V =": [["Volume = length × width × height.", "4 × 5 × 6."], [["Volume means <b>multiply</b> all three, not add.", 15], ["That's the surface area. Volume = l × w × h.", 148]]],
    "Same prism. SA =": [["A box has 6 faces, in 3 matching pairs.", "Faces: 4 × 5 = 20, 4 × 6 = 24, 5 × 6 = 30.", "SA = 2 × (20 + 24 + 30)."], [["There are <b>two</b> of each face (top and bottom, front and back, two sides).", 74], ["That's the volume. Surface area adds up the 6 faces.", 120]]],
    "Triangular prism: triangle base 6, height 4, length 10 cm. V =": [["Volume = area of the triangle × length.", "Triangle area = base × height ÷ 2 = 6 × 4 ÷ 2 = 12.", "12 × 10."], [["Triangle area is base × height <b>÷ 2</b>.", 240]]],
    "Cylinder r = 2, h = 5 cm. V =": [["Volume = π × r^2 × h.", "r^2 = 4, so 3.14 × 4 × 5."], [["Square the radius: 2^2 = 4.", 31.4], ["Use the radius (2), not the diameter.", 251.2]]],
    "Same cylinder. SA =": [["SA = 2 circles + the curved side.", "2 circles: 2 × 3.14 × 2^2 = 25.12.", "Curved side: 2 × π × r × h = 2 × 3.14 × 2 × 5 = 62.8. Add them."],
      [["Add the <b>two</b> circles (top and bottom) to the curved side.", 62.8], ["There are <b>two</b> circles: top and bottom.", 75.36]]],
    "Volume =": [["Volume = π × r^2 × h.", "r^2 = 4 × 4 = 16.", "3.14 × 16 × 12."], [["Square the radius: 4^2 = 16.", 150.72], ["That's the label (curved side). Volume = π × r^2 × h.", 301.44]]],
    "Capacity in mL ≈": [["1 cm^3 holds exactly 1 mL.", "The can's volume is 602.88 cm^3. Round to a whole number."], [["1 cm^3 = 1 mL, so the number stays the same.", 0.603, 0.6, 602880]]],
    "Area of the paper label (curved surface only) =": [["The label is the curved side: unroll it into a rectangle.", "Rectangle width = circumference = 2 × 3.14 × 4 = 25.12. Height = 12.", "25.12 × 12."],
      [["The label is only the curved side. Leave out the top and bottom circles.", 401.92], ["The label goes all the way around: use 2 × π × r, not π × r.", 150.72], ["That's the volume. The label is the curved side.", 602.88]]],
    "2.5 L = ___ cm^3": [["1 L = 1 000 cm^3.", "2.5 × 1 000."], [["1 L = <b>1 000</b> cm^3, so multiply by 1 000.", 250, 25], ["Going from L to cm^3 makes the number bigger: multiply.", 0.0025]]],
    "750 cm^3 = ___ L": [["1 000 cm^3 = 1 L.", "750 ÷ 1 000."], [["Going from cm^3 to L makes the number smaller: divide by 1 000.", 750000], ["1 L = 1 000 cm^3, so divide by 1 000 (not 100).", 7.5]]],
    E: [["What does cardboard cover: the inside space or the outside faces?", "Which measurement adds up the outside faces?"]],
  },
  // ---------------------------------------------------------------- Unit 16
  g8u16: {
    "Reflect in the x-axis": [[REFX, "P(3, −2): keep x = 3, flip the sign of y."], [[REFX, "(-3, -2)", "(−3, −2)"], ["Only <b>one</b> sign changes in a reflection.", "(-3, 2)", "(−3, 2)"]]],
    "Reflect in the y-axis": [[REFY, "P(3, −2): flip the sign of x, keep y = −2."], [[REFY, "(3, 2)"], ["Only <b>one</b> sign changes in a reflection.", "(-3, 2)", "(−3, 2)"]]],
    "Rotate 180° about origin": [["A 180° turn about the origin flips <b>both</b> signs.", "(x, y) → (−x, −y)."], [["A 180° rotation changes <b>both</b> signs.", "(3, 2)", "(-3, -2)", "(−3, −2)"]]],
    "Translate (x − 1, y + 5)": [["x − 1: move 1 left. 3 − 1 = 2.", "y + 5: move 5 up. −2 + 5 = 3."], [["x − 1 means move 1 to the <b>left</b>: 3 − 1.", "(4, 3)"], ["y + 5 means move 5 <b>up</b>: −2 + 5.", "(2, -7)", "(2, −7)"]]],
    "Dilate, k = 2": [["Multiply <b>both</b> coordinates by k.", "3 × 2 and −2 × 2."], [["Multiply by k, don't add.", "(5, 0)"], ["Multiply <b>both</b> coordinates by 2.", "(6, -2)", "(6, −2)", "(3, -4)", "(3, −4)"]]],
    "Dilate, k = 1/2": [["Multiply both coordinates by 1/2 (that means halve them).", "3 × 1/2 and −2 × 1/2."], [["k = 1/2 makes it <b>smaller</b>: halve each coordinate.", "(6, -4)", "(6, −4)"], ["Multiply by 1/2, don't add.", "(3.5, -1.5)", "(3.5, −1.5)"]]],
    "A triangle with sides 3, 4, 5 is dilated by k = 2.5. New sides?": [["Multiply <b>each</b> side by 2.5.", "3 × 2.5, 4 × 2.5, 5 × 2.5."], [["Multiply each side by 2.5, don't add 2.5.", "5.5, 6.5, 7.5"]]],
    "Are a 4 × 6 rectangle and a 6 × 9 rectangle similar?": [["Similar means every side is multiplied by the <b>same</b> number.", "Short sides: 6 ÷ 4 = ? Long sides: 9 ÷ 6 = ?", "Are the two answers the same?"], [["Check: 6 ÷ 4 = 1.5 and 9 ÷ 6 = 1.5. Same scale factor, so they are similar.", "No"]]],
    "Are a 4 × 6 rectangle and a 5 × 7 rectangle similar?": [["Short sides: 5 ÷ 4 = 1.25.", "Long sides: 7 ÷ 6 ≈ 1.17.", "Are the two scale factors the same?"], [["Check: 5 ÷ 4 = 1.25 but 7 ÷ 6 ≈ 1.17. Different, so not similar.", "Yes"]]],
    E: [["Draw a small triangle, then one twice as big.", "Measure or compare the angles. Did they change?", "Compare the side lengths."]],
  },
  // ---------------------------------------------------------------- Unit 17
  g8u17: {
    "Interest on $1 200 at 3% for 2 years =": [["Simple interest: I = P × r × t.", "3% = 0.03.", "1 200 × 0.03 × 2."], [["That's 1 year. Multiply by 2 years too.", 36], ["Change 3% to 0.03 first.", 7200], ["The question asks for the <b>interest</b> only, not the total.", 1272]]],
    "Total after $800 at 5% for 4 years =": [["Interest = 800 × 0.05 × 4 = $160.", "Total = the money you started with + interest."], [["That's the interest. Add it to the $800.", 160]]],
    "$1 000 at 10% compounded yearly for 2 years =": [["Year 1: $1 000 + 10% = $1 100.", "Year 2: the interest is on <b>$1 100</b> now: + $110.", "Or: 1 000 × 1.1 × 1.1."], [["That's simple interest. With compound, year 2 earns interest on $1 100.", 1200], ["That's the interest. Give the total amount.", 210]]],
    "$200 at 5% compounded yearly for 2 years =": [["Year 1: $200 + 5% = $210.", "Year 2: 5% of $210 = $10.50.", "Or: 200 × 1.05 × 1.05."], [["That's simple interest. With compound, year 2 earns interest on $210.", 220], ["That's the interest. Give the total amount.", 20.5]]],
    "$90 shoes, 20% off, then add 13% HST. Total =": [["Discount first: 20% of $90 = $18, so the price is $72.", "Then tax: $72 × 1.13."], [["Now add the 13% HST to the $72.", 72], ["Take the 20% off first.", 101.7], ["Do the discount first, then add tax on the <b>sale</b> price.", 83.7]]],
    "Store A: $45 + HST. Store B: $50 with 10% off + HST. Which is cheaper?": [["Store A: $45 × 1.13.", "Store B: 10% off $50 is $45, then × 1.13.", "Compare the two totals."],
      [["Work out Store B: 10% off $50 = $45, the same as Store A.", "Store A", "A", "Store B", "B"]]],
    "Total expenses =": [["Expenses are what she spends.", "45 + 30 + 60 + 40."], [["That's what's left over. Expenses = the things she spends on.", 65]]],
    "Money left over =": [["Left over = money earned − money spent.", "$240 − $175."], [["That's the expenses. Subtract them from $240.", 175], ["Subtract the expenses, don't add them.", 415]]],
    "If she saves half of what's left each month, how much after 6 months?": [["Half of $65 = $32.50 per month.", "6 months × $32.50."], [["She saves only <b>half</b> of what's left.", 390], ["That's 1 month. Multiply by 6.", 32.5]]],
    E: [["What does the bank charge if you don't pay it all?", "Think of a $100 balance with 20% interest a year.", "What happens to the cost of what you bought?"]],
  },
};

// ---------------------------------------------------------------- Final Mixed Review
const FINAL = {
  g8u1: { "Is √36 rational or irrational?": [["Is 36 a perfect square?", "√36 = 6, and 6 = 6/1."], [["36 is a perfect square: √36 = 6, a whole number, so it's rational.", "Irrational", "I"]]] },
  g8u2: {
    "√144 =": [["Which number times itself is 144?", SQ], [[NOTHALF, 72]]],
    "Estimate √40 to 1 decimal.": [["Perfect squares on each side of 40: 36 and 49.", "So √40 is between 6 and 7, closer to 6.", "Test: 6.3 × 6.3 = 39.69 and 6.4 × 6.4 = 40.96."], [[NOTHALF, 20]]],
  },
  g8u3: { "Write 0.000 52 in scientific notation.": [["The front number must be from 1 to under 10: 5.2.", "Count the jumps from 0.00052 to 5.2.", "Numbers smaller than 1 get a <b>negative</b> power."],
    [["Numbers smaller than 1 get a <b>negative</b> power.", "5.2 × 10^4"], ["Count the jumps again: 0.00052 → 5.2 is 4 jumps.", "5.2 × 10^-3", "5.2 × 10^-5"]]] },
  g8u4: {
    "3/4 + 5/6 =": [["Common denominator: 12.", "3/4 = 9/12 and 5/6 = 10/12.", "9/12 + 10/12 = 19/12 = 1 7/12."], [[ADDTOPS, "8/10", "4/5"]]],
    "2/3 ÷ 4/9 =": [[KCF, "2/3 × 9/4 = 18/12.", "18/12 = 1 6/12 = 1 1/2."], [[MULT_NOT_DIV, "8/27"]]],
  },
  g8u5: {
    "−6 × (−4) − 30 =": [["Multiply first: −6 × (−4) = 24 (negative × negative = positive).", "Then 24 − 30."], [["−6 × (−4) is <b>positive</b> 24.", -54], [SIGN + " 24 − 30 goes below zero.", 6]]],
    "(−12) ÷ 3 + 2^2 =": [["Exponent first: 2^2 = 4.", "Divide: −12 ÷ 3 = −4.", "Then −4 + 4."], [[SQUARE + " 2^2 = 4.", -2], ["−12 ÷ 3 is <b>negative</b> 4, then add 4.", 8, -8]]],
  },
  g8u6: {
    "30% of 70 =": [["Find 10%: 70 ÷ 10 = 7.", "30% is 3 times that."], [["% means \"out of 100\". 30% of 70 = 30/100 × 70.", 2100]]],
    "A $24 shirt is 25% off. Sale price?": [["25% of $24 = $24 ÷ 4 = $6.", "Take it off: $24 − $6."], [["That's the discount. Take it off the $24.", 6], ["\"Off\" means subtract, not add.", 30]]],
  },
  g8u7: { "Rule for 3, 7, 11, 15, ...": [["What do you add each time? 7 − 3 = 4, so the rule starts with 4n.", "Check n = 1: 4 × 1 = 4, but the first term is 3.", "What do you take away from 4n?"],
    [["\"Add 4\" gets the next term. The rule uses the term number n: try 4n and adjust.", "n + 4", "+4"], ["Check n = 1: 4 + 3 = 7, but the first term is 3.", "4n + 3"]]] },
  g8u8: {
    "Solve 5x − 8 = 27": [["Undo − 8: add 8 to both sides. 5x = 35.", "Divide by 5."], [["To undo − 8, <b>add</b> 8: 27 + 8 = 35.", 3.8], ["Nearly! 5x = 35, so divide by 5.", 35]]],
    "Solve 2x + 3 < 15": [["Subtract 3 from both sides: 2x &lt; 12.", "Divide by 2. The sign stays the same."], [["To undo + 3, <b>subtract</b> 3: 15 − 3.", "x < 9"], ["Keep the sign the same way round: &lt;.", "x > 6"]]],
  },
  g8u9: { "x = 2 for i in range(3): x = x * 2 print(x)": [["range(3) runs the loop 3 times.", "x doubles each time: 2 → 4 → ...", "print runs once, after the loop."], [["range(3) runs 3 times: 2 → 4 → 8 → 16.", 8], ["range(3) runs only 3 times, not 4.", 32]]] },
  g8u10: { "Median of 3, 8, 5, 10, 6": [["Put them in order: 3, 5, 6, 8, 10.", "5 numbers: the middle is the 3rd one."], [["Put the numbers in order first: 3, 5, 6, 8, 10.", 5], ["That's the mean. Median is the middle number when in order.", 6.4]]] },
  g8u11: { "P(even on a die AND heads) =": [["P(even) = 3/6 = 1/2 (2, 4, 6).", "P(heads) = 1/2.", "\"AND\": multiply 1/2 × 1/2."], [["For \"AND\", multiply the probabilities. Don't add.", 1]]] },
  g8u12: { "A triangle has angles 90° and 35°. Third angle?": [["Triangle angles add to 180°.", "90 + 35 = 125. 180 − 125 = ?"], [["Angles in a triangle add up to 180°, not 360°.", 235], ["That's the two angles added. Subtract from 180°.", 125]]] },
  g8u13: { "Legs 15 and 20. Hypotenuse?": [["a^2 + b^2 = c^2.", "15^2 + 20^2 = 225 + 400 = 625.", "√625 = ?"], [[PYTH_ADD, 35], [ROOT_LAST, 625]]] },
  g8u14: { "Area of a circle, r = 10 cm": [["A = π × r^2.", "10^2 = 100, so 3.14 × 100."], [[A_NOT_C, 62.8], ["Square the radius: 10^2 = 100.", 31.4]]] },
  g8u15: { "Volume of a cylinder, r = 1 cm, h = 10 cm": [["V = π × r^2 × h.", "1^2 = 1, so 3.14 × 1 × 10."], [["That's the curved surface (2 × π × r × h). Volume = π × r^2 × h.", 62.8]]] },
  g8u16: { "Reflect (−4, 5) in the y-axis": [[REFY, "(−4, 5): flip the sign of x, keep y = 5."], [[REFY, "(-4, -5)", "(−4, −5)"], ["Only <b>one</b> sign changes in a reflection.", "(4, -5)", "(4, −5)"]]] },
  g8u17: { "Simple interest on $2 000 at 3% for 5 years": [["I = P × r × t.", "2 000 × 0.03 × 5."], [["The question asks for the interest only, not the total.", 2300], ["Change 3% to 0.03 first.", 30000], ["That's 1 year. Multiply by 5 years.", 60]]] },
};
for (const [u, qs] of Object.entries(FINAL)) Object.assign(HINTS8[u], qs);

/** The lookup key for a question: plain text, or "E" for the unit's "Think about it" question. */
export function hintKey(q, self = false) {
  if (self) return "E";
  return plain(typeof q === "string" ? q : q?.code ?? "");
}

/** Steps and traps for a Grade 8 item, or {} if there are none. */
export function hintsFor(unitId, q, self = false) {
  const h = HINTS8[unitId]?.[hintKey(q, self)];
  if (!h) return {};
  const [steps, traps = []] = h;
  return { steps, traps: traps.flatMap(([msg, ...vs]) => vs.map((v) => ({ v, msg }))) };
}
