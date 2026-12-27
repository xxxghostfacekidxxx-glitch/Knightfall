"""Strict release gate for original Miss Chaos free-generation candidates.

The benchmark is diagnostic; this gate makes promotion stricter. It compares
parent and candidate on the exact same suite and decoding budget, requires a
minimum suite size, absolute exact-generation quality, per-domain floors, and
a minimum improvement. It never changes a checkpoint.
"""
import argparse
import json
import math
from pathlib import Path


def _rate(correct, total, label):
    if not isinstance(total, int) or total <= 0 or not isinstance(correct, int):
        raise ValueError(f"{label}: invalid counts")
    if not 0 <= correct <= total:
        raise ValueError(f"{label}: counts out of range")
    return correct / total


def _validate(report, label):
    if report.get("schema") != "chaos-native-eval-result-v1":
        raise ValueError(f"{label}: unsupported report schema")
    if report.get("external_inference") is not False:
        raise ValueError(f"{label}: report is not confirmed local inference")
    if not isinstance(report.get("suite_sha256"), str) or len(report["suite_sha256"]) != 64:
        raise ValueError(f"{label}: missing suite fingerprint")
    if not isinstance(report.get("weights_sha256"), str) or len(report["weights_sha256"]) != 64:
        raise ValueError(f"{label}: missing checkpoint fingerprint")
    if not isinstance(report.get("max_generation_tokens"), int):
        raise ValueError(f"{label}: missing generation budget")
    samples = report.get("samples")
    if not isinstance(samples, list) or not samples:
        raise ValueError(f"{label}: missing per-task receipts")
    ids = set()
    domains = {}
    for sample in samples:
        if not isinstance(sample, dict) or not isinstance(sample.get("id"), str):
            raise ValueError(f"{label}: malformed task receipt")
        if sample["id"] in ids:
            raise ValueError(f"{label}: duplicate task receipt")
        ids.add(sample["id"])
        domain = sample.get("domain")
        result = sample.get("correct")
        if not isinstance(domain, str) or not domain or not isinstance(result, dict):
            raise ValueError(f"{label}: malformed task result")
        if not isinstance(result.get("free_exact"), bool):
            raise ValueError(f"{label}: missing exact-generation outcome")
        item = domains.setdefault(domain, {"correct": 0, "total": 0})
        item["total"] += 1
        item["correct"] += int(result["free_exact"])
    if report.get("totals", {}).get("total") != len(samples):
        raise ValueError(f"{label}: total does not match task receipts")
    return {
        "suite": report["suite_sha256"],
        "weights": report["weights_sha256"],
        "budget": report["max_generation_tokens"],
        "ids": ids,
        "domains": domains,
        "total": len(samples),
        "correct": sum(v["correct"] for v in domains.values()),
    }


def evaluate(parent, candidate, min_tasks=100, min_accuracy=0.70,
             min_domain_accuracy=0.60, min_gain=0.05, max_domain_regression=0.05):
    p = _validate(parent, "parent")
    c = _validate(candidate, "candidate")
    if p["suite"] != c["suite"] or p["ids"] != c["ids"] or p["budget"] != c["budget"]:
        raise ValueError("parent and candidate must use identical tasks and generation budget")
    if p["weights"] == c["weights"]:
        raise ValueError("candidate checkpoint is identical to parent")
    if c["total"] < min_tasks:
        raise ValueError(f"only {c['total']} tasks; at least {min_tasks} required")
    if set(p["domains"]) != set(c["domains"]):
        raise ValueError("domain sets differ")
    parent_rate = _rate(p["correct"], p["total"], "parent")
    candidate_rate = _rate(c["correct"], c["total"], "candidate")
    failures = []
    if candidate_rate < min_accuracy:
        failures.append(f"overall exact generation {candidate_rate:.1%} below {min_accuracy:.1%}")
    if candidate_rate < parent_rate + min_gain:
        failures.append(f"gain {candidate_rate-parent_rate:+.1%} below required +{min_gain:.1%}")
    domain_results = {}
    for domain in sorted(c["domains"]):
        pr = _rate(p["domains"][domain]["correct"], p["domains"][domain]["total"], f"parent/{domain}")
        cr = _rate(c["domains"][domain]["correct"], c["domains"][domain]["total"], f"candidate/{domain}")
        domain_results[domain] = {"parent": pr, "candidate": cr}
        if c["domains"][domain]["total"] < 10:
            failures.append(f"{domain}: fewer than 10 evaluation tasks")
        if cr < min_domain_accuracy:
            failures.append(f"{domain}: {cr:.1%} below {min_domain_accuracy:.1%}")
        if cr < pr - max_domain_regression:
            failures.append(f"{domain}: regression {cr-pr:.1%} exceeds {max_domain_regression:.1%}")
    return {
        "schema": "chaos-native-acceptance-v1",
        "accepted": not failures,
        "parent_exact": parent_rate,
        "candidate_exact": candidate_rate,
        "gain": candidate_rate - parent_rate,
        "tasks": c["total"],
        "domains": domain_results,
        "failures": failures,
        "promotion": "eligible for separate owner review" if not failures else "blocked",
        "automatic_promotion": False,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("parent_report")
    parser.add_argument("candidate_report")
    parser.add_argument("--min-tasks", type=int, default=100)
    parser.add_argument("--min-accuracy", type=float, default=0.70)
    parser.add_argument("--min-domain-accuracy", type=float, default=0.60)
    parser.add_argument("--min-gain", type=float, default=0.05)
    parser.add_argument("--max-domain-regression", type=float, default=0.05)
    args = parser.parse_args()
    thresholds = (args.min_accuracy, args.min_domain_accuracy,
                  args.min_gain, args.max_domain_regression)
    if args.min_tasks < 1 or any(not math.isfinite(x) or not 0 <= x <= 1 for x in thresholds):
        parser.error("thresholds must be finite values from 0 to 1 and min-tasks positive")
    parent = json.loads(Path(args.parent_report).read_text(encoding="utf-8"))
    candidate = json.loads(Path(args.candidate_report).read_text(encoding="utf-8"))
    result = evaluate(parent, candidate, args.min_tasks, *thresholds)
    print(json.dumps(result, indent=2))
    raise SystemExit(0 if result["accepted"] else 2)


if __name__ == "__main__":
    main()
