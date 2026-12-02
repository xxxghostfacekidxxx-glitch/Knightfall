"""Prompt variants with input-group isolation inherited from Core 017."""
from dataclasses import dataclass
from random import Random
import re

from curriculum import OPERATIONS, expected, make_examples, membership

# Columns are disjoint by wording: five train variants, one validation, two test.
FORMS = {
    "add": (
        ("How many in all if you combine {a} with {b}?", "Find the total for these two quantities: {a}, {b}.", "Start at {a}; go up by {b}. Where do you land?", "Combine {a} + {b}.", "If there are {a} here and {b} there, how many altogether?"),
        "What number results from adding {b} to {a}?",
        ("Together there are {a} and another {b}. How many altogether?", "Increase {a} by {b} and tell me the result.")),
    "subtract": (
        ("Take {b} away from {a}.", "Start at {a}; go down by {b}. Where do you land?", "Find the difference: {a} less {b}.", "If I have {a} and give away {b}, what remains?", "Deduct {b} from {a}."),
        "By how much does {a} exceed {b}?",
        ("There are {a}. Remove {b} of them and tell me what is left.", "Decrease {a} by {b}. Give the result.")),
    "larger": (
        ("Out of {a} and {b}, pick the higher one.", "Find the maximum of {a}, {b}.", "Which of these two reaches the highest value: {a}, {b}?", "Select the greater value from {a} and {b}.", "Name the high number in {a}, {b}."),
        "Give the maximum when comparing {a} with {b}.",
        ("Which value wins if bigger is better: {a}, {b}?", "What is the higher number in this pair, {a} and {b}?")),
    "smaller": (
        ("Out of {a} and {b}, pick the lower one.", "Find the minimum of {a}, {b}.", "Which of these two reaches the lowest value: {a}, {b}?", "Select the lower value from {a} and {b}.", "Name the low number in {a}, {b}."),
        "Give the minimum when comparing {a} with {b}.",
        ("Which value wins if smaller is better: {a}, {b}?", "What is the lower number in this pair, {a} and {b}?")),
    "first": (
        ("Give the front item in this sequence: {items}.", "Which entry begins the list: {items}?", "From this list, return the opening word: {items}.", "Name the item in position one: {items}.", "Point to the start of this sequence: {items}."),
        "Choose the word at the front of {items}.",
        ("What's at the head of the list: {items}?", "Read {items} from left to right. Give the starting item.")),
    "last": (
        ("Give the end item in this sequence: {items}.", "Which entry ends the list: {items}?", "From this list, return the closing word: {items}.", "Name the item in position three: {items}.", "Point to the end of this sequence: {items}."),
        "Choose the word at the tail of {items}.",
        ("What's at the tail of the list: {items}?", "Read {items} from left to right. Give the ending item.")),
    "count": (
        ("How many entries are in this list: {items}?", "Give the size of this list: {items}.", "Tally the entries separated by commas: {items}.", "How many separate words are given here: {items}?", "Tell me the list length for {items}."),
        "Give the tally of items in {items}.",
        ("How many things are named in this sequence: {items}?", "Read the entries {items} and give their count.")),
    "higher_next": (
        ("Pick the greater of {a}, {b}, then add one.", "Find the maximum of {a}, {b} and increase it by one.", "Start at the higher value in {a}, {b}; advance one.", "Which number comes right after the larger of {a} and {b}?", "Use the greater value from {a}, {b}. Now add 1."),
        "Take the higher of {a} or {b} and increment it.",
        ("Choose between {a} and {b} by taking the larger, then go one higher.", "Give the successor to the maximum of {a}, {b}.")),
    "drop_count": (
        ("Remove the first entry from {items}, then count what's left.", "Skip item one in {items}. How many items remain?", "Count the entries in {items} after deleting the opening item.", "Discard the front item in {items}, then tally the rest.", "Don't count the first. How many other items are in {items}?"),
        "Tell me the length of {items} with the first entry removed.",
        ("If the first word were gone from {items}, how many would remain?", "Count all but the starting entry in {items}.")),
}

@dataclass(frozen=True)
class Probe:
    family: str
    values: tuple
    group: tuple
    prompt: str
    answer: str
    variant: str

def input_answer(family, values):
    if family == "higher_next":
        return str(max(values)+1)
    if family == "drop_count":
        return str(len(values)-1)
    return expected(family, values)

def generate():
    source = make_examples(17017)  # Keep the parent checkpoint's partition.
    groups = {s: {f: [] for f in FORMS} for s in source}
    for split, families in source.items():
        for family, (train, val, test) in FORMS.items():
            source_family = {"higher_next":"larger", "drop_count":"count"}.get(family, family)
            for old in families[source_family]:
                if family == "drop_count" and len(old.values) < 2:
                    continue
                a,b,*_ = (*old.values, "", "")
                args = dict(a=a,b=b,items=", ".join(map(str,old.values)))
                answer = input_answer(family, old.values)
                templates = train if split == "train" else (val,) if split == "validation" else test
                for i, form in enumerate(templates):
                    prompt = form.format(**args)
                    groups[split][family].append(Probe(family,old.values,old.group,prompt,answer,f"{split}-{i}"))
                if split == "train" and family in OPERATIONS:
                    groups[split][family].append(Probe(family,old.values,old.group,old.prompt,answer,"parent-train"))
    validate(groups)
    return groups

def versioned_sample(rows, per_variant, seed):
    """Balance input examples across each family and both fresh test phrasings."""
    rng=Random(seed)
    selected=[]
    for probes in rows.values():
        variants = sorted({p.variant for p in probes})
        used = set()
        for variant in variants:
            choices=[p for p in probes if p.variant == variant and p.group not in used]
            sample=[]
            rng.shuffle(choices)
            for p in choices:
                if p.group in used:
                    continue
                used.add(p.group)
                sample.append(p)
                if len(sample)==per_variant:
                    break
            if len(sample)!=per_variant:
                raise ValueError("not enough distinct held-out groups")
            selected.extend(sample)
    return selected

def validate(data):
    known={}
    for split, families in data.items():
        for family, rows in families.items():
            if not rows:
                raise ValueError("empty family")
            for p in rows:
                canon=re.sub(r"\s+", " ", p.prompt.strip().casefold())
                if membership(p.group) != split:
                    raise ValueError("partition leak")
                if p.family != family or p.answer != input_answer(family,p.values):
                    raise ValueError("incorrect target")
                if known.setdefault(canon, (split,p.answer)) != (split,p.answer):
                    raise ValueError("prompt collision")
