"""Deterministic curriculum and exact-match checks for short, local instructions."""
from dataclasses import dataclass
from hashlib import sha256
from itertools import product
import json
from random import Random
import re

OPERATIONS = {
    "add": (("Add {} and {}.", "What is {} plus {}?"), "What do {} and {} total?", "Give the sum of {} and {}."),
    "subtract": (("Subtract {} minus {}.", "Compute {} - {}."), "What is left if {} loses {}?", "Take {} and remove {}. How many remain?"),
    "larger": (("Which is larger: {} or {}?", "Pick the larger of {} and {}."), "Between {} and {}, choose the bigger number.", "Return whichever is greater: {} or {}."),
    "smaller": (("Which is smaller: {} or {}?", "Pick the smaller of {} and {}."), "Of {} and {}, choose the lower number.", "Return whichever is less: {} or {}."),
    "first": (("Return the first item: {}, {}, {}.", "Which word comes first: {}, {}, {}?"), "Start of this list: {}, {}, {}. Give that item.", "Give me item one from this list: {}, {}, {}."),
    "last": (("Return the last item: {}, {}, {}.", "Which word comes last: {}, {}, {}?"), "End of this list: {}, {}, {}. Give that item.", "Give me item three from this list: {}, {}, {}."),
    "count": (("Count the words: {}.", "How many items are listed: {}?"), "This is a list: {}. How long is it?", "Tell me the number of entries here: {}."),
}
WORDS = tuple("amber ash bark beam bird blue boat book brass brick cave clay cloud coal coast copper crab dawn dew dock dove drum dune dust fern field finch fire fish flag flame flint frost glass gold grain grass grove gull hawk hill husk ice jade lake leaf lily lime mist moon moss oak oil owl path pearl pine plank plum pond rain reef reed ridge ring river rock rose rust sail sand seed shell shore silk slate snow soil spark spring star steel stem stone straw sun swan thorn tide tin trail tree vine wave wax weed well wind wolf wood wool yew zinc".split())

@dataclass(frozen=True)
class Example:
    family: str
    values: tuple
    prompt: str
    answer: str

    @property
    def group(self):
        if self.family in {"add", "subtract", "larger", "smaller"}:
            return ("numbers", *sorted(self.values))
        return ("words", *sorted(self.values))

def canonical(answer):
    return " ".join(answer.casefold().strip().removesuffix(".").strip().split())

def membership(group):
    key = json.dumps(group, separators=(",", ":")).encode()
    bucket = int.from_bytes(sha256(key).digest()[:4], "big") % 20
    if bucket == 0:
        return "validation"
    if bucket in (1, 2):
        return "test"
    return "train"

def expected(family, values):
    if family == "add":
        return str(sum(values))
    if family == "subtract":
        return str(values[0] - values[1])
    if family == "larger":
        return str(max(values))
    if family == "smaller":
        return str(min(values))
    if family == "first":
        return values[0]
    if family == "last":
        return values[-1]
    if family == "count":
        return str(len(values))
    raise ValueError("unknown operation")

def make_examples(seed=17017):
    rng = Random(seed)
    triples = [tuple(rng.sample(WORDS, 3)) for _ in range(3600)]
    counts = [tuple(rng.sample(WORDS, n)) for n in range(1, 8) for _ in range(360)]
    numbers = list(product(range(0, 40), repeat=2))
    data = {s: {f: [] for f in OPERATIONS} for s in ("train", "validation", "test")}
    for family, (familiar, validation, test) in OPERATIONS.items():
        if family in {"add", "subtract", "larger", "smaller"}:
            examples = numbers
        elif family == "count":
            examples = counts
        else:
            examples = triples
        used = set()
        for values in examples:
            if values in used:
                continue
            used.add(values)
            if family == "subtract" and values[0] < values[1]:
                continue
            if family in {"larger", "smaller"} and values[0] == values[1]:
                continue
            ans = expected(family, values)
            args = (", ".join(values),) if family == "count" else values
            probe = Example(family, values, "", ans)
            split = membership(probe.group)
            template = rng.choice(familiar) if split == "train" else validation if split == "validation" else test
            data[split][family].append(Example(family, values, template.format(*args), ans))
    validate(data)
    return data

def validate(data):
    groups = {}
    prompts = {}
    for split, families in data.items():
        if families.keys() != OPERATIONS.keys() or not all(families.values()):
            raise ValueError("missing operation")
        for family, rows in families.items():
            for x in rows:
                key = re.sub(r"\s+", " ", x.prompt.strip().casefold())
                if x.family != family or x.answer != expected(family, x.values):
                    raise ValueError("invalid expected answer")
                if groups.setdefault(x.group, split) != split or prompts.setdefault(key, split) != split:
                    raise ValueError("split leakage")

def balanced_subset(data, limit, seed):
    rng = Random(seed)
    return [x for rows in data.values() for x in rng.sample(rows, min(limit, len(rows)))]

def familiar_wording(probes):
    """Replay the exact held-out inputs with the first training template, separately scored."""
    return [Example(x.family, x.values, OPERATIONS[x.family][0][0].format(*(
        (", ".join(x.values),) if x.family == "count" else x.values)), x.answer) for x in probes]

