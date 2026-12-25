# Kelp

A small language for learning how programs really work. It reads a bit like Python and a bit like Ruby. It has three rules of its own:

1. **There is one way to do each thing.** One way to loop a known number of times, one way to print, one way to write a comment.
2. **Memory is real.** Every box has a numbered address, lists are boxes side by side, and what you take with `new` you give back with `free`.

3. **Types are checked before anything runs.** You write them on functions, and Kelp works out the rest.

Kelp exists to teach, so some things that would be handy at work are left out on purpose.

## The whole language

```
# a note

gold = 5                     # put something in a box
gold = gold + 1              # change it
say("I have ", gold)         # print, any number of things side by side

if gold > 10
  say("rich")
else if gold == 6
  say("six")
else
  say("poor")
end

repeat 3 as i                # i is 0, 1, 2. "as i" can be left off
  say(i)
end

while gold > 0
  gold = gold - 1
end

def add(a number, b number) number
  return a + b
end
say(add(2, 3))

shape Pet                    # a record with named parts
  name text
  legs number
end
ned = Pet("Ned", 8)
ned.legs = ned.legs - 1
```

| | |
| --- | --- |
| Values | whole numbers, `true`, `false`, `nothing`, `"text"`, `'a'` (one letter), `[1, 2, 3]`, shapes, addresses |
| Sums | `+ - * / %`. `/` rounds down and `%` is the remainder. |
| Questions | `== != < > <= >=` and `and`, `or`, `not` |
| Built in | `say`, `ask` (gives text), `ask_number`, `random(low, high)`, `code('a')` (97), `to_letter(97)` ('a'), `size`, `new(count, fill)`, `free` |

Conditions must be `true` or `false`. A `0` or an empty list is not "falsy"; that is an error, with a suggestion.

## Types

| Type | What it is |
| --- | --- |
| `number` | a whole number |
| `text` | words. Text is a row of letters, so `new(5, ' ')` makes text you can change. |
| `letter` | one letter |
| `truth` | `true` or `false` |
| `[number]` | a list of numbers. Everything in a list has the same type. |
| `@number` | the address of a number |
| `Pet` | a shape you made. Shape names start with a capital. |

You write types in two places: after each parameter of a function, and after each part of a shape. If a function gives something back, its type goes after the brackets. Leave it off if there is no answer.

Variables never need a type. A box takes the type of the first thing you put in it, and keeps it:

```
gold = 5
gold = "lots"    # error: gold holds numbers, so it can't hold text
```

The whole program is checked before the first line runs, including functions that never get called. A function that promises an answer has to reach a `return` whichever way it goes.

Only shapes and addresses can be `nothing`. The checker does not make you test for it, so following `nothing` is still an error while the program is running, much like a null pointer.

## Boxes and addresses

Each function call gets its own boxes, and can't see anyone else's. To let a function change your box, tell it where the box is:

```
def swap(a @number, b @number)
  spare = a[0]
  a[0] = b[0]
  b[0] = spare
end

left = 1
right = 2
swap(@left, @right)
```

- `@x` is the address of the box `x`.
- `p[0]` is the box that `p` points at. `p[1]` is the next one along, and `p + 1` is its address. There is no separate "dereference" sign, because `[ ]` already does that job.
- A list is the address of its first box. `b = a` copies the address, not the boxes.
- The box just before a list holds its size, which is how `size` knows.
- A shape works the same way as a list: its name holds an address. Pass one to a function, and the function changes the real thing. `ned.legs` is just a friendlier way to say "the second box along".

`list[9]` on a short list is caught for you. An address from `@` is not checked against any size, only against whether somebody owns that box, so you can walk off the end of a list and see what happens.

## The map of memory

| Addresses | Name in the game | Real name |
| --- | --- | --- |
| 100 to 499 | your boxes | the stack |
| 500 to 899 | the reef | the heap |
| 900 and up | carved in stone | read-only constants |

Each function call also stores a "back to line 4" box: the return address. Real computers do the same.

`new(5, 0)`, `[1, 2, 3]` and `Pet("Ned", 8)` take boxes from the reef. They stay taken until `free`. The reef is small, so a program that forgets to free will fill it up, and you can watch it happen.

## How Kelp differs from real memory

- A box holds one whole value of any kind. Real memory is made of bytes, and has no idea what kind of thing is stored in it.
- Using a box after giving it back is always an error in Kelp. In C, it may seem to work, which is worse.
- `new` always fills its boxes, with whatever you give it.
- An address keeps its type when you do sums on it, so walking off the end of a list can still land on something of another type. That hole is there in C too.

## Leaning on it from JavaScript

```js
import { runAll } from './code/kelp.js';
runAll('say(6 * 7)').out; // ["42"]
```

`new Kelp(source, { host, givens }).run()` is a generator that yields after every line, which is how the game can pause and draw between steps. `host` adds functions, such as `right` and `grab`. When a puzzle comes with boxes already filled, the game writes them as locked lines at the top of the program (see `locked` in `code/worlds.js`), so nothing is ever set that she can't see. The checker lives in `code/types.js`.
