# Kelp

A small language for learning how programs really work. It reads a bit like Python and a bit like Ruby. It has two rules of its own:

1. **There is one way to do each thing.** One way to loop a known number of times, one way to print, one way to write a comment.
2. **Memory is real.** Every box has a numbered address, lists are boxes side by side, and what you take with `new` you give back with `free`.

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

def add(a, b)
  return a + b
end
say(add(2, 3))
```

| | |
| --- | --- |
| Values | whole numbers, `true`, `false`, `nothing`, `"text"`, `'a'` (one letter), `[1, 2, 3]`, addresses |
| Sums | `+ - * / %`. `/` rounds down and `%` is the remainder. |
| Questions | `== != < > <= >=` and `and`, `or`, `not` |
| Built in | `say`, `ask`, `random(low, high)`, `size`, `new`, `free` |

Conditions must be `true` or `false`. A `0` or an empty list is not "falsy"; that is an error, with a suggestion.

## Boxes and addresses

Each function call gets its own boxes, and can't see anyone else's. To let a function change your box, tell it where the box is:

```
def swap(a, b)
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

`list[9]` on a short list is caught for you. An address from `@` is not checked against any size, only against whether somebody owns that box, so you can walk off the end of a list and see what happens.

## The map of memory

| Addresses | Name in the game | Real name |
| --- | --- | --- |
| 100 to 499 | your boxes | the stack |
| 500 to 899 | the reef | the heap |
| 900 and up | carved in stone | read-only constants |

Each function call also stores a "back to line 4" box: the return address. Real computers do the same.

`new(5)` and `[1, 2, 3]` take boxes from the reef. They stay taken until `free`. The reef is small, so a program that forgets to free will fill it up, and you can watch it happen.

## How Kelp differs from real memory

- A box holds one whole value of any kind. Real memory is made of bytes, and has no idea what kind of thing is stored in it.
- Using a box after giving it back is always an error in Kelp. In C, it may seem to work, which is worse.
- `new` fills its boxes with 0.

## Leaning on it from JavaScript

```js
import { runAll } from './code/kelp.js';
runAll('say(6 * 7)').out; // ["42"]
```

`new Kelp(source, { host, givens }).run()` is a generator that yields after every line, which is how the game can pause and draw between steps. `host` adds functions, such as `right` and `grab`.
