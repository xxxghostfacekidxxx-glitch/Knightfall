"""Strict local commands. Match an entire supported instruction or abstain."""
from dataclasses import dataclass
import re
import unicodedata

MAX_BYTES = 512
MAX_INT = 10**9
MAX_ITEMS = 24
_NUMBER = r"([+-]?[0-9]{1,10})"
_PAIR = r"\s*(?:,|and|or)\s*"
_TOKEN = r"(?:[^\W_]+(?:[-'][^\W_]+)*)"
_LIST = r"(" + _TOKEN + r"(?:\s*,\s*" + _TOKEN + r"){0,23})"
_HIGH = r"(?:larger|greater|higher|bigger)(?: (?:number|value|one))?"
_LOW = r"(?:smaller|lesser|lower)(?: (?:number|value|one))?"
_VERB = r"(?:give(?: me)?|find|pick|choose|select|return|name|tell me)"
_LIST_NAME = r"(?:list|sequence|entries|items|words)"

@dataclass(frozen=True)
class Command:
    operation: str
    args: tuple

_RULES = []

def _register(operation, kind, *forms, reverse=False):
    args = dict(a=_NUMBER,b=_NUMBER,pair=(r"(?:\s*,\s*| and )" if operation=="add" else _PAIR),
                items=_LIST,high=_HIGH,low=_LOW,
                verb=_VERB,ls=_LIST_NAME)
    for form in forms:
        _RULES.append((operation,kind,re.compile(form.format(**args), re.I),reverse))

_register("add","ints",
    r"(?:add|combine) {a}{pair}{b}", r"(?:what is |compute )?{a}\s*(?:\+|plus)\s*{b}",
    r"(?:{verb}) (?:the )?(?:sum|total)(?: of| for)?\s*:?\s*{a}{pair}{b}",
    r"(?:what do )?{a}{pair}{b} total",
    r"increase {a} by {b}(?: and tell me the result)?",
    r"(?:start at |take ){a}(?:;| and)? (?:go up|increase it) by {b}(?:[.?] where do you land)?")
_register("subtract","ints",
    r"subtract {a}\s*(?:-|minus)\s*{b}", r"(?:what is |compute )?{a}\s*(?:-|minus)\s*{b}",
    r"(?:take |start at ){a}(?: and|;)? (?:remove |go down by ){b}(?:[.?] (?:how many remain|where do you land))?",
    r"decrease {a} by {b}(?:[.?] give the result)?",
    r"(?:by how much does |how much more is ){a} (?:exceed|than) {b}")
_register("subtract","ints",
    r"(?:subtract|deduct|take) {a}(?: away)? from {b}",reverse=True)
_register("larger","ints",
    r"(?:which (?:is|number is) {high}|(?:{verb}) (?:whichever is |the )?{high})(?::| of| from)?\s+{a}{pair}{b}",
    r"(?:{verb}) (?:the )?maximum(?: of| from)?\s*:?\s*{a}{pair}{b}",
    r"between {a}{pair}{b}, (?:{verb}) (?:the )?{high}",
    r"what is the higher number in (?:this |the )?pair, {a}{pair}{b}")
_register("smaller","ints",
    r"(?:which (?:is|number is) {low}|(?:{verb}) (?:whichever is |the )?{low})(?::| of| from)?\s+{a}{pair}{b}",
    r"(?:{verb}) (?:the )?minimum(?: of| from)?\s*:?\s*{a}{pair}{b}",
    r"(?:between|of) {a}{pair}{b}, (?:{verb}) (?:the )?{low}",
    r"what is the lower number in (?:this |the )?pair, {a}{pair}{b}")
_register("higher_next","ints",
    r"(?:{verb}|take) (?:the )?{high}(?: of| from| in)?\s*:?\s*{a}{pair}{b},? (?:then|and) (?:add (?:one|1)|increment it|go one higher)",
    r"(?:{verb}) (?:the )?(?:successor|number after) (?:to |of )?(?:the )?(?:maximum|{high})(?: of| from)?\s+{a}{pair}{b}")
_register("first","list",
    r"(?:{verb}) (?:the )?(?:first|opening|front|starting) (?:item|word|entry)(?: (?:in|from) (?:this |the )?{ls})?\s*:\s*{items}",
    r"(?:which (?:word|item|entry) comes first|what comes first|what(?:'s| is) at the head of the list)\s*:\s*{items}",
    r"(?:{verb}) item (?:one|1) from (?:this |the )?list\s*:\s*{items}")
_register("last","list",
    r"(?:{verb}) (?:the )?(?:last|closing|end|ending) (?:item|word|entry)(?: (?:in|from) (?:this |the )?{ls})?\s*:\s*{items}",
    r"(?:which (?:word|item|entry) comes last|what comes last|what(?:'s| is) at the tail of the list)\s*:\s*{items}")
_register("count","list",
    r"(?:count|tally) (?:the )?(?:{ls}|entries separated by commas)\s*:\s*{items}",
    r"how many (?:named |separate )?(?:items|words|entries|things)(?: are (?:listed|given here|in (?:this |the )?{ls}|named in (?:this |the )?{ls}))?\s*:\s*{items}",
    r"(?:{verb}) (?:the )?(?:size|length|count|number of entries)(?: of| for| here)? (?:this |the )?{ls}\s*:\s*{items}",
    r"read (?:the )?entries {items} and give their count")
_register("drop_count","list",
    r"(?:remove|drop|discard|skip) (?:the )?(?:first|opening|front) (?:item|word|entry) from\s*:?\s*{items},? (?:then|and) (?:count|tally) (?:what(?:'s| is) left|the rest|the remainder)",
    r"count (?:all but|everything except) (?:the )?(?:first|starting|opening) (?:item|word|entry) in\s*:?\s*{items}",
    r"if the first (?:word|item|entry) were gone from {items}, how many would remain")

def parse(prompt):
    if not isinstance(prompt,str) or not prompt or len(prompt)>MAX_BYTES:
        return None
    # Reject controls and line separators before whitespace or Unicode normalization.
    if any(unicodedata.category(c) in {"Cc","Cf","Cs","Zl","Zp"} for c in prompt):
        return None
    if len(prompt.encode())>MAX_BYTES:
        return None
    prompt=" ".join(unicodedata.normalize("NFC",prompt).split()).strip()
    if prompt.endswith(("?", ".", "!")):
        prompt=prompt[:-1].strip()
    prompt=re.sub(r"^please(?:,)? ", "", prompt, flags=re.I)
    candidates=set()
    for operation,kind,pattern,reverse in _RULES:
        match=pattern.fullmatch(prompt)
        if not match:
            continue
        if kind=="ints":
            args=tuple(int(x) for x in match.groups())
            if any(abs(n)>MAX_INT for n in args):
                continue
            if reverse:
                args=args[::-1]
        else:
            args=tuple(x.strip() for x in match[1].split(","))
            if len(args)>MAX_ITEMS or any(len(x)>32 for x in args):
                continue
        candidates.add(Command(operation,args))
    return next(iter(candidates)) if len(candidates)==1 else None

_OPERATIONS = {
    "add": lambda a: a[0]+a[1], "subtract":lambda a: a[0]-a[1],
    "larger":max, "smaller":min, "higher_next":lambda a: max(a)+1,
    "first":lambda a:a[0], "last":lambda a:a[-1], "count":len,
    "drop_count":lambda a:len(a)-1,
}

def answer(prompt):
    command=parse(prompt)
    if command is None:
        return None
    return {"operation":command.operation,"response":str(_OPERATIONS[command.operation](command.args))}
