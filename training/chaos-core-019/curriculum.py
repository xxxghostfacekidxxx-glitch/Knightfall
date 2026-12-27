"""New, group-isolated compositional instruction curriculum for Core 019."""
from dataclasses import dataclass
from hashlib import sha256
import random

WORDS = tuple("amber ash bark beam bird blue boat book brass brick cave clay cloud coal coast copper crab dawn dew dock dove drum dune dust fern field finch fire fish flag flame flint frost glass gold grain grass grove gull hawk hill husk ice jade lake leaf lily lime mist moon moss oak oil owl path pearl pine plank plum pond rain reef reed ridge ring river rock rose rust sail sand seed shell shore silk slate snow soil spark spring star steel stem stone straw sun swan thorn tide tin trail tree vine wave wax weed well wind wolf wood wool yew zinc".split())

@dataclass(frozen=True)
class Probe:
    family: str
    values: tuple
    group: tuple
    prompt: str
    answer: str
    variant: str

FORMS = {
 "sum3": (
  ("Add {a}, {b}, and {c}.", "What do these three values total: {a}, {b}, {c}?", "Combine all three numbers, {a} plus {b} plus {c}.", "Start with {a}, add {b}, then add {c}. Give the total.", "Find the sum of {a}, {b}, and {c}."),
  ("What is the total when {a}, {b}, and {c} are added together?",),
  ("Calculate {c} plus {a} plus {b}.", "Give the combined amount: {b}, {c}, and {a}.")),
 "multiply": (
  ("Multiply {a} by {b}.", "What is {a} times {b}?", "Find the product of {a} and {b}.", "Take {a} groups of {b}. How many altogether?", "Calculate {b} multiplied by {a}."),
  ("Give the result of multiplying {b} and {a}.",),
  ("How much is {a} multiplied by {b}?", "Return the product for {b} × {a}.")),
 "range_count": (
  ("How many whole numbers are there from {a} through {b}, including both ends?", "Count every integer starting at {a} and ending at {b}.", "Give the inclusive count between {a} and {b}.", "How many integers lie in the closed interval from {a} to {b}?", "Count {a}, {b}, and every whole number between them."),
  ("What is the number of integers in the inclusive range {a} to {b}?",),
  ("Include both endpoints: how many integers run from {a} to {b}?", "Tally all whole numbers between {a} and {b}, endpoints included.")),
 "parity": (
  ("Is {a} an even number or an odd number?", "Classify {a} as even or odd.", "Does {a} divide by two evenly? Answer even or odd.", "State the parity of {a}.", "Would splitting {a} into pairs leave one over? Answer even or odd."),
  ("Choose even or odd for the integer {a}.",),
  ("Tell me whether {a} is even or odd.", "What parity does {a} have?")),
 "max_plus": (
  ("Take the larger of {a} and {b}, then add {c}.", "Choose the maximum of {a} and {b}, and increase it by {c}.", "Find the bigger of {a} and {b}; what is that value plus {c}?", "Compare {a} with {b}, then add {c} to the winner.", "Add {c} to whichever is greater, {a} or {b}."),
  ("What is {c} more than the maximum of {a} and {b}?",),
  ("Use the greater of {b} and {a}, then increase it by {c}.", "Return the maximum of {a}, {b}, plus {c}.")),
 "difference": (
  ("Find the positive difference between {a} and {b}.", "How far apart are {a} and {b}?", "Subtract the smaller of {a} and {b} from the larger.", "Give the absolute difference for {a} and {b}.", "What is the distance between these two values: {a}, {b}?"),
  ("Return the nonnegative difference between {b} and {a}.",),
  ("How much greater is the larger of {a} and {b} than the smaller?", "Calculate the absolute value of {a} minus {b}.")),
 "sort3": (
  ("Put these numbers in ascending order: {a}, {b}, {c}.", "Sort from smallest to largest: {a}, {b}, {c}.", "Arrange {a}, {b}, and {c} in increasing order.", "List the three values from low to high: {a}, {b}, {c}.", "Order these values ascending: {a}, {b}, {c}."),
  ("Return {a}, {b}, and {c} sorted from least to greatest.",),
  ("Give the numbers in increasing order: {c}, {a}, {b}.", "Sort these three values low-to-high: {b}, {c}, {a}.")),
 "second": (
  ("Return only the second item in this list: {items}.", "Which item is in position two: {items}?", "Read the list {items}. Give its second entry.", "Select the word immediately after the first in {items}.", "What is item number two in {items}?"),
  ("Name the second element of the sequence {items}.",),
  ("From {items}, output the entry in slot two.", "Give me the item that follows the first item in {items}.")),
 "middle": (
  ("Give the middle item in this five-word list: {items}.", "Which word is third in {items}?", "Return the central entry from {items}.", "Find the item at position three in {items}.", "Name the word exactly halfway through {items}."),
  ("Select the center word from this sequence: {items}.",),
  ("What is the third entry in the five-item sequence {items}?", "Return only the central item of {items}.")),
 "reverse3": (
  ("Reverse the order of these words: {items}.", "Give these three items from last to first: {items}.", "Read {items} backwards and return the words.", "Put the list {items} in reverse order.", "Return the same three words in opposite order: {items}."),
  ("Reverse this sequence exactly: {items}.",),
  ("Output the entries of {items} in descending position order.", "Write {items} starting with its final word.")),
 "second_largest": (
  ("Return the second-largest number among {a}, {b}, and {c}.", "Which value is the runner-up when {a}, {b}, and {c} are ranked high to low?", "Sort {a}, {b}, and {c} mentally and give the middle value.", "Find the median of these three distinct numbers: {a}, {b}, {c}.", "Name the value between the smallest and largest of {a}, {b}, {c}."),
  ("Give the middle value when {c}, {a}, and {b} are ordered.",),
  ("What is the median of {b}, {c}, and {a}?", "Return the second item in a descending sort of {a}, {b}, {c}.")),
}

def _split(group):
    h = int.from_bytes(sha256(repr(group).encode()).digest()[:4], "big") % 10
    return "validation" if h == 0 else "test" if h in (1, 2) else "train"

def _answer(family, v):
    if family == "sum3": return str(sum(v))
    if family == "multiply": return str(v[0] * v[1])
    if family == "range_count": return str(v[1] - v[0] + 1)
    if family == "parity": return "even" if v[0] % 2 == 0 else "odd"
    if family == "max_plus": return str(max(v[0], v[1]) + v[2])
    if family == "difference": return str(abs(v[0] - v[1]))
    if family == "sort3": return ", ".join(map(str, sorted(v)))
    if family == "second": return v[1]
    if family == "middle": return v[2]
    if family == "reverse3": return ", ".join(reversed(v))
    if family == "second_largest": return str(sorted(v)[1])
    raise ValueError(family)

def build(seed=19019, per_family=2400):
    rng = random.Random(seed)
    data = {s: {f: [] for f in FORMS} for s in ("train", "validation", "test")}
    seen = {f: set() for f in FORMS}
    for family in FORMS:
        attempts = 0
        while len(seen[family]) < per_family and attempts < per_family * 20:
            attempts += 1
            if family in {"sum3", "max_plus", "sort3", "second_largest"}:
                v = tuple(rng.sample(range(0, 100), 3))
            elif family in {"multiply", "difference"}:
                v = tuple(rng.sample(range(0, 100), 2))
            elif family == "range_count":
                a = rng.randrange(0, 100); v = (a, a + rng.randrange(0, 100-a))
            elif family == "parity":
                v = (rng.randrange(0, 10000),)
            elif family in {"second", "reverse3"}:
                v = tuple(rng.sample(WORDS, 3 if family == "reverse3" else 4))
            elif family == "middle":
                v = tuple(rng.sample(WORDS, 5))
            if family == "second_largest" and len(set(v)) != 3: continue
            group_kind = "words" if family in {"second", "middle", "reverse3"} else "numbers"
            group = (group_kind, *sorted(v))
            if v in seen[family]: continue
            seen[family].add(v)
            split = _split(group)
            templates = FORMS[family][0] if split == "train" else FORMS[family][1] if split == "validation" else FORMS[family][2]
            args = {"a": v[0], "b": v[1] if len(v)>1 else 0, "c": v[2] if len(v)>2 else 0, "items": ", ".join(map(str,v))}
            answer = _answer(family, v)
            for i, template in enumerate(templates):
                data[split][family].append(Probe(family, v, group, template.format(**args), answer, f"{split}-{i}"))
        if len(seen[family]) != per_family:
            raise RuntimeError(f"could not generate enough unique cases for {family}")
    validate(data)
    return data

def validate(data):
    prompt_owner = {}
    group_owner = {}
    for split, families in data.items():
        for family, rows in families.items():
            if not rows: raise ValueError(f"empty split: {split}/{family}")
            for p in rows:
                if p.family != family or p.answer != _answer(family, p.values): raise ValueError("bad answer")
                if _split(p.group) != split: raise ValueError("group split leakage")
                if group_owner.setdefault(p.group, split) != split: raise ValueError("cross-family group leakage")
                key = " ".join(p.prompt.casefold().split())
                if prompt_owner.setdefault(key, split) != split: raise ValueError("prompt leakage")

def sample_validation(data, count=8, seed=19020):
    rng = random.Random(seed); out=[]
    for family, rows in data["validation"].items():
        groups={}
        for p in rows: groups.setdefault(p.group,p)
        choices=list(groups.values()); rng.shuffle(choices)
        if len(choices)<count: raise ValueError("insufficient validation groups")
        out.extend(choices[:count])
    return out

def sample_test(data, count=24, seed=19021):
    rng = random.Random(seed); out=[]
    for family, rows in data["test"].items():
        groups={}
        for p in rows: groups.setdefault(p.group,[]).append(p)
        choices=list(groups.values()); rng.shuffle(choices)
        if len(choices)<count: raise ValueError("insufficient test groups")
        for group in choices[:count]: out.extend(group)
    return out
