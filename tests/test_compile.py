import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

ROOT = Path(__file__).resolve().parents[1]
CLI = ROOT / 'Prompts' / 'compile.py'
PROFILES = ('managed', 'natural', 'midjourney', 'sdxl', 'illustrious')
PRESETS = ('identity-portrait', 'sports-track', 'winter-cafe', 'hanfu-garden', 'uniform-pleated', 'uniform-tie-d2')


def run(profile, preset, *args):
    return subprocess.run([sys.executable, str(CLI), '--profile', profile, '--preset',
                           preset, '--format', 'json', *args],
                          cwd=ROOT.parent, capture_output=True, text=True, encoding='utf-8')


class CompilerTests(unittest.TestCase):
    def test_styles(self):
        for profile in PROFILES:
            def prompt(*flags):
                result = run(profile, "uniform-pleated", "--study", "tie", *flags)
                self.assertEqual(result.returncode, 0, result.stderr)
                return json.loads(result.stdout)["positive"]
            both = prompt("--style", "eyes", "--style", "face")
            self.assertNotEqual(both, prompt())
            self.assertEqual(both, prompt("--style", "face", "--style", "eyes", "--style", "face"))
            if profile == "midjourney":
                self.assertTrue(both.endswith("--ar 9:16"))

    def test_uniform_study(self):
        for profile in PROFILES:
            outputs = set()
            for pose in ("strap", "walk", "read", "tie"):
                result = run(profile, "uniform-pleated", "--study", pose)
                self.assertEqual(result.returncode, 0, result.stderr)
                prompt = json.loads(result.stdout)["positive"]
                self.assertNotIn("loafers", prompt)
                outputs.add(prompt)
            self.assertEqual(len(outputs), 4)
        self.assertNotEqual(run("managed", "winter-cafe", "--study", "walk").returncode, 0)

    def test_preset_profile_matrix(self):
        for profile in PROFILES:
            for preset in PRESETS:
                with self.subTest(profile=profile, preset=preset):
                    result = run(profile, preset)
                    self.assertEqual(result.returncode, 0, result.stderr)
                    data = json.loads(result.stdout)
                    self.assertEqual((data['profile'], data['preset']), (profile, preset))
                    self.assertIn(data['ratio'], {'1:1', '9:16', '16:9'})
                    self.assertTrue(data['positive'].strip())
                    self.assertNotIn('{', data['positive'])
                    self.assertEqual(data['positive'].count('--ar'), int(profile == 'midjourney'))
                    self.assertEqual(result.stdout, run(profile, preset).stdout)

    def test_editable_inputs(self):
        with TemporaryDirectory() as folder:
            source = Path(folder) / 'custom.json'
            source.write_text(json.dumps({'outfit': {'natural': 'Emerald tracksuit',
                                                      'tags': 'green tracksuit'}}), encoding='utf-8')
            for profile, needle in [('managed', 'emerald tracksuit'), ('illustrious', 'green tracksuit')]:
                result = run(profile, 'sports-track', '--overrides', str(source), '--ratio', '16:9')
                self.assertEqual(result.returncode, 0, result.stderr)
                data = json.loads(result.stdout)
                self.assertIn(needle, data['positive'].lower())
                self.assertEqual(data['ratio'], '16:9')
            source.write_text('{"unknown":{"natural":"one","tags":"two"}}', encoding='utf-8')
            self.assertNotEqual(run('managed', 'sports-track', '--overrides', str(source)).returncode, 0)

    def test_trigger_not_a_loader(self):
        result = run('illustrious', 'sports-track', '--trigger', 'example_identity')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertTrue(json.loads(result.stdout)['positive'].startswith('example_identity, '))
        self.assertIn('CLIP', result.stderr)
        self.assertNotEqual(run('illustrious', 'sports-track', '--trigger',
                                '<lora:example:1>').returncode, 0)
        self.assertNotEqual(run('managed', 'sports-track', '--trigger', 'example').returncode, 0)

    def test_malformed_ratio(self):
        self.assertNotEqual(run('midjourney', 'sports-track', '--ratio',
                                '9:16 --ar 16:9').returncode, 0)


if __name__ == '__main__':
    unittest.main()
