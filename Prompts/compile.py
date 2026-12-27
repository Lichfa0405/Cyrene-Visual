#!/usr/bin/env python3
"""Render a Cyrene prompt offline. No model, API key or dependency required."""

import argparse
import json
import re
import sys
from pathlib import Path

CONFIG = Path(__file__).resolve().with_name("model-profiles.json")
FIELDS = {"outfit", "pose", "environment", "composition", "lighting", "expression"}
RATIO = re.compile(r"[1-9][0-9]*:[1-9][0-9]*")
COMPACT = {"sdxl", "illustrious"}


def unique_keys(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate JSON key: {key!r}")
        result[key] = value
    return result


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"), object_pairs_hook=unique_keys)


def fragment(value, label):
    if not isinstance(value, str) or not value.strip() or not value.isprintable():
        raise ValueError(f"{label}: expected one nonempty printable line")
    if "--" in value or re.search(r"\d+\s*:\s*\d+", value):
        raise ValueError(f"{label}: omit parameters and ratios; use --ratio separately")
    return value.strip()


def overrides(path):
    """Replace whole concepts, never pair a new description with stale tags."""
    data = read_json(path)
    if not isinstance(data, dict) or not data:
        raise ValueError("--overrides expects a nonempty JSON object")
    for key, pair in data.items():
        if key not in FIELDS:
            raise ValueError(f"unknown field {key!r}; choose from {sorted(FIELDS)}")
        if not isinstance(pair, dict) or set(pair) != {"natural", "tags"}:
            raise ValueError(f"{key}: supply exactly 'natural' and 'tags'")
        for mode, value in pair.items():
            pair[mode] = fragment(value, f"{key}.{mode}")
        if any(not tag.strip() for tag in pair["tags"].split(",")):
            raise ValueError(f"{key}.tags: empty tag")
    return data


def render(config, args):
    profile = config["profiles"][args.profile]
    preset = config["presets"][args.preset]
    ratio = preset["ratio"] if args.ratio is None else args.ratio
    if not RATIO.fullmatch(ratio):
        raise ValueError("--ratio expects positive integers W:H, e.g. 9:16")
    fields = preset["fields"].copy()
    if args.study:
        if args.preset != "uniform-pleated":
            raise ValueError("--study requires --preset uniform-pleated")
        study = config["uniformStudy"]
        fields.update(study["fields"])
        fields["pose"] = study["poses"][args.study]
    if args.overrides is not None:
        fields.update(overrides(args.overrides))
    values = {key: field[profile["input"]] for key, field in fields.items()}
    separator = ". " if profile["input"] == "natural" else ", "
    for key, style in config["styles"].items():
        if key in args.style:
            values["lighting"] += separator + style[profile["input"]]
    positive = profile["template"].format(ratio=ratio, **values)
    if args.trigger is not None:
        if args.profile not in COMPACT:
            raise ValueError("--trigger is only available for sdxl and illustrious")
        trigger = fragment(args.trigger, "--trigger")
        if "<lora:" in trigger.lower():
            raise ValueError("supply trigger words, not a LoRA loader directive")
        positive = f"{trigger}, {positive}"
    return {
        "profile": args.profile,
        "preset": args.preset,
        "positive": positive,
        "negative": profile["negative"],
        "ratio": ratio,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    try:
        config = read_json(CONFIG)
        parser.add_argument("--profile", choices=config["profiles"], default="managed")
        parser.add_argument("--preset", choices=config["presets"], default="sports-track")
        parser.add_argument("--study", choices=config["uniformStudy"]["poses"],
                            help="Uniform knee-up study, applied before overrides")
        parser.add_argument("--style", choices=config["styles"], action="append",
                            default=[], help="Repeat to combine drawing details")
        parser.add_argument("--ratio", help="W:H metadata; only Midjourney appends --ar")
        parser.add_argument("--trigger", help="SDXL / Illustrious LoRA trigger words only")
        parser.add_argument("--overrides", type=Path,
                            help='JSON file, e.g. {"outfit":{"natural":"Silk robe","tags":"silk robe"}}')
        parser.add_argument("--format", choices=("text", "json"), default="text",
                            help="positive only (default) or JSON with negative and ratio")
        args = parser.parse_args()
        result = render(config, args)
    except (OSError, ValueError, KeyError, TypeError) as exc:
        parser.error(str(exc))
    if args.profile in COMPACT and (args.trigger or args.overrides or args.study or args.style):
        print("Custom text: recheck both CLIP tokenizers before rendering.", file=sys.stderr)
    if args.format == "json":
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print(result["positive"])


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
