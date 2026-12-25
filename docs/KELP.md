# Kelp

A small language for learning how programs really work. It looks a lot like Go and Rust. It has three rules of its own:

1. **There is one way to do each thing.** One way to count along, one way to print, one way to write a comment.
2. **Memory is real.** Every value has a numbered address, lists and shapes are values side by side, and things on the reef go away when nobody holds their address.
3. **Types are checked before anything runs.** You write them on functions and shapes, and Kelp works out the rest.

Kelp exists to teach, so some things that would be handy at work are left out on purpose.

## The whole language

```
# a note

gold = 5                     # give a variable a value
gold = gold + 1              # change it
say("I have ", gold)         # print, any number of things side by side

if gold > 10 {
  say("rich")
} else if gold == 6 {
  say("six")
} else {
  say("poor")
}

for 0..3 {                   # three times
  say("hip")
}
for i in 1..4 {              # i is 1, 2, 3. A range stops before its last number
  say(i)
}
while gold > 0 {
  gold = gold - 1
}

fn add(a: number, b: number) -> number {
  return a + b
}
say(add(2, 3))

plates = [4, 0, 7]           # a list. [] is an empty one
plates.add(2)
plates[0] = 5
for p in plates {            # p is a copy of each thing
  say(p)
}
for &p in plates {           # p is the address of each thing
  *p = *p + 1                # * goes to where an address points
}

shape Pet {                  # a record, with named parts and its own functions
  name: text
  legs: number

  fn lose_leg() {
    self.legs = self.legs - 1
  }
}
ned = Pet{name: "Ned", legs: 8}
ned.lose_leg()
```

| | |
| --- | --- |
| Values | whole numbers, `true`, `false`, `nothing`, `"text"`, `'a'` (one letter), `[1, 2, 3]`, shapes, addresses |
| Sums | `+ - * / %`. `/` rounds down and `%` is the remainder. |
| Questions | `== != < > <= >=` and `and`, `or`, `not` |
| Built in | `say`, `ask` (gives text), `ask_number`, `random(low, high)` |
| Lists and text | `list.add(5)`, `list.size()` |
| Letters and numbers | `'a'.to_number()` (97), `97.to_letter()` ('a') |

Conditions must be `true` or `false`. A `0` or an empty list is not "falsy"; that is an error, with a suggestion.

## Types

| Type | What it is |
| --- | --- |
| `number` | a whole number |
| `text` | words. Text is a list of letters, so `for c in word`, `word[0]` and `word.size()` all work. |
| `letter` | one letter |
| `truth` | `true` or `false` |
| `[number]` | a list of numbers. Everything in a list has the same type. |
| `&number` | the address of a number |
| `Pet` | a shape you made. Shape names start with a capital. |

You write types after a colon, in two places: each parameter of a function, and each part of a shape. If a function gives something back, its type goes after an arrow.

Variables never need a type. A variable takes the type of its first value, and keeps it. `[]` takes its type from the first thing you add.

The whole program is checked before the first line runs, including functions that never get called. A function that promises an answer has to reach a `return` whichever way it goes. Making a shape means naming every part, in any order.

Only an address can be `nothing`. The checker does not make you test for it, so following `nothing` is still an error while the program is running, much like a null pointer.

## Values and addresses

- Numbers, letters, and shapes are values. `b = a` copies the whole value, even when `a` is a shape.
- A list's name holds the address of its row. `b = a` copies that address, so both names share one list. (Go does the same with slices.)
- `&x` is the address of the variable `x`, and `*p` is the variable that `p` points at. In a type, `&number` is the address of a number.
- A dot works on a shape or on the address of one, so `lamp.light` never needs a star.
- `&Pet{name: "Ned", legs: 8}` makes a new shape on the reef and gives back its address, so it can outlive the function that made it.
- There is no arithmetic on addresses. An address is always the address of exactly one thing.

Each function call gets its own variables, and can't see anyone else's. To let a function change your variable, pass its address. An address of a variable that belonged to a finished function is an error to use.

In `for &p in plates`, `p` is the address. Rust reads the same line the other way around.

## The map of memory

| Addresses | Name in the game | Real name |
| --- | --- | --- |
| 100 to 499 | your variables | the stack |
| 500 to 899 | the reef | the heap |
| 900 and up | carved in stone | read-only constants |

Each function call also stores a "back to line 4" spot: the return address. Real computers do the same.

A list starts with a spot that holds its size, then its things side by side. When it runs out of room it moves somewhere with twice as much, and every address that pointed into it is put right.

Every row on the reef counts the addresses that point at it. When the count reaches zero, its room is given back on that very line. Things that point at each other in a circle never reach zero, so if any are left when the program ends, that is an error.

## How Kelp differs from real memory

- A spot holds one whole value of any kind. Real memory is made of bytes, and has no idea what kind of thing is stored in it.
- When a list moves in C++ or Go, old addresses into it go stale. In Kelp they follow it.
- Variables are never empty. Everything you make starts with something in it.

## Leaning on it from JavaScript

```js
import { runAll } from './code/kelp.js';
runAll('say(6 * 7)').out; // ["42"]
```

`new Kelp(source, { host }).run()` is a generator that yields after every line, which is how the game can pause and draw between steps. `host` adds functions, such as `right` and `grab`. When a puzzle comes with variables already set, the game writes them as locked lines at the top of the program (see `locked` in `code/worlds.js`), so nothing is ever set that she can't see. The checker lives in `code/types.js`.
